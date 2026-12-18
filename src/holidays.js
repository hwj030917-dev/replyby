/* ReplyBy — Korean public holidays, 2026–2027
 *
 * Source: 관공서의 공휴일에 관한 규정 (Presidential Decree No. 36290, amended 2026-04-30;
 * Labor Day 5/1 and Constitution Day 7/17 are public holidays from 2026) + the 2026·2027
 * 월력요항 (Astronomical / space administration almanac). Includes substitute holidays and
 * the term-end local election day (2026-06-03).
 *
 * NOT included: one-off temporary holidays (임시공휴일) declared by the government, and
 * re-run election days. When a deadline rolls over a date in 2028 or later the app says so
 * instead of guessing.
 */
(function () {
  var R = (window.ReplyBy = window.ReplyBy || {});
  var list = [
    ['2026-01-01', '신정', "New Year's Day"],
    ['2026-02-16', '설날 연휴', 'Seollal holiday'],
    ['2026-02-17', '설날', 'Seollal (Lunar New Year)'],
    ['2026-02-18', '설날 연휴', 'Seollal holiday'],
    ['2026-03-01', '삼일절', 'Independence Movement Day'],
    ['2026-03-02', '대체공휴일', 'Substitute holiday'],
    ['2026-05-01', '노동절', 'Labor Day'],
    ['2026-05-05', '어린이날', "Children's Day"],
    ['2026-05-24', '부처님오신날', "Buddha's Birthday"],
    ['2026-05-25', '대체공휴일', 'Substitute holiday'],
    ['2026-06-03', '지방선거일', 'Local Election Day'],
    ['2026-06-06', '현충일', 'Memorial Day'],
    ['2026-07-17', '제헌절', 'Constitution Day'],
    ['2026-08-15', '광복절', 'Liberation Day'],
    ['2026-08-17', '대체공휴일', 'Substitute holiday'],
    ['2026-09-24', '추석 연휴', 'Chuseok holiday'],
    ['2026-09-25', '추석', 'Chuseok'],
    ['2026-09-26', '추석 연휴', 'Chuseok holiday'],
    ['2026-10-03', '개천절', 'National Foundation Day'],
    ['2026-10-05', '대체공휴일', 'Substitute holiday'],
    ['2026-10-09', '한글날', 'Hangeul Day'],
    ['2026-12-25', '성탄절', 'Christmas Day'],
    ['2027-01-01', '신정', "New Year's Day"],
    ['2027-02-06', '설날 연휴', 'Seollal holiday'],
    ['2027-02-07', '설날', 'Seollal (Lunar New Year)'],
    ['2027-02-08', '설날 연휴', 'Seollal holiday'],
    ['2027-02-09', '대체공휴일', 'Substitute holiday'],
    ['2027-03-01', '삼일절', 'Independence Movement Day'],
    ['2027-05-01', '노동절', 'Labor Day'],
    ['2027-05-03', '대체공휴일', 'Substitute holiday'],
    ['2027-05-05', '어린이날', "Children's Day"],
    ['2027-05-13', '부처님오신날', "Buddha's Birthday"],
    ['2027-06-06', '현충일', 'Memorial Day'],
    ['2027-07-17', '제헌절', 'Constitution Day'],
    ['2027-07-19', '대체공휴일', 'Substitute holiday'],
    ['2027-08-15', '광복절', 'Liberation Day'],
    ['2027-08-16', '대체공휴일', 'Substitute holiday'],
    ['2027-09-14', '추석 연휴', 'Chuseok holiday'],
    ['2027-09-15', '추석', 'Chuseok'],
    ['2027-09-16', '추석 연휴', 'Chuseok holiday'],
    ['2027-10-03', '개천절', 'National Foundation Day'],
    ['2027-10-04', '대체공휴일', 'Substitute holiday'],
    ['2027-10-09', '한글날', 'Hangeul Day'],
    ['2027-10-11', '대체공휴일', 'Substitute holiday'],
    ['2027-12-25', '성탄절', 'Christmas Day'],
    ['2027-12-27', '대체공휴일', 'Substitute holiday'],
  ];
  var map = {};
  list.forEach(function (h) { map[h[0]] = { ko: h[1], en: h[2] }; });
  R.HOLIDAYS = map;
  R.HOLIDAY_YEARS = [2026, 2027];
})();
