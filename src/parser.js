/* ReplyBy — notice parser (pure functions, no dependencies)
 *
 * Reads the free text of a Korean administrative notice and pulls out the facts the
 * clock engine needs: what kind of notice it is, who sent it, its number, its dates,
 * the amount, the violation facts and the articles it cites. Every extracted value
 * keeps the excerpt it came from so the user can check it.
 */
(function () {
  var R = (window.ReplyBy = window.ReplyBy || {});

  var DATE_SRC = '(?:\\d{4}\\s*년\\s*\\d{1,2}\\s*월\\s*\\d{1,2}\\s*일|\\d{4}\\s*[.\\-\\/]\\s*\\d{1,2}\\s*[.\\-\\/]\\s*\\d{1,2}\\s*\\.?)';

  function normalize(text) {
    return String(text || '')
      .replace(/\r\n?/g, '\n')
      .replace(/[\uFF10-\uFF19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/^\s+|\s+$/g, '');
  }

  function toISO(dateStr) {
    if (!dateStr) return null;
    var s = String(dateStr).replace(/\s+/g, '');
    var m = /^(\d{4})년(\d{1,2})월(\d{1,2})일$/.exec(s) || /^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})\.?$/.exec(s);
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return y + '-' + (mo < 10 ? '0' : '') + mo + '-' + (d < 10 ? '0' : '') + d;
  }

  function findAllDates(text) {
    var re = new RegExp(DATE_SRC, 'g');
    var out = [], m;
    while ((m = re.exec(text))) {
      var iso = toISO(m[0]);
      if (iso) out.push({ iso: iso, index: m.index, raw: m[0].trim() });
    }
    return out;
  }

  function cleanVal(v) {
    if (v == null) return '';
    return String(v).replace(/^[\s:：\-•·]+|[\s,;]+$/g, '').replace(/\s{2,}/g, ' ').trim();
  }

  function snippet(text, index, len) {
    var a = Math.max(0, index - 12), b = Math.min(text.length, index + len + 24);
    return text.slice(a, b).replace(/\n/g, ' ⏎ ').replace(/\s+/g, ' ').trim();
  }

  /* Date that directly follows a label ("통지일: 2026년 12월 8일"). */
  function dateAfterLabel(text, labelSrc) {
    var re = new RegExp(labelSrc, 'g'), m;
    while ((m = re.exec(text))) {
      var tail = text.slice(m.index + m[0].length, m.index + m[0].length + 40);
      var dm = new RegExp('^\\s*(?:은|는|이|가)?\\s*[:：]?\\s*(' + DATE_SRC + ')').exec(tail);
      if (dm) {
        var iso = toISO(dm[1]);
        if (iso) return { iso: iso, index: m.index, raw: m[0].replace(/\s+/g, ' ').trim() + ' ' + dm[1].trim() };
      }
    }
    return null;
  }

  /* Date followed by a keyword ("2026년 12월 28일까지 ... 의견"). */
  function dateBeforeKeyword(text, kwSrc, gap) {
    var re = new RegExp('(' + DATE_SRC + ')\\s*(?:까지|까지는)[^\\n]{0,36}?(?:' + kwSrc + ')', 'g');
    var m = re.exec(text);
    if (!m) return null;
    var iso = toISO(m[1]);
    return iso ? { iso: iso, index: m.index, raw: m[0].replace(/\s+/g, ' ').trim() } : null;
  }

  function labelValue(text, labelSrc) {
    var re = new RegExp('(?:' + labelSrc + ')\\s*(?:은|는)?\\s*[:：]\\s*([^\\n]+)');
    var m = re.exec(text);
    if (!m) return null;
    var v = cleanVal(m[1]);
    if (!v) return null;
    return { value: v, index: m.index, quote: m[0].replace(/\s+/g, ' ').trim() };
  }

  /* ---------- amounts ---------- */
  var KO_DIGITS = { '영': 0, '일': 1, '이': 2, '삼': 3, '사': 4, '오': 5, '육': 6, '칠': 7, '팔': 8, '구': 9 };
  var KO_SMALL = { '십': 10, '백': 100, '천': 1000 };

  function parseKoNumber(str) {
    var total = 0, section = 0, num = 0, ok = false;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (ch in KO_DIGITS) { num = KO_DIGITS[ch]; ok = true; }
      else if (ch in KO_SMALL) { section += (num || 1) * KO_SMALL[ch]; num = 0; ok = true; }
      else if (ch === '만') { total += (section + num) * 10000; section = 0; num = 0; ok = true; }
      else if (ch === '억') { total = (total + section + num) * 100000000; section = 0; num = 0; ok = true; }
      else return null;
    }
    return ok ? total + section + num : null;
  }

  function parseAmountToken(tok) {
    var t = String(tok).replace(/\s+/g, '');
    var m = /^([\d,]+)만원$/.exec(t);
    if (m) return parseInt(m[1].replace(/,/g, ''), 10) * 10000;
    m = /^([\d,]+)원$/.exec(t);
    if (m) return parseInt(m[1].replace(/,/g, ''), 10);
    m = /^([영일이삼사오육칠팔구십백천만억]+)원$/.exec(t);
    if (m) return parseKoNumber(m[1]);
    return null;
  }

  function extractAmount(text) {
    // Prefer an explicitly labelled amount.
    var labelRe = /(?:과태료\s*부과\s*예정\s*금액|과태료\s*부과\s*금액|과태료\s*예정\s*금액|과태료\s*금액|부과\s*예정\s*금액|부과\s*금액|범칙금액|범칙금|납세액|납부할\s*세액|총\s*납부\s*금액|처분\s*금액)\s*[:：]?\s*(?:금\s*)?((?:\d{1,3}(?:,\d{3})+|\d+)\s*만?\s*원|[영일이삼사오육칠팔구십백천만억]+\s*원)/g;
    var m = labelRe.exec(text);
    if (m) {
      var v = parseAmountToken(m[1]);
      if (v) return { value: v, index: m.index, quote: m[0].replace(/\s+/g, ' ').trim() };
    }
    // Otherwise: the largest amount written in the notice.
    var allRe = /((?:\d{1,3}(?:,\d{3})+|\d+)\s*만?\s*원|[영일이삼사오육칠팔구십백천만억]+\s*원)/g;
    var best = null, mm;
    while ((mm = allRe.exec(text))) {
      var val = parseAmountToken(mm[1]);
      if (val && (!best || val > best.value)) best = { value: val, index: mm.index, quote: mm[0].trim() };
    }
    return best;
  }

  /* ---------- notice type ---------- */
  function scoreTypes(text) {
    var t = text.replace(/\s+/g, ' ');
    var s = {};
    function add(id, re, w) { if (re.test(t)) s[id] = (s[id] || 0) + w; }
    function sub(id, re, w) { if (re.test(t)) s[id] = (s[id] || 0) - w; }

    add('fine_traffic', /범칙금|납부통고서|통고처분/, 8);
    add('fine_traffic', /도로교통법/, 2);

    add('fine_pre', /사전\s*통지|사전\s*통보|부과\s*예고/, 7);
    add('fine_pre', /의견\s*제출|의견\s*진술/, 4);
    add('fine_pre', /과태료\s*부과\s*예정|과태료\s*예정\s*금액/, 4);
    add('fine_pre', /제\s*18\s*조|제\s*16\s*조/, 2);

    add('fine_imposed', /과태료/, 3);
    add('fine_imposed', /과태료[^\n]{0,12}부과\s*(?:통지|처분)|부과\s*통지서|부과처분/, 5);
    add('fine_imposed', /이의\s*제기/, 3);
    add('fine_imposed', /제\s*20\s*조|제\s*17\s*조/, 2);

    add('info_denial', /정보\s*공개/, 6);
    add('info_denial', /비공개\s*결정|부분\s*공개|비공개|부분공개/, 3);
    add('info_denial', /이의\s*신청/, 1);

    add('local_tax', /지방세/, 5);
    add('local_tax', /취득세|재산세|자동차세|주민세|등록면허세|지방소득세|지역자원시설세/, 3);
    add('local_tax', /위택스|지방세입|지방세\s*납세고지/, 3);

    add('national_tax', /국세/, 5);
    add('national_tax', /세무서장|지방국세청장|국세청장|홈택스/, 4);
    add('national_tax', /종합소득세|부가가치세|양도소득세|상속세|증여세|법인세/, 3);

    add('admin_disposition', /행정처분/, 6);
    add('admin_disposition', /영업\s*정지|영업소\s*폐쇄|면허\s*취소|등록\s*취소|시정\s*명령|과징금|이행강제금/, 4);
    add('admin_disposition', /처분\s*(?:사유|내용)/, 2);
    add('admin_disposition', /행정심판/, 2);

    // Guard: a 과태료 사전통지 should not be read as an imposed fine, and vice versa.
    if (/사전\s*통지|의견\s*제출\s*기한|의견\s*진술\s*기한/.test(t)) sub('fine_imposed', /$/, 0);
    if (/부과\s*통지서/.test(t) && !/사전\s*통지|예고\s*통지/.test(t)) sub('fine_pre', /$/, 0);

    // clean zeros
    Object.keys(s).forEach(function (k) { if (s[k] <= 0) delete s[k]; });
    return s;
  }

  function detect(text) {
    var scores = scoreTypes(text);
    var ranked = Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; })
      .map(function (k) { return { id: k, score: scores[k] }; });
    if (!ranked.length || ranked[0].score < 4) {
      return { typeId: 'unknown', confidence: 'low', scores: scores, top: ranked[0] || null, second: ranked[1] || null };
    }
    var best = ranked[0], second = ranked[1] || { score: 0 };
    var margin = best.score - second.score;
    var confidence = margin >= 5 ? 'high' : margin >= 2 ? 'medium' : 'low';
    return { typeId: best.id, confidence: confidence, scores: scores, top: best, second: ranked[1] || null };
  }

  /* ---------- full extraction ---------- */
  function extract(text) {
    var t = normalize(text);
    var facts = {}, ev = {};

    // title = first non-empty line
    var firstLine = (t.split('\n').find(function (l) { return l.trim().length > 0; }) || '').trim();
    facts.title = firstLine.slice(0, 80);

    // agency
    var agency = null;
    var aLab = labelValue(t, '처분청|부과청|발급\\s*기관|발신\\s*처|발신\\s*기관|처분\\s*기관|행정청|보낸\\s*기관');
    if (aLab) agency = aLab.value;
    if (!agency) {
      var AUTH = '(?:특별시장|광역시장|특별자치시장|특별자치도지사|도지사|시장|군수|구청장|교육감|교육장|경찰서장|세무서장|지방국세청장|국세청장|청장|원장|처장|부장관|장관|위원장|총장|학장|이사장|기관장|본부장|소장)';
      var lineRe = new RegExp('^[ \\t]*([가-힣A-Za-z·][가-힣A-Za-z· \\t]{1,20}?' + AUTH + ')[ \\t]*(?:\\[\\s*인\\s*\\]|\\(\\s*인\\s*\\)|\\(\\s*직인\\s*\\)|직인)?[ \\t]*$', 'gm');
      var lm = lineRe.exec(t);
      if (lm) agency = cleanVal(lm[1].replace(/\s+/g, ' '));
    }
    if (agency) facts.agency = agency;

    // document number
    var dn = labelValue(t, '문서\\s*번호|통지\\s*번호|통고\\s*번호|고지\\s*번호|문서\\s*관리\\s*번호|처분\\s*번호|접수\\s*번호');
    if (!dn) {
      var bare = /제?\s*\d{4}[-\s]?[가-핳A-Za-z0-9]*\d+\s*호/.exec(t);
      if (bare) dn = { value: cleanVal(bare[0]), index: bare.index, quote: bare[0].trim() };
    }
    if (dn) { facts.docNo = dn.value; ev.docNo = dn.quote; }

    // issue date
    var issue = dateAfterLabel(t, '통지\\s*일|발급\\s*일|작성\\s*일|발송\\s*일|고지\\s*일|부과\\s*일|처분\\s*일|통보\\s*일|생산\\s*일|문서\\s*작성\\s*일');
    if (!issue) {
      var dates = findAllDates(t);
      if (dates.length) issue = { iso: dates[dates.length - 1].iso, index: dates[dates.length - 1].index, raw: dates[dates.length - 1].raw };
    }
    if (issue) { facts.issueDate = issue.iso; ev.issueDate = snippet(t, issue.index, (issue.raw || '').length); }

    // receipt date, only if the notice states it
    var recv = dateAfterLabel(t, '받은\\s*날|수령\\s*일|송달\\s*일|도달\\s*일');
    if (recv) { facts.receivedDate = recv.iso; ev.receivedDate = snippet(t, recv.index, (recv.raw || '').length); }

    // payment deadline
    var pay = dateAfterLabel(t, '납부\\s*(?:기한|기일)|납기\\s*일|납부\\s*기간\\s*만료\\s*일|납부\\s*만료\\s*일');
    if (!pay) pay = dateBeforeKeyword(t, '납부|내야|납기', 40);
    if (pay) { facts.paymentDeadline = pay.iso; ev.paymentDeadline = snippet(t, pay.index, (pay.raw || '').length); }

    // opinion deadline
    var op = dateAfterLabel(t, '의견\\s*제출\\s*(?:기한|기일)|의견\\s*진술\\s*기한|의견\\s*제출\\s*일');
    if (!op) op = dateBeforeKeyword(t, '의견|진술|서면', 40);
    if (op) { facts.opinionDeadline = op.iso; ev.opinionDeadline = snippet(t, op.index, (op.raw || '').length); }

    // violation date
    var vd = dateAfterLabel(t, '위반\\s*일시|위반\\s*일자|위반\\s*시각|위반\\s*행위\\s*일시|범칙\\s*행위|단속\\s*일시');
    if (vd) { facts.violationDate = vd.iso; ev.violationDate = snippet(t, vd.index, (vd.raw || '').length); }

    // violation text
    var vt = labelValue(t, '위반\\s*내용|위반\\s*사항|처분\\s*사유|위반\\s*행위\\s*내용');
    if (vt) { facts.violationText = vt.value.slice(0, 160); ev.violationText = vt.quote; }

    // place
    var pl = labelValue(t, '위반\\s*장소|단속\\s*장소');
    if (pl) { facts.place = pl.value.slice(0, 120); ev.place = pl.quote; }

    // extra fields used by some notice types
    var subj = labelValue(t, '청구\\s*정보|청구\\s*정보의\\s*내용|청구\\s*내용');
    if (subj) { facts.subject = subj.value.slice(0, 160); ev.subject = subj.quote; }
    var dec = labelValue(t, '결정\\s*내용|결정\\s*사항');
    if (dec) { facts.decision = dec.value.slice(0, 120); ev.decision = dec.quote; }
    var disp = labelValue(t, '처분\\s*내용');
    if (disp) { facts.dispositionText = disp.value.slice(0, 160); ev.dispositionText = disp.quote; }

    // vehicle
    var vh = labelValue(t, '차량\\s*번호|등록\\s*번호');
    var vhSrc = vh ? vh.value : t;
    var vhm = /(\d{2,3})\s*([가-힣])\s*(\d{4})/.exec(vhSrc);
    if (vhm) {
      facts.vehicle = vhm[1] + vhm[2] + vhm[3];
      ev.vehicle = vh ? vh.quote : snippet(t, vhm.index, vhm[0].length);
    }

    // amount
    var am = extractAmount(t);
    if (am) { facts.amount = am.value; ev.amount = am.quote; }

    // cited articles
    var refs = [], seen = {};
    var LAW = '(?:공공기관의 정보공개에 관한 법률|즉결심판에 관한 절차법|질서위반행위규제법|도로교통법|지방세기본법|국세기본법|행정심판법|행정소송법|행정기본법|식품위생법|민법|[가-힣]{2,12}(?:법|법률)|같은\\s*법)';
    var lr = new RegExp('[「『]?(' + LAW + ')[」』]?\\s*(제\\s*\\d+\\s*조(?:의\\s*\\d+)?(?:\\s*제?\\s*\\d+\\s*항)?(?:\\s*제\\s*\\d+\\s*호)?)', 'g'), rm;
    var lastLaw = '', prevEnd = 0;
    while ((rm = lr.exec(t))) {
      var isSame = /^같은\s*법$/.test(rm[1]);
      var lawName = (isSame && lastLaw) ? lastLaw : rm[1];
      var cite = lawName + ' ' + rm[2].replace(/\s+/g, ' ');
      if (!seen[cite]) { seen[cite] = 1; refs.push(cite); }
      if (!isSame) lastLaw = rm[1];
      prevEnd = lr.lastIndex;
      if (refs.length >= 12) break;
    }
    facts.lawRefs = refs;

    return { facts: facts, evidence: ev };
  }

  function parse(text) {
    var t = normalize(text);
    var det = detect(t);
    var ex = extract(t);
    return {
      typeId: det.typeId,
      confidence: det.confidence,
      scores: det.scores,
      top: det.top,
      second: det.second,
      facts: ex.facts,
      evidence: ex.evidence,
      text: t,
    };
  }

  R.parser = {
    normalize: normalize,
    toISO: toISO,
    findAllDates: findAllDates,
    parseKoNumber: parseKoNumber,
    parseAmountToken: parseAmountToken,
    extractAmount: extractAmount,
    detect: detect,
    extract: extract,
    parse: parse,
  };
})();
