/* ReplyBy — date arithmetic for Korean statutory periods.
 *
 * Rules implemented:
 *   - Civil Code art. 157 / 160: the first day is not counted (초일 불산입) for periods
 *     running "from the day of receipt" (행정기본법 art. 6(1) → Civil Code applies).
 *   - Civil Code art. 161: if the last day is a Saturday, Sunday or public holiday, the
 *     period ends on the next day that is not (we also treat Saturdays as holidays, as
 *     the Administrative Appeals Commission calculator does).
 *   - 행정기본법 art. 6(2): for periods that limit rights or impose duties the first day
 *     IS counted and the last day does NOT move — but when that works against the citizen
 *     (e.g. a payment deadline) Civil Code counting applies again (the proviso).
 */
(function () {
  var R = (window.ReplyBy = window.ReplyBy || {});
  var H = R.HOLIDAYS || {};
  var DAY = 86400000;

  function isISO(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }

  function toMs(iso) {
    if (!isISO(iso)) return NaN;
    var p = iso.split('-');
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }

  function fromMs(ms) {
    var d = new Date(ms);
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
    return y + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }

  function addDays(iso, n) { return fromMs(toMs(iso) + n * DAY); }

  function dow(iso) { return new Date(toMs(iso)).getUTCDay(); } // 0=Sun … 6=Sat

  var DOW_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var DOW_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function dowKo(iso) { return DOW_KO[dow(iso)]; }
  function dowEn(iso) { return DOW_EN[dow(iso)]; }

  function holidayName(iso, lang) {
    var h = H[iso];
    if (!h) return '';
    return lang === 'en' ? h.en : h.ko;
  }

  function isHoliday(iso) { return !!H[iso]; }
  function isWeekend(iso) { var d = dow(iso); return d === 0 || d === 6; }
  function isNonWorking(iso) { return isWeekend(iso) || isHoliday(iso); }

  /* Why a given day is not a working day — used for the explanation trace. */
  function reason(iso, lang) {
    var d = dow(iso);
    if (isHoliday(iso)) {
      var name = holidayName(iso, lang);
      if (lang === 'en') return (d === 0 ? 'Sunday, ' : d === 6 ? 'Saturday, ' : '') + name;
      return (d === 0 ? '일요일·' : d === 6 ? '토요일·' : '') + name;
    }
    if (d === 0) return lang === 'en' ? 'Sunday' : '일요일';
    if (d === 6) return lang === 'en' ? 'Saturday' : '토요일';
    return '';
  }

  /* Roll forward to the next working day. Returns the new date and every skipped day. */
  function rollForward(iso) {
    var skipped = [];
    var cur = iso, guard = 0;
    while (isNonWorking(cur) && guard < 400) {
      skipped.push(cur);
      cur = addDays(cur, 1);
      guard++;
    }
    return { date: cur, skipped: skipped };
  }

  /* A period of `days` days after `startISO`, counted Civil Code style (초일 불산입):
   * day 1 = the next day; the last day = startISO + days; holidays roll to next working day. */
  function periodEnd(startISO, days) {
    if (!isISO(startISO) || !days) return null;
    var raw = addDays(startISO, days);
    var rolled = rollForward(raw);
    return {
      date: rolled.date,
      raw: raw,
      rolled: rolled.date !== raw,
      skipped: rolled.skipped,
      start: startISO,
      days: days,
      day1: addDays(startISO, 1),
    };
  }

  /* A date written on the notice (e.g. "납부기한: 2026-12-31"). If it lands on a
   * non-working day it is treated as ending the next working day (Civil Code art. 161). */
  function statedEnd(iso) {
    if (!isISO(iso)) return null;
    var rolled = rollForward(iso);
    return {
      date: rolled.date,
      raw: iso,
      rolled: rolled.date !== iso,
      skipped: rolled.skipped,
      start: null,
      days: null,
      day1: iso,
    };
  }

  /* Whole days from `fromISO` to `toISO` (positive when `to` is later). */
  function diffDays(fromISO, toISO) {
    if (!isISO(fromISO) || !isISO(toISO)) return null;
    return Math.round((toMs(toISO) - toMs(fromISO)) / DAY);
  }

  /* Range of holidays covered — for the honesty line in the UI. */
  function coverage() { return { from: '2026-01-01', to: '2027-12-31' }; }

  R.time = {
    isISO: isISO,
    toMs: toMs,
    fromMs: fromMs,
    addDays: addDays,
    dow: dow,
    dowKo: dowKo,
    dowEn: dowEn,
    holidayName: holidayName,
    isHoliday: isHoliday,
    isWeekend: isWeekend,
    isNonWorking: isNonWorking,
    reason: reason,
    rollForward: rollForward,
    periodEnd: periodEnd,
    statedEnd: statedEnd,
    diffDays: diffDays,
    coverage: coverage,
  };
})();
