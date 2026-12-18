/* ReplyBy — reply letters.
 *
 * Builds a Korean formal letter (이의제기서, 의견제출서, 이의신청서, 행정심판 청구서)
 * from the facts read out of the notice plus the grounds the user ticked.
 * The letter is in Korean because it is addressed to a Korean agency.
 */
(function () {
  var R = (window.ReplyBy = window.ReplyBy || {});

  function koDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    var p = iso.split('-');
    return p[0] + '년 ' + (+p[1]) + '월 ' + (+p[2]) + '일';
  }

  function wonText(n) {
    if (n == null || isNaN(n)) return '';
    return '금 ' + Math.round(n).toLocaleString('en-US') + '원';
  }

  /* Grounds the user can tick, per letter type. */
  var GROUNDS = {
    objection: [
      '통지를 받은 사실이 없거나, 실제로 받은 날짜가 통지서에 적힌 날짜와 다릅니다.',
      '위반 사실이 인정되지 않습니다. 단속 사진·영상 등 증거로 위반이 확인되지 않습니다.',
      '처분의 상대방(차량 소유자·운전자 등)이 잘못 지정되었습니다.',
      '법령이 정한 절차를 거치지 않았습니다(사전통지·의견 제출 기회 미부여 등).',
      '감경 사유가 있습니다(최초 위반, 즉시 시정, 생계 곤란 등).',
      '처분의 근거가 된 법령을 위반하였거나 재량권을 일탈·남용하였습니다.',
    ],
    opinion: [
      '위반 사실이 인정되지 않습니다. 아래 사실관계와 증거자료를 참고하여 주시기 바랍니다.',
      '단속 당시 상황을 고려하면 위반에 해당하지 않거나 고의·과실이 없습니다.',
      '즉시 시정하였고 최초 위반이며, 재발 방지 조치를 하였습니다.',
      '감경 대상입니다(국민기초생활수급자, 한부모가족 보호대상자, 장애인, 국가유공자, 미성년자 등).',
      '법령이 정한 절차를 거치지 않았습니다.',
    ],
    local_tax: [
      '과세대상이 아니거나 과세표준·세율이 잘못 계산되었습니다.',
      '이미 납부하였거나 다른 사람이 납부하였습니다.',
      '감면·경감 사유가 있습니다.',
      '납세고지서를 받은 사실이 없거나 실제 받은 날짜가 다릅니다.',
      '처분의 근거가 된 법령을 위반하였거나 재량권을 일탈·남용하였습니다.',
    ],
    national_tax: [
      '과세표준·세액이 잘못 계산되었습니다.',
      '소득·비용이 실제와 다르게 반영되었습니다.',
      '이미 납부하였거나 다른 사람이 납부하였습니다.',
      '납세고지서를 받은 사실이 없거나 실제 받은 날짜가 다릅니다.',
      '처분의 근거가 된 법령을 위반하였거나 재량권을 일탈·남용하였습니다.',
    ],
    admin_appeal: [
      '처분의 근거가 된 사실이 인정되지 않습니다.',
      '처분의 근거 법령을 위반하였거나 재량권을 일탈·남용하였습니다.',
      '법령이 정한 절차를 거치지 않았습니다(사전통지·의견 청취 등).',
      '처분이 지나치게 무거워 비례원칙에 어긋납니다.',
      '처분에 하자가 있어 취소되어야 합니다.',
    ],
    info_objection: [
      '청구한 정보가 「공공기관의 정보공개에 관한 법률」 제9조의 비공개 사유에 해당하지 않습니다.',
      '비공개 사유에 해당하더라도 공익상 공개가 필요합니다.',
      '결정 사유가 구체적으로 제시되지 않았습니다.',
      '청구한 정보의 범위를 잘못 이해한 결정입니다.',
    ],
  };

  var LETTER_META = {
    objection: { title: '과태료 부과처분 이의제기서', file: '과태료_이의제기서' },
    opinion: { title: '과태료 부과 사전통지에 대한 의견제출서', file: '과태료_의견제출서' },
    local_tax: { title: '지방세 이의신청서', file: '지방세_이의신청서' },
    national_tax: { title: '국세 이의신청서', file: '국세_이의신청서' },
    admin_appeal: { title: '행정심판 청구서', file: '행정심판_청구서' },
    info_objection: { title: '정보공개 결정 이의신청서', file: '정보공개_이의신청서' },
  };

  function agencyOf(f, fallback) {
    return f.agency || fallback;
  }

  function factBlock(f, kind) {
    var L = [];
    if (f.docNo) L.push(' - 문서번호: ' + f.docNo);
    if (f.issueDate) L.push(' - ' + (kind === 'pre' ? '발급일' : '통지일') + ': ' + koDate(f.issueDate));
    if (f.amount) L.push(' - ' + (kind === 'pre' ? '과태료 부과예정금액' : kind === 'disposition' ? '처분 관련 금액' : '부과 금액') + ': ' + wonText(f.amount));
    if (f.violationDate) L.push(' - 위반일시: ' + koDate(f.violationDate));
    if (f.place) L.push(' - 위반장소: ' + f.place);
    if (f.vehicle) L.push(' - 차량번호: ' + f.vehicle);
    if (f.violationText) L.push(' - 위반내용: ' + f.violationText);
    if (f.dispositionText) L.push(' - 처분내용: ' + f.dispositionText);
    if (f.subject) L.push(' - 청구 정보: ' + f.subject);
    if (f.decision) L.push(' - 결정 내용: ' + f.decision);
    return L;
  }

  function groundsBlock(grounds) {
    var L = [];
    grounds.forEach(function (g, i) { L.push(' ' + (i + 1) + ') ' + g); });
    return L;
  }

  function attachments(lines) {
    return ['4. 첨부서류', ' 1. 본 신청서 1부'].concat(lines.map(function (s, i) { return ' ' + (i + 2) + '. ' + s; }));
  }

  function build(letterType, ctx) {
    var f = (ctx && ctx.facts) || {};
    var grounds = ((ctx && ctx.grounds) || []).filter(function (g) { return g && g.trim(); });
    var custom = (ctx && ctx.customText || '').trim();
    var today = (ctx && ctx.todayISO) || '';
    var meta = LETTER_META[letterType];
    if (!meta) return null;
    var L = [];
    var agency = agencyOf(f, '');

    if (letterType === 'objection') {
      L.push(meta.title);
      L.push('');
      L.push('수신: ' + (agency ? agency + ' 귀하' : '과태료 부과청 귀하'));
      L.push('발신: 황원준 (연락처: ______________________)');
      L.push('작성일: ' + koDate(today));
      L.push('');
      L.push('1. 대상 처분');
      var fb = factBlock(f, 'fine');
      if (!fb.length) fb = [' - 문서번호: (통지서 참조)'];
      L = L.concat(fb);
      L.push('');
      L.push('2. 이의제기의 취지');
      L.push(' 「질서위반행위규제법」 제20조 제1항에 따라 위 과태료 부과처분에 대하여 이의제기를 하오니, 아래 사유를 검토하여 위 처분을 취소하여 주시기 바랍니다.');
      L.push('');
      L.push('3. 이의제기 사유');
      var g = grounds.length ? grounds : ['(이의제기 사유를 적어 주세요.)'];
      L = L.concat(groundsBlock(g));
      if (custom) {
        L.push('');
        L.push(' [구체적인 사실관계]');
        custom.split(/\n/).forEach(function (line) { L.push(' ' + line); });
      }
      L.push('');
      L = L.concat(attachments([
        '과태료 부과 통지서 사본 1부',
        '사실관계를 확인할 수 있는 증빙자료(사진·영상·블랙박스 등) 1부',
      ]));
      L.push('');
      L.push('위와 같이 이의제기를 합니다.');
      L.push('');
      L.push(koDate(today));
      L.push('이의제기인: 황원준 (서명 또는 인)');
    } else if (letterType === 'opinion') {
      L.push(meta.title);
      L.push('');
      L.push('수신: ' + (agency ? agency + ' 귀하' : '과태료 부과 예정 행정청 귀하'));
      L.push('발신: 황원준 (연락처: ______________________)');
      L.push('작성일: ' + koDate(today));
      L.push('');
      L.push('1. 대상 사전통지');
      var fb2 = factBlock(f, 'pre');
      if (!fb2.length) fb2 = [' - 문서번호: (사전통지서 참조)'];
      L = L.concat(fb2);
      L.push('');
      L.push('2. 의견의 요지');
      L.push(' 「질서위반행위규제법」 제16조 제2항에 따라 위 과태료 부과 사전통지에 대하여 다음과 같이 의견을 제출합니다.');
      L.push('');
      L.push('3. 의견 및 그 이유');
      var g2 = grounds.length ? grounds : ['(의견을 적어 주세요.)'];
      L = L.concat(groundsBlock(g2));
      if (custom) {
        L.push('');
        L.push(' [구체적인 사실관계]');
        custom.split(/\n/).forEach(function (line) { L.push(' ' + line); });
      }
      L.push('');
      L.push('위 의견을 검토하여 과태료 부과를 취소하거나 감경하여 주시기 바랍니다.');
      L.push('');
      L = L.concat(attachments([
        '과태료 부과 사전통지서 사본 1부',
        '의견을 뒷받침하는 증거자료(사진·영상·진단서·수급자 증명 등) 1부',
      ]));
      L.push('');
      L.push(koDate(today));
      L.push('의견제출인: 황원준 (서명 또는 인)');
    } else if (letterType === 'local_tax' || letterType === 'national_tax') {
      var isLocal = letterType === 'local_tax';
      L.push(meta.title);
      L.push('');
      L.push('이의신청인: 황원준');
      L.push(' - 주소: __________________________________');
      L.push(' - 연락처: ______________________');
      L.push('');
      L.push('대상 처분');
      var fb3 = factBlock(f, 'tax');
      if (!fb3.length) fb3 = [' - 문서번호: (납세고지서 참조)'];
      L = L.concat(fb3);
      L.push('');
      L.push('이의신청의 취지');
      L.push(' 위 처분은 통지된 세액 ' + (f.amount ? wonText(f.amount) : '') + ' 중 전부 또는 일부가 부당하므로 그 취소 또는 경정을 구합니다.');
      L.push('');
      L.push('이의신청의 이유');
      var g3 = grounds.length ? grounds : ['(이의신청 이유를 적어 주세요.)'];
      L = L.concat(groundsBlock(g3));
      if (custom) {
        L.push('');
        L.push(' [구체적인 사실관계]');
        custom.split(/\n/).forEach(function (line) { L.push(' ' + line); });
      }
      L.push('');
      L.push(isLocal
        ? '「지방세기본법」 제90조에 따라 위 처분에 대하여 이의신청을 합니다.'
        : '「국세기본법」 제66조에 따라 위 처분에 대하여 이의신청을 합니다.');
      L.push('');
      L = L.concat(attachments([
        '납세고지서 사본 1부',
        '이의신청 이유를 뒷받침하는 증빙자료 1부',
      ]));
      L.push('');
      L.push(koDate(today));
      L.push('이의신청인: 황원준 (서명 또는 인)');
      L.push((agency ? agency : '처분청') + ' 귀하');
    } else if (letterType === 'admin_appeal') {
      L.push(meta.title);
      L.push('');
      L.push('청구인: 황원준');
      L.push(' - 주소: __________________________________');
      L.push(' - 연락처: ______________________');
      L.push('피청구인: ' + (agency || '______________________'));
      L.push('');
      L.push('대상 처분');
      var fb4 = factBlock(f, 'disposition');
      if (!fb4.length) fb4 = [' - 문서번호: (처분 통지서 참조)'];
      L = L.concat(fb4);
      L.push('');
      L.push('청구의 취지');
      L.push(' 1. 피청구인이 청구인에게 한 위 처분을 취소한다.');
      L.push('');
      L.push('청구의 이유');
      var g4 = grounds.length ? grounds : ['(청구 이유를 적어 주세요.)'];
      L = L.concat(groundsBlock(g4));
      if (custom) {
        L.push('');
        L.push(' [구체적인 사실관계]');
        custom.split(/\n/).forEach(function (line) { L.push(' ' + line); });
      }
      L.push('');
      L.push('「행정심판법」 제27조에 따라 위 처분의 취소를 구하는 행정심판을 청구합니다.');
      L.push('');
      L = L.concat(attachments([
        '처분 통지서 사본 1부',
        '청구 이유를 뒷받침하는 증빙자료 1부',
      ]));
      L.push('');
      L.push(koDate(today));
      L.push('청구인: 황원준 (서명 또는 인)');
    } else if (letterType === 'info_objection') {
      L.push(meta.title);
      L.push('');
      L.push('이의신청인: 황원준');
      L.push(' - 주소: __________________________________');
      L.push(' - 연락처: ______________________');
      L.push('');
      L.push('대상 결정');
      var fb5 = factBlock(f, 'info');
      if (!fb5.length) fb5 = [' - 문서번호: (결정 통지서 참조)'];
      L = L.concat(fb5);
      L.push('');
      L.push('이의신청의 취지');
      L.push(' 위 결정을 취소하고 청구한 정보를 공개하여 주시기 바랍니다.');
      L.push('');
      L.push('이의신청의 이유');
      var g5 = grounds.length ? grounds : ['(이의신청 이유를 적어 주세요.)'];
      L = L.concat(groundsBlock(g5));
      if (custom) {
        L.push('');
        L.push(' [구체적인 사실관계]');
        custom.split(/\n/).forEach(function (line) { L.push(' ' + line); });
      }
      L.push('');
      L.push('「공공기관의 정보공개에 관한 법률」 제18조에 따라 위 결정에 대하여 이의신청을 합니다.');
      L.push('');
      L = L.concat(attachments([
        '비공개 결정 통지서 사본 1부',
        '이의신청 이유를 뒷받침하는 자료 1부',
      ]));
      L.push('');
      L.push(koDate(today));
      L.push('이의신청인: 황원준 (서명 또는 인)');
      L.push((agency ? agency : '공공기관') + ' 귀하');
    } else {
      return null;
    }

    return {
      title: meta.title,
      fileName: meta.file,
      text: L.join('\n'),
      grounds: grounds,
    };
  }

  R.letter = { build: build, GROUNDS: GROUNDS, META: LETTER_META, koDate: koDate };
})();
