/* ReplyBy — the interface.
 * No framework, no network: reads the notice, draws the clocks, builds the draft.
 */
(function () {
  var R = window.ReplyBy;
  var T = R.time;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var EN_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var LS_KEY = 'replyby.library.v1';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function localTodayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  var qs = new URLSearchParams(location.search);
  var qToday = qs.get('today');
  var qLang = qs.get('lang');

  var state = {
    lang: (qLang === 'ko' || qLang === 'en') ? qLang : ((navigator.language || '').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en'),
    today: (qToday && /^\d{4}-\d{2}-\d{2}$/.test(qToday)) ? qToday : localTodayISO(),
    rawText: '',
    parsed: null,
    analysis: null,
    received: null,
    receivedEdited: false,
    typeOverride: null,
    checks: {},
    grounds: {},
    customText: '',
    letter: null,
    savedId: null,
    library: [],
  };

  function t(key, vars) { return R.t(key, vars, state.lang); }
  function L(obj) { if (obj == null) return ''; return (typeof obj === 'string') ? obj : (obj[state.lang] != null ? obj[state.lang] : obj.ko); }
  function P(ko, en) { return state.lang === 'en' ? en : ko; }

  function fmtWon(n) {
    if (n == null || isNaN(n)) return '';
    return '₩' + Math.round(n).toLocaleString('en-US');
  }

  function fmtDate(iso) {
    if (!iso) return '';
    var p = iso.split('-'), y = +p[0], m = +p[1], d = +p[2];
    if (state.lang === 'ko') return y + '년 ' + m + '월 ' + d + '일 (' + T.dowKo(iso) + ')';
    return T.dowEn(iso) + ', ' + d + ' ' + EN_MON[m - 1] + ' ' + y;
  }
  function fmtShort(iso) {
    if (!iso) return '';
    var p = iso.split('-'), y = +p[0], m = +p[1], d = +p[2];
    if (state.lang === 'ko') return y + '. ' + pad2(m) + '. ' + pad2(d) + '.(' + T.dowKo(iso) + ')';
    return d + ' ' + EN_MON[m - 1] + ' ' + y + ' (' + T.dowEn(iso) + ')';
  }

  function shortDay(iso) {
    var p = iso.split('-'), y = +p[0], m = +p[1], d = +p[2];
    if (state.lang === 'ko') return y + '년 ' + m + '월 ' + d + '일';
    return d + ' ' + EN_MON[m - 1] + ' ' + y;
  }

  function statuteText(c) {
    if (!c || !c.statuteId) return '';
    var s = R.STATUTES[c.statuteId];
    if (!s) return '';
    return L(s.law) + ' ' + L(s.article);
  }

  function clockStatus(c) {
    if (!c.date) return { cls: 'none', label: t('clocks.openEnded'), days: null };
    var d = T.diffDays(state.today, c.date);
    if (d > 0) return { cls: 'open', label: 'D-' + d, days: d };
    if (d === 0) return { cls: 'today', label: t('clocks.today'), days: 0 };
    return { cls: 'passed', label: t('clocks.passed'), days: d };
  }

  function pickHero() {
    var A = state.analysis;
    if (!A || !A.clocks.length) return null;
    var hero = A.clocks.filter(function (c) { return c.id === A.heroId && c.date; })[0] || null;
    if (hero && T.diffDays(state.today, hero.date) >= 0) return hero;
    var open = A.clocks.filter(function (c) {
      return c.date && T.diffDays(state.today, c.date) >= 0 && c.kind !== 'info' && c.kind !== 'cap';
    }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (open.length) return open[0];
    if (hero) return hero;
    return A.clocks.filter(function (c) { return c.date; })[0] || A.clocks[0];
  }

  /* ------------------------------------------------------------------ library */
  function loadLibrary() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function persistLibrary() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state.library)); } catch (e) { /* private mode */ }
  }

  /* ------------------------------------------------------------------ rendering */
  function renderSamples() {
    var host = $('#sample-chips');
    if (!host) return;
    host.innerHTML = R.SAMPLES.map(function (s) {
      return '<button type="button" class="sample-chip" data-sample="' + esc(s.id) + '">' +
        '<span class="chip-t">' + esc(L(s.chip)) + '</span>' +
        '<span class="chip-h">' + esc(L(s.hint)) + '</span>' +
        '<span class="chip-go" aria-hidden="true">→</span>' +
        '</button>';
    }).join('');
  }

  function evidenceHtml(key) {
    if (!state.parsed || !state.parsed.evidence) return '';
    var e = state.parsed.evidence[key];
    if (!e) return '';
    var txt = String(e).replace(/\s+/g, ' ').trim();
    if (txt.length > 110) txt = txt.slice(0, 108) + '…';
    return '<span class="ev" title="' + esc(e) + '"><span class="ev-k">' + esc(t('result.evidence')) + '</span> ' + esc(txt) + '</span>';
  }

  function docFieldsHtml() {
    var f = state.analysis.facts;
    var rows = [
      ['result.agency', 'agency', 'text'],
      ['result.docNo', 'docNo', 'text'],
      ['result.issueDate', 'issueDate', 'date'],
      ['result.amount', 'amount', 'won'],
      ['result.violationDate', 'violationDate', 'date'],
      ['result.place', 'place', 'text'],
      ['result.vehicle', 'vehicle', 'text'],
      ['result.violationText', 'violationText', 'text'],
      ['result.dispositionText', 'dispositionText', 'text'],
      ['result.subject', 'subject', 'text'],
      ['result.decision', 'decision', 'text'],
      ['result.paymentDeadline', 'paymentDeadline', 'date'],
      ['result.opinionDeadline', 'opinionDeadline', 'date'],
    ];
    var out = [];
    rows.forEach(function (r) {
      var v = f[r[1]];
      if (v == null || v === '') return;
      var shown = r[2] === 'date' ? fmtDate(v) : r[2] === 'won' ? fmtWon(v) : String(v);
      out.push('<div class="doc-row"><dt>' + esc(t(r[0])) + '</dt><dd><span class="doc-val">' + esc(shown) + '</span>' + evidenceHtml(r[1]) + '</dd></div>');
    });
    if (f.lawRefs && f.lawRefs.length) {
      out.push('<div class="doc-row"><dt>' + esc(t('result.lawRefs')) + '</dt><dd class="doc-laws">' +
        f.lawRefs.map(function (x) { return '<span class="law-chip">' + esc(x) + '</span>'; }).join('') + '</dd></div>');
    }
    if (!out.length) out.push('<div class="doc-row"><dt>' + esc(t('result.fieldsTitle')) + '</dt><dd><span class="doc-val muted">' + esc(t('result.notFound')) + '</span></dd></div>');
    return '<dl class="doc-list">' + out.join('') + '</dl>';
  }

  function traceLines(c) {
    var tr = c.trace;
    if (!tr) return [];
    var out = [];
    if (tr.kind === 'period') {
      out.push(t('trace.received', { date: fmtShort(tr.start) }));
      if (tr.chained) out.push(t('trace.chained', { start: fmtShort(tr.start), days: tr.days }));
      out.push(t('trace.day1', { date: fmtShort(tr.day1) }));
      out.push(t('trace.plus', { days: tr.days, raw: fmtShort(tr.raw) }));
      if (tr.rolled) {
        var why = T.reason(tr.raw, state.lang);
        out.push(t('trace.roll', { raw: fmtShort(tr.raw), why: why, date: fmtShort(tr.end) }));
        if (tr.skipped.length > 1) {
          var rest = tr.skipped.slice(1).map(function (iso) { return fmtShort(iso) + ' (' + T.reason(iso, state.lang) + ')'; }).join(', ');
          out.push(P('이어서 ' + rest + '도 쉬는 날이라 함께 넘어갑니다.', 'Also skipped: ' + rest + '.'));
        }
      }
    } else if (tr.kind === 'stated') {
      out.push(t('trace.stated', { date: fmtShort(tr.stated) }));
      if (tr.rolled) out.push(t('trace.statedRoll', { raw: fmtShort(tr.raw), why: T.reason(tr.raw, state.lang), date: fmtShort(tr.end) }));
    }
    return out;
  }

  function traceHtml(c, open) {
    var lines = traceLines(c);
    if (!lines.length) return '';
    return '<details class="clock-trace"' + (open ? ' open' : '') + '><summary>' + esc(t('clocks.trace')) + '</summary><ol>' +
      lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol></details>';
  }

  function ddayChip(st) {
    if (st.cls === 'open') return 'D-' + st.days;
    if (st.cls === 'today') return P('오늘 마감', 'due today');
    if (st.cls === 'passed') return P('지남', 'passed');
    return t('clocks.openEnded');
  }

  function countdownHtml(hero) {
    if (!hero) {
      return '<article class="countdown-card empty" id="countdown-card"><div class="countdown-head"><span class="kicker">' + esc(t('countdown.label')) + '</span></div>' +
        '<p class="countdown-empty">' + esc(t('result.dateMissing')) + '</p></article>';
    }
    var st = clockStatus(hero);
    var stamp;
    if (st.cls === 'open') stamp = '<span class="stamp-big">D-' + st.days + '</span><span class="stamp-small">' + esc(t('countdown.daysLeft')) + '</span>';
    else if (st.cls === 'today') stamp = '<span class="stamp-big">D-DAY</span><span class="stamp-small">' + esc(t('countdown.today')) + '</span>';
    else if (st.cls === 'passed') stamp = '<span class="stamp-big">D+' + Math.abs(st.days) + '</span><span class="stamp-small">' + esc(t('countdown.passed', { n: Math.abs(st.days) })) + '</span>';
    else stamp = '<span class="stamp-big">—</span><span class="stamp-small">' + esc(t('clocks.openEnded')) + '</span>';

    var rolled = '';
    if (hero.trace && hero.trace.rolled && hero.rawDate) {
      rolled = '<p class="countdown-rolled">' + esc(t('countdown.rolled', {
        raw: fmtShort(hero.rawDate), why: T.reason(hero.rawDate, state.lang), date: fmtShort(hero.date),
      })) + '</p>';
    }
    var basis = statuteText(hero);
    var periodText = '';
    if (hero.trace && hero.trace.kind === 'period') {
      periodText = hero.trace.chained ? t('countdown.chained', { days: hero.trace.days }) : t('countdown.fromDays', { days: hero.trace.days });
    } else if (hero.trace && hero.trace.kind === 'stated') {
      periodText = t('countdown.fromStated');
    }

    return '<article class="countdown-card kind-' + hero.kind + ' state-' + st.cls + '" id="countdown-card">' +
      '<div class="countdown-head"><span class="kicker">' + esc(t('countdown.label')) + '</span>' +
      '<span class="kind-tag kind-' + hero.kind + '">' + esc(t('clocks.kind.' + hero.kind)) + '</span></div>' +
      '<div class="countdown-main">' +
        '<div class="countdown-info">' +
          '<h3 class="countdown-title">' + esc(L(hero.title)) + '</h3>' +
          '<div class="countdown-date">' + esc(fmtDate(hero.date)) + '</div>' +
          (hero.amount != null ? '<div class="countdown-amount">' + esc(fmtWon(hero.amount)) + '</div>' : '') +
        '</div>' +
        '<div class="countdown-stamp ' + st.cls + '" aria-label="' + esc(ddayChip(st)) + '">' + stamp + '</div>' +
      '</div>' +
      rolled +
      '<div class="countdown-basis"><span class="cb-k">' + esc(t('countdown.rule')) + '</span>' +
        (basis ? '<b>' + esc(basis) + '</b>' : '') + (periodText ? ' · ' + esc(periodText) : '') +
      '</div>' +
      '<div class="countdown-actions">' +
        (state.analysis.letterType ? '<button class="btn small primary" type="button" data-scroll="letter-section">' + esc(P('답장 초안 만들기', 'Draft the reply')) + '</button>' : '') +
        '<button class="btn small ghost-light" type="button" data-ics="1">' + esc(t('letter.ics')) + '</button>' +
      '</div>' +
      '</article>';
  }

  function clockCardHtml(c, isHero) {
    var st = clockStatus(c);
    var tax = statuteText(c);
    return '<article class="clock-card kind-' + c.kind + ' sev-' + c.severity + ' state-' + st.cls + (isHero ? ' is-hero' : '') + '" data-clock="' + esc(c.id) + '">' +
      '<header class="clock-head">' +
        '<span class="kind-tag kind-' + c.kind + '">' + esc(t('clocks.kind.' + c.kind)) + '</span>' +
        '<span class="clock-dday ' + st.cls + '">' + esc(ddayChip(st)) + '</span>' +
      '</header>' +
      '<h3>' + esc(L(c.title)) + '</h3>' +
      '<p class="clock-tagline">' + esc(L(c.tagline)) + '</p>' +
      '<div class="clock-date-row"><span class="clock-date">' + (c.date ? esc(fmtDate(c.date)) : '<span class="muted">' + esc(t('clocks.openEnded')) + '</span>') + '</span>' +
        (c.amount != null ? '<span class="clock-amount">' + esc(fmtWon(c.amount)) + '</span>' : '') + '</div>' +
      (tax ? '<p class="clock-statute">' + esc(tax) + '</p>' : '') +
      (c.explain ? '<p class="clock-explain">' + esc(L(c.explain)) + '</p>' : '') +
      traceHtml(c, isHero) +
      (c.ifMissed ? '<div class="clock-missed"><b>' + esc(t('clocks.missed')) + '</b> ' + esc(L(c.ifMissed)) + '</div>' : '') +
      (c.note ? '<p class="clock-note">' + esc(L(c.note)) + '</p>' : '') +
      '</article>';
  }

  function clocksHtml(heroId) {
    return '<section class="result-block" id="clocks-section">' +
      '<header class="block-head"><h3>' + esc(t('clocks.title')) + '</h3><p>' + esc(t('clocks.sub')) + '</p></header>' +
      '<div class="clocks-grid">' + state.analysis.clocks.map(function (c) { return clockCardHtml(c, c.id === heroId); }).join('') + '</div>' +
      '</section>';
  }

  function pathsHtml() {
    var A = state.analysis;
    if (!A.paths.length) return '';
    return '<section class="result-block" id="paths-section">' +
      '<header class="block-head"><h3>' + esc(t('paths.title')) + '</h3><p>' + esc(t('paths.sub')) + '</p></header>' +
      '<div class="paths-grid">' + A.paths.map(function (p) {
        return '<article class="path-card tone-' + p.tone + '">' +
          '<span class="path-tone">' + esc(t('paths.tone.' + p.tone)) + '</span>' +
          '<h4>' + esc(L(p.title)) + '</h4>' +
          '<p class="path-when">' + esc(L(p.when)) + '</p>' +
          '<p class="path-body">' + esc(L(p.body)) + '</p>' +
          '</article>';
      }).join('') + '</div></section>';
  }

  function checklistHtml() {
    var A = state.analysis;
    return '<section class="result-block" id="checklist-section">' +
      '<header class="block-head"><h3>' + esc(t('checklist.title')) + '</h3>' +
      '<span class="check-count" id="check-count"></span>' +
      '<button type="button" class="link-btn" data-reset-checks="1">' + esc(t('checklist.reset')) + '</button></header>' +
      '<ul class="checklist">' + A.checklist.map(function (c, i) {
        return '<li><label class="check-item"><input type="checkbox" data-check="' + i + '"' + (state.checks[i] ? ' checked' : '') + '><span class="check-box" aria-hidden="true"></span><span class="check-text">' + esc(L(c)) + '</span></label></li>';
      }).join('') + '</ul></section>';
  }

  function notesHtml() {
    var A = state.analysis;
    if (!A.notes.length) return '';
    return '<section class="result-block" id="notes-section">' +
      '<header class="block-head"><h3>' + esc(t('notes.title')) + '</h3></header>' +
      '<ul class="notes-list">' + A.notes.map(function (n) { return '<li>' + esc(L(n)) + '</li>'; }).join('') + '</ul></section>';
  }

  function letterHtml() {
    var A = state.analysis;
    if (!A.letterType) {
      return '<section class="result-block" id="letter-section">' +
        '<header class="block-head"><h3>' + esc(t('letter.title')) + '</h3></header>' +
        '<p class="no-letter">' + esc(t('letter.noLetter')) + '</p></section>';
    }
    var opts = R.letter.GROUNDS[A.letterType] || [];
    var grounds = opts.map(function (g, i) {
      return '<li><label class="check-item"><input type="checkbox" data-ground="' + i + '"' + (state.grounds[i] ? ' checked' : '') + '>' +
        '<span class="check-box" aria-hidden="true"></span><span class="check-text">' + esc(g) + '</span></label></li>';
    }).join('');
    var text = state.letter ? state.letter.text : '';
    return '<section class="result-block" id="letter-section">' +
      '<header class="block-head"><h3>' + esc(t('letter.title')) + '</h3><p>' + esc(t('letter.sub')) + '</p></header>' +
      '<div class="letter-grid">' +
        '<div class="letter-controls">' +
          '<fieldset class="grounds"><legend>' + esc(t('letter.grounds')) + '</legend><ul class="checklist compact">' + grounds + '</ul></fieldset>' +
          '<label class="custom-label" for="letter-custom">' + esc(t('letter.custom')) + '</label>' +
          '<textarea id="letter-custom" rows="4" placeholder="' + esc(t('letter.customPh')) + '">' + esc(state.customText) + '</textarea>' +
          '<div class="letter-actions">' +
            '<button type="button" class="btn small primary" data-act="copy">' + esc(t('letter.copy')) + '</button>' +
            '<button type="button" class="btn small ghost" data-act="print">' + esc(t('letter.print')) + '</button>' +
            '<button type="button" class="btn small ghost" data-act="download">' + esc(t('letter.download')) + '</button>' +
            '<button type="button" class="btn small ghost" data-ics="1">' + esc(t('letter.ics')) + '</button>' +
          '</div>' +
          '<p class="letter-lang-note">' + esc(t('letter.langNote')) + '</p>' +
        '</div>' +
        '<div class="letter-paper-wrap"><div class="letter-paper"><pre id="letter-text">' + esc(text) + '</pre></div></div>' +
      '</div></section>';
  }

  function lawHtml() {
    var A = state.analysis;
    var items = A.statuteIds.map(function (id, i) {
      var s = R.STATUTES[id];
      if (!s) return '';
      return '<details class="law-item"' + (i < 2 ? ' open' : '') + '><summary><b>' + esc(L(s.law)) + '</b> ' + esc(L(s.article)) +
        '<span class="law-asof">' + esc(t('law.asOf')) + ' ' + esc(L(s.asOf)) + '</span></summary>' +
        '<blockquote>' + esc(L(s.quote)) + '</blockquote></details>';
    }).join('');
    return '<section class="result-block" id="law-section">' +
      '<header class="block-head"><h3>' + esc(t('law.title')) + '</h3></header>' +
      '<div class="law-list">' + items + '</div>' +
      '<p class="law-note">' + esc(t('law.note')) + '</p>' +
      '<p class="law-note">' + esc(t('law.holidayNote')) + '</p>' +
      '</section>';
  }

  function resultTopHtml() {
    var A = state.analysis, p = state.parsed;
    var type = A.type;
    var conf = state.typeOverride ? P('직접 고른 유형', 'chosen by you') : t('result.conf.' + p.confidence);
    var opts = '<option value="">' + esc(P('자동 판별', 'Auto-detect')) + (p.typeId !== 'unknown' ? ' — ' + esc(L(R.TYPES[p.typeId].label)) : '') + '</option>';
    R.TYPE_ORDER.forEach(function (id) {
      if (id === 'unknown') return;
      var sel = (state.typeOverride === id) ? ' selected' : '';
      opts += '<option value="' + esc(id) + '"' + sel + '>' + esc(L(R.TYPES[id].label)) + '</option>';
    });
    if (state.typeOverride === 'unknown') opts += '<option value="unknown" selected>' + esc(L(R.TYPES.unknown.label)) + '</option>';

    var src = state.receivedEdited ? t('result.receivedUser') : (p.facts.receivedDate ? t('result.receivedStated') : t('result.receivedFromDoc'));
    var base = p.facts.receivedDate || p.facts.issueDate || null;
    var canReset = state.receivedEdited && base;
    var saved = state.savedId ? ' disabled' : '';
    return '<div class="result-top">' +
      '<div class="type-row">' +
        '<div class="type-text">' +
          '<p class="kicker">' + esc(t('result.kicker')) + '</p>' +
          '<h2 id="type-name">' + esc(L(type.label)) + '</h2>' +
          '<p class="type-blurb">' + esc(L(type.blurb)) + '</p>' +
        '</div>' +
        '<div class="type-side">' +
          '<span class="conf-chip conf-' + (state.typeOverride ? 'manual' : p.confidence) + '">' + esc(P('유형', 'type')) + ' · ' + esc(conf) + '</span>' +
          '<button type="button" class="btn small ghost" id="btn-save" data-save="1"' + saved + '>' + esc(state.savedId ? t('saved.saved') : t('saved.save')) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="type-tools">' +
        '<label class="field-inline"><span>' + esc(t('result.override')) + '</span><select id="type-select">' + opts + '</select></label>' +
        '<label class="field-inline"><span>' + esc(t('result.receivedLabel')) + '</span><input type="date" id="received-input" value="' + esc(state.received || '') + '"></label>' +
        '<span class="received-src">' + esc(src) + '</span>' +
        (canReset ? '<button type="button" class="link-btn" id="btn-reset-received" data-reset-received="1">' + esc(P('문서 날짜로 되돌리기', 'reset to notice date')) + '</button>' : '') +
        '<span class="today-line">' + esc(t('result.todayLine', { date: shortDay(state.today), dow: state.lang === 'ko' ? T.dowKo(state.today) : T.dowEn(state.today) })) + '</span>' +
      '</div>' +
      '<p class="received-hint">' + esc(t('result.receivedHint')) + '</p>' +
      '</div>';
  }

  function renderResult() {
    var res = $('#result');
    if (!state.analysis) { res.hidden = true; res.innerHTML = ''; return; }
    res.hidden = false;
    var hero = pickHero();
    var html = '<div class="result-inner">' +
      resultTopHtml() +
      '<div class="verdict-grid">' +
        countdownHtml(hero) +
        '<aside class="doc-card" id="doc-card">' +
          '<header class="doc-card-head"><span class="kicker">' + esc(t('result.fieldsTitle')) + '</span>' +
          (state.analysis.facts.title ? '<p class="doc-title">「' + esc(state.analysis.facts.title) + '」</p>' : '') + '</header>' +
          docFieldsHtml() +
        '</aside>' +
      '</div>' +
      clocksHtml(hero ? hero.id : null) +
      pathsHtml() +
      '<div class="two-col">' + checklistHtml() + notesHtml() + '</div>' +
      letterHtml() +
      lawHtml() +
      '</div>';
    res.innerHTML = html;
    updateCheckCount();
  }

  function renderLibrary() {
    var host = $('#saved-list');
    if (!host) return;
    if (!state.library.length) {
      host.innerHTML = '<p class="saved-empty">' + esc(t('saved.empty')) + '</p>';
      return;
    }
    host.innerHTML = state.library.map(function (it) {
      var typeShort = R.TYPES[it.typeId] ? L(R.TYPES[it.typeId].short) : it.typeId;
      var chip = '', cls = 'none';
      if (it.deadline) {
        var d = T.diffDays(state.today, it.deadline);
        if (d > 0) { chip = 'D-' + d; cls = 'open'; }
        else if (d === 0) { chip = P('오늘', 'today'); cls = 'today'; }
        else { chip = P('지남', 'passed'); cls = 'passed'; }
      }
      var label = it.deadlineLabel ? L(it.deadlineLabel) : '';
      return '<article class="saved-item" data-id="' + esc(it.id) + '">' +
        '<div class="saved-main">' +
          '<span class="saved-type">' + esc(typeShort) + '</span>' +
          '<h4>' + esc(it.docNo || it.title || '') + '</h4>' +
          '<p>' + esc(it.agency || '') + (it.amount != null ? ' · ' + esc(fmtWon(it.amount)) : '') + '</p>' +
          (it.deadline ? '<p class="saved-deadline">' + esc(label) + ' — ' + esc(fmtDate(it.deadline)) + '</p>' : '') +
        '</div>' +
        '<div class="saved-side">' +
          '<span class="saved-dday ' + cls + '">' + esc(chip) + '</span>' +
          '<div class="saved-btns">' +
            '<button type="button" class="btn small primary" data-open="' + esc(it.id) + '">' + esc(t('saved.open')) + '</button>' +
            '<button type="button" class="link-btn" data-remove="' + esc(it.id) + '">' + esc(t('saved.remove')) + '</button>' +
          '</div>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  function applyLang() {
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    document.documentElement.lang = state.lang;
    document.title = t('doc.title');
    var ta = $('#notice-input');
    if (ta) ta.setAttribute('placeholder', t('input.placeholder'));
  }

  /* ------------------------------------------------------------------ state changes */
  function groundsArray() {
    var A = state.analysis;
    if (!A || !A.letterType) return [];
    var opts = R.letter.GROUNDS[A.letterType] || [];
    return opts.filter(function (_, i) { return !!state.grounds[i]; });
  }

  function rebuild(keepSelections) {
    if (!state.parsed) return;
    var typeId = state.typeOverride || state.parsed.typeId;
    var facts = {};
    Object.keys(state.parsed.facts).forEach(function (k) { facts[k] = state.parsed.facts[k]; });
    state.analysis = R.buildAnalysis(typeId, facts, state.received || null);
    if (!keepSelections) { state.checks = {}; state.grounds = {}; state.customText = ''; }
    state.letter = null;
    if (state.analysis.letterType) {
      state.letter = R.letter.build(state.analysis.letterType, {
        facts: state.analysis.facts, todayISO: state.today, grounds: groundsArray(), customText: state.customText,
      });
    }
  }

  function updateLetterText() {
    var A = state.analysis;
    if (!A || !A.letterType) return;
    state.letter = R.letter.build(A.letterType, {
      facts: A.facts, todayISO: state.today, grounds: groundsArray(), customText: state.customText,
    });
    var el = $('#letter-text');
    if (el) el.textContent = state.letter ? state.letter.text : '';
  }

  function updateCheckCount() {
    var A = state.analysis;
    if (!A) return;
    var total = A.checklist.length;
    var n = Object.keys(state.checks).filter(function (k) { return state.checks[k]; }).length;
    var el = $('#check-count');
    if (el) el.textContent = t('checklist.done', { n: n, total: total });
  }

  function analyzeText(text) {
    text = String(text || '').trim();
    var msg = $('#input-msg');
    if (text.length < 10) {
      if (msg) msg.textContent = t('input.tooShort');
      return;
    }
    if (msg) msg.textContent = '';
    state.rawText = text;
    state.parsed = R.parser.parse(text);
    state.typeOverride = null;
    state.savedId = null;
    state.received = state.parsed.facts.receivedDate || state.parsed.facts.issueDate || null;
    state.receivedEdited = false;
    state.checks = {};
    state.grounds = {};
    state.customText = '';
    rebuild(false);
    renderResult();
    var res = $('#result');
    res.hidden = false;
    res.scrollIntoView({ block: 'start' });
  }

  function loadSample(id) {
    var s = R.SAMPLES.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var ta = $('#notice-input');
    ta.value = s.text;
    analyzeText(s.text);
  }

  function saveCurrent() {
    if (!state.analysis) return;
    var hero = pickHero();
    var item = {
      id: 'rb-' + Date.now(),
      savedAt: state.today,
      typeId: state.analysis.typeId,
      docNo: state.analysis.facts.docNo || '',
      agency: state.analysis.facts.agency || '',
      title: state.analysis.facts.title || '',
      amount: state.analysis.facts.amount != null ? state.analysis.facts.amount : null,
      issueDate: state.analysis.facts.issueDate || null,
      received: state.received || null,
      deadline: hero && hero.date ? hero.date : null,
      deadlineLabel: hero ? { ko: hero.title.ko, en: hero.title.en } : null,
      rawText: state.rawText,
    };
    state.library.unshift(item);
    if (state.library.length > 40) state.library.length = 40;
    persistLibrary();
    state.savedId = item.id;
    var btn = $('#btn-save');
    if (btn) { btn.textContent = t('saved.saved'); btn.disabled = true; }
    renderLibrary();
    showToast(t('toast.saved'));
  }

  function openSaved(id) {
    var it = state.library.filter(function (x) { return x.id === id; })[0];
    if (!it || !it.rawText) return;
    $('#notice-input').value = it.rawText;
    state.rawText = it.rawText;
    state.parsed = R.parser.parse(it.rawText);
    state.typeOverride = (it.typeId && it.typeId !== state.parsed.typeId) ? it.typeId : null;
    var base = state.parsed.facts.receivedDate || state.parsed.facts.issueDate || null;
    state.received = it.received || base;
    state.receivedEdited = !!(it.received && base && it.received !== base) || (!base && !!it.received);
    state.checks = {};
    state.grounds = {};
    state.customText = '';
    state.savedId = it.id;
    rebuild(false);
    renderResult();
    $('#result').scrollIntoView({ block: 'start' });
  }

  /* ------------------------------------------------------------------ files & clipboard */
  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    showToast(t('toast.downloaded'));
  }

  function safeFileName(s) { return String(s || 'replyby').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 60); }

  function buildICS() {
    var A = state.analysis;
    if (!A) return '';
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ReplyBy//Notice deadlines//KO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    var stamp = state.today.replace(/-/g, '') + 'T000000Z';
    var docKey = safeFileName(A.facts.docNo || A.facts.title || 'notice').replace(/[^A-Za-z0-9]/g, '') || 'notice';
    A.clocks.filter(function (c) { return !!c.date; }).forEach(function (c, i) {
      var d = c.date.replace(/-/g, '');
      var next = T.addDays(c.date, 1).replace(/-/g, '');
      var title = '[ReplyBy] ' + L(c.title) + ' — ' + (A.facts.docNo || A.facts.title || '');
      var desc = (statuteText(c) || '') + '\n' + L(c.tagline || '') + (c.amount != null ? '\n' + fmtWon(c.amount) : '');
      lines.push('BEGIN:VEVENT');
      lines.push('UID:replyby-' + docKey + '-' + c.id + '-' + i + '@replyby.local');
      lines.push('DTSTAMP:' + stamp);
      lines.push('DTSTART;VALUE=DATE:' + d);
      lines.push('DTEND;VALUE=DATE:' + next);
      lines.push('SUMMARY:' + icsEsc(title));
      lines.push('DESCRIPTION:' + icsEsc(desc));
      lines.push('BEGIN:VALARM');
      lines.push('TRIGGER:-P3D');
      lines.push('ACTION:DISPLAY');
      lines.push('DESCRIPTION:' + icsEsc(title));
      lines.push('END:VALARM');
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }
  function icsEsc(s) {
    return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = t('letter.copied');
      setTimeout(function () { btn.textContent = old; }, 1800);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      ta.remove(); done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  function printLetter() {
    if (!state.letter) return;
    var area = $('#print-area');
    if (!area) { area = document.createElement('div'); area.id = 'print-area'; document.body.appendChild(area); }
    area.innerHTML = '<pre>' + esc(state.letter.text) + '</pre>';
    document.body.classList.add('printing-letter');
    setTimeout(function () { window.print(); }, 60);
  }
  window.addEventListener('afterprint', function () { document.body.classList.remove('printing-letter'); });

  var toastTimer = null;
  function showToast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ------------------------------------------------------------------ events */
  function onResultClick(e) {
    var el = e.target.closest ? e.target.closest('[data-scroll],[data-ics],[data-act],[data-save],[data-reset-received],[data-reset-checks]') : null;
    if (!el) return;
    if (el.hasAttribute('data-scroll')) {
      var target = document.getElementById(el.getAttribute('data-scroll'));
      if (target) target.scrollIntoView({ block: 'start' });
      return;
    }
    if (el.hasAttribute('data-ics')) {
      if (!state.analysis) return;
      var name = 'replyby-' + safeFileName(state.analysis.facts.docNo || state.analysis.facts.title || 'deadlines') + '.ics';
      download(name, buildICS(), 'text/calendar;charset=utf-8');
      return;
    }
    if (el.hasAttribute('data-act')) {
      var act = el.getAttribute('data-act');
      if (!state.letter) return;
      if (act === 'copy') copyText(state.letter.text, el);
      else if (act === 'print') printLetter();
      else if (act === 'download') download((state.letter.fileName || 'replyby-letter') + '.txt', state.letter.text);
      return;
    }
    if (el.hasAttribute('data-save')) { saveCurrent(); return; }
    if (el.hasAttribute('data-reset-received')) {
      var base = state.parsed.facts.receivedDate || state.parsed.facts.issueDate || null;
      state.received = base; state.receivedEdited = false;
      rebuild(true); renderResult();
      return;
    }
    if (el.hasAttribute('data-reset-checks')) {
      state.checks = {};
      $$('#checklist-section input[data-check]').forEach(function (cb) { cb.checked = false; });
      updateCheckCount();
      return;
    }
  }

  function onResultChange(e) {
    var el = e.target;
    if (el.id === 'type-select') {
      state.typeOverride = el.value || null;
      rebuild(true); renderResult();
      return;
    }
    if (el.id === 'received-input') {
      if (!el.value) return;
      state.received = el.value;
      var base = state.parsed.facts.receivedDate || state.parsed.facts.issueDate || null;
      state.receivedEdited = el.value !== base;
      rebuild(true); renderResult();
      return;
    }
    if (el.hasAttribute('data-check')) {
      state.checks[el.getAttribute('data-check')] = el.checked;
      updateCheckCount();
      return;
    }
    if (el.hasAttribute('data-ground')) {
      state.grounds[el.getAttribute('data-ground')] = el.checked;
      updateLetterText();
      return;
    }
  }

  function onResultInput(e) {
    if (e.target && e.target.id === 'letter-custom') {
      state.customText = e.target.value;
      updateLetterText();
    }
  }

  function bind() {
    var langBtn = $('#lang-btn');
    if (langBtn) langBtn.addEventListener('click', function () {
      state.lang = state.lang === 'ko' ? 'en' : 'ko';
      applyLang();
      renderSamples();
      renderLibrary();
      if (state.analysis) renderResult();
    });

    var chips = $('#sample-chips');
    if (chips) chips.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-sample]') : null;
      if (b) loadSample(b.getAttribute('data-sample'));
    });

    var btnAnalyze = $('#btn-analyze');
    if (btnAnalyze) btnAnalyze.addEventListener('click', function () {
      analyzeText($('#notice-input').value);
    });

    var input = $('#notice-input');
    if (input) input.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') analyzeText(input.value);
    });

    var btnClear = $('#btn-clear');
    if (btnClear) btnClear.addEventListener('click', function () {
      input.value = '';
      state.rawText = ''; state.parsed = null; state.analysis = null; state.letter = null; state.savedId = null;
      state.checks = {}; state.grounds = {}; state.customText = '';
      var msg = $('#input-msg'); if (msg) msg.textContent = '';
      var res = $('#result'); res.hidden = true; res.innerHTML = '';
      input.focus();
    });

    var res = $('#result');
    res.addEventListener('click', onResultClick);
    res.addEventListener('change', onResultChange);
    res.addEventListener('input', onResultInput);

    var saved = $('#saved-list');
    if (saved) saved.addEventListener('click', function (e) {
      var open = e.target.closest ? e.target.closest('[data-open]') : null;
      if (open) { openSaved(open.getAttribute('data-open')); return; }
      var rm = e.target.closest ? e.target.closest('[data-remove]') : null;
      if (rm) {
        var id = rm.getAttribute('data-remove');
        state.library = state.library.filter(function (x) { return x.id !== id; });
        persistLibrary(); renderLibrary();
      }
    });
  }

  /* ------------------------------------------------------------------ init */
  function init() {
    state.library = loadLibrary();
    applyLang();
    renderSamples();
    renderLibrary();
    bind();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // exposed for the smoke test
  R.app = {
    state: state,
    analyzeText: analyzeText,
    loadSample: loadSample,
    pickHero: pickHero,
    buildICS: buildICS,
    saveCurrent: saveCurrent,
    renderResult: renderResult,
    renderLibrary: renderLibrary,
  };
})();
