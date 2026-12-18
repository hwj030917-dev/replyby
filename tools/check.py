"""Headless smoke test + screenshot capture for ReplyBy.

Runs the real page in headless Chromium, walks all six samples in Korean and English,
checks the dates and amounts each notice should produce, exercises the interactions
(type override, receipt date, grounds, save, ICS), and fails on any console error,
page error, NaN / undefined text, or external request.

    python3 tools/check.py            # test only
    python3 tools/check.py --stills   # test + write docs/*.png screenshots
"""
import json
import os
import subprocess
import sys
import time

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.sysroot/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8773
STILLS = "--stills" in sys.argv
DOCS = os.path.join(ROOT, "docs")
TODAY = "2026-12-18"
FAILS = []


def check(cond, msg):
    if cond:
        print("  ok   -", msg)
    else:
        print("  FAIL -", msg)
        FAILS.append(msg)


def serve():
    p = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd=ROOT,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    return p


def shot(pg, name):
    if STILLS:
        pg.screenshot(path=os.path.join(DOCS, name))


def element_shot(pg, selector, name):
    if not STILLS:
        return
    el = pg.query_selector(selector)
    if not el:
        print("  (no element for shot)", selector)
        return
    el.scroll_into_view_if_needed()
    pg.wait_for_timeout(300)
    el.screenshot(path=os.path.join(DOCS, name))


def body_text(pg):
    return pg.inner_text("body")


def main():
    srv = serve()
    errors, reqs = [], []
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 1400, "height": 1000}, device_scale_factor=2, locale="ko-KR")
            pg = ctx.new_page()
            pg.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
            pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
            pg.on("request", lambda r: reqs.append(r.url))
            pg.goto(f"http://localhost:{PORT}/index.html?lang=ko&today={TODAY}", wait_until="networkidle")
            pg.wait_for_timeout(400)

            print("== initial")
            check("ReplyBy" in pg.title(), "title contains ReplyBy")
            check(pg.is_visible("#notice-input"), "input visible")
            check(len(pg.query_selector_all(".sample-chip")) == 6, "6 sample chips")
            t0 = body_text(pg)
            check("NaN" not in t0 and "undefined" not in t0, "no NaN/undefined in initial body")
            check("공문에는" in t0, "hero heading present")
            if STILLS:
                pg.screenshot(path=os.path.join(DOCS, "01-hero.png"))

            print("== date engine (pure functions)")
            r = pg.evaluate("""() => {
              const T = ReplyBy.time;
              return {
                a: T.periodEnd('2026-12-08', 60),
                b: T.periodEnd('2026-12-11', 10),
                c: T.periodEnd('2026-12-11', 30),
                d: T.statedEnd('2026-12-31'),
                e: T.periodEnd('2026-12-09', 90),
                f: T.periodEnd('2026-12-05', 90),
                g: T.periodEnd('2026-12-12', 30),
                num: ReplyBy.parser.parseKoNumber('삼백만'),
              };
            }""")
            check(r["a"]["date"] == "2027-02-10" and r["a"]["raw"] == "2027-02-06" and r["a"]["rolled"], "60 days from 12-08: raw 02-06, rolled to 02-10 (Seollal)")
            check(len(r["a"]["skipped"]) == 4, "4 skipped days (Sat, Sun, Seollal, substitute)")
            check(r["b"]["date"] == "2026-12-21", "10 days from 12-11 = 12-21")
            check(r["c"]["date"] == "2027-01-11" and r["c"]["raw"] == "2027-01-10", "30 days from 12-11: Sunday rolled to 01-11")
            check(r["d"]["date"] == "2026-12-31" and not r["d"]["rolled"], "stated 12-31 stays (weekday)")
            check(r["e"]["date"] == "2027-03-09", "90 days from 12-09 = 2027-03-09")
            check(r["f"]["date"] == "2027-03-05", "90 days from 12-05 = 2027-03-05")
            check(r["g"]["date"] == "2027-01-11", "30 days from 12-12 = 2027-01-11")
            check(r["num"] == 3000000, "Korean numeral parser: 삼백만 = 3,000,000")

            # ---------- sample 1: 과태료 부과 통지서 ----------
            print("== sample: fine_imposed")
            pg.click('.sample-chip[data-sample="fine_imposed"]')
            pg.wait_for_timeout(600)
            check(pg.inner_text("#type-name") == "과태료 부과 통지서", "type = 과태료 부과 통지서")
            cd = pg.inner_text("#countdown-card")
            check("이의제기" in cd, "hero clock = 이의제기")
            check("2027년 2월 10일 (수)" in cd, "hero date = 2027-02-10 (Wed)")
            check("D-54" in cd, "hero D-54")
            check("설날 연휴" in cd and "2027. 02. 06." in cd, "holiday rollover explained")
            check("질서위반행위규제법 제20조①" in cd, "statute cited in hero")
            clocks = pg.query_selector_all(".clock-card")
            check(len(clocks) == 3, "3 clock cards for fine_imposed")
            clocks_txt = pg.inner_text("#clocks-section")
            check("2027년 1월 7일 (목)" in clocks_txt and "₩40,000" in clocks_txt, "pay deadline 2027-01-07 & ₩40,000")
            check("3% 가산금" in clocks_txt and "₩41,200" in clocks_txt and "₩480" in clocks_txt, "late charge numbers 3% / monthly 1.2%")
            check("14일 이내" in clocks_txt, "explains court referral within 14 days")
            doc = pg.inner_text("#doc-card")
            check("진주시 교통행정과-2026-1847호" in doc and "진주시장" in doc, "agency and doc no extracted")
            check("2026년 11월 21일" in doc and "12가3456" in doc, "violation date and vehicle extracted")
            check("질서위반행위규제법 제20조" in doc, "law refs extracted")
            check(pg.inner_text("#type-name") and pg.inner_text("#check-count") == "0/6 확인함", "checklist counter 0/6")
            check(len(pg.query_selector_all("#checklist-section input[data-check]")) == 6, "6 checklist items")
            check(len(pg.query_selector_all(".law-item")) == 6, "6 statute receipts")
            lt = pg.inner_text("#letter-text")
            check("과태료 부과처분 이의제기서" in lt, "letter title")
            check("제20조 제1항" in lt and "진주시 교통행정과-2026-1847호" in lt and "금 40,000원" in lt, "letter filled with facts and article")
            check(pg.inner_text("#letter-custom") == "" , "custom facts empty initially")
            if STILLS:
                pg.wait_for_timeout(200)
                shot(pg, "02-result-fine.png")
                element_shot(pg, "#clocks-section", "03-clocks-holiday.png")

            print("== interaction: grounds, custom facts, checklist, save")
            pg.check('input[data-ground="1"]')
            pg.wait_for_timeout(200)
            lt2 = pg.inner_text("#letter-text")
            check("위반 사실이 인정되지 않습니다" in lt2, "ticking a ground fills the letter")
            pg.fill("#letter-custom", "14시 30분에는 그 차량을 운전하지 않았습니다.")
            pg.wait_for_timeout(200)
            check("운전하지 않았습니다" in pg.inner_text("#letter-text"), "custom facts appear in letter")
            pg.check('input[data-check="0"]')
            pg.wait_for_timeout(150)
            check(pg.inner_text("#check-count") == "1/6 확인함", "checklist counter updates")
            pg.click("#btn-save")
            pg.wait_for_timeout(250)
            if STILLS:
                pg.evaluate("document.getElementById('toast').classList.remove('show')")
            check(len(pg.query_selector_all(".saved-item")) == 1, "saved item appears in library")
            lib = pg.evaluate("() => JSON.parse(localStorage.getItem('replyby.library.v1') || '[]').length")
            check(lib == 1, "library persisted to localStorage")
            ics = pg.evaluate("() => ReplyBy.app.buildICS()")
            check(ics.count("BEGIN:VEVENT") == 2 and "DTSTART;VALUE=DATE:20270210" in ics and "DTSTART;VALUE=DATE:20270107" in ics, "ICS has 2 events (02-10, 01-07)")
            check("VALARM" in ics and "\r\n" in ics, "ICS has 3-day alarm and CRLF")

            print("== interaction: receipt day change moves the clock")
            pg.fill("#received-input", "2026-12-10")
            pg.dispatch_event("#received-input", "change")
            pg.wait_for_timeout(350)
            cd2 = pg.inner_text("#countdown-card")
            check("2027년 2월 10일 (수)" in cd2 and "2027. 02. 08." in cd2, "receipt 12-10: raw 02-08 (Seollal) -> 02-10")
            check("D-54" in cd2, "same final date D-54")
            pg.click("#btn-reset-received")
            pg.wait_for_timeout(300)
            check("2027. 02. 06." in pg.inner_text("#countdown-card"), "reset returns to notice date")

            print("== interaction: type override")
            pg.select_option("#type-select", "fine_pre")
            pg.wait_for_timeout(300)
            check(pg.inner_text("#type-name") == "과태료 부과 사전통지서", "override to fine_pre changes type")
            check("의견 제출" in pg.inner_text("#countdown-card"), "override changes hero clock")
            pg.select_option("#type-select", "")
            pg.wait_for_timeout(300)
            check(pg.inner_text("#type-name") == "과태료 부과 통지서", "back to auto-detect")

            # ---------- sample 2: 과태료 사전통지 ----------
            print("== sample: fine_pre")
            pg.click('.sample-chip[data-sample="fine_pre"]')
            pg.wait_for_timeout(600)
            check(pg.inner_text("#type-name") == "과태료 부과 사전통지서", "type = 과태료 부과 사전통지서")
            cd = pg.inner_text("#countdown-card")
            check("의견 제출" in cd and "2026년 12월 28일 (월)" in cd and "D-10" in cd, "hero: opinion due 12-28, D-10")
            cl = pg.inner_text("#clocks-section")
            check("₩480,000" in cl, "20% discount amount ₩480,000")
            check("₩600,000" in cl, "fine amount ₩600,000")
            check("50%" in pg.inner_text("#notes-section"), "mentions extra 50% reduction for eligible groups")
            check(len(pg.query_selector_all(".clock-card")) == 3, "3 clocks (opinion, discount, imposed)")
            lt = pg.inner_text("#letter-text")
            check("과태료 부과 사전통지에 대한 의견제출서" in lt and "제16조 제2항" in lt, "opinion letter built")
            if STILLS:
                shot(pg, "04-fine-pre.png")

            # ---------- sample 3: 범칙금 ----------
            print("== sample: fine_traffic")
            pg.click('.sample-chip[data-sample="fine_traffic"]')
            pg.wait_for_timeout(600)
            check(pg.inner_text("#type-name") == "범칙금 납부통고서", "type = 범칙금 납부통고서")
            cd = pg.inner_text("#countdown-card")
            check("1차 납부" in cd and "2026년 12월 21일 (월)" in cd and "D-3" in cd, "hero: 1차 납부 due 12-21, D-3")
            cl = pg.inner_text("#clocks-section")
            check("₩120,000" in cl and "₩144,000" in cl and "₩180,000" in cl, "amounts 100% / 120% / 150%")
            pay20_txt = pg.evaluate("document.querySelector('[data-clock=\"pay20\"]').textContent")
            check("2027년 1월 11일 (월)" in cl and "2027. 01. 10." in pay20_txt, "2차 20 days: raw 01-10 Sun -> 01-11")
            check(len(pg.query_selector_all(".clock-card")) == 4, "4 clocks for traffic notice")
            check(pg.query_selector("#letter-text") is None and "서면 서식이 없습니다" in pg.inner_text("#letter-section"), "no reply letter for 범칙금")
            if STILLS:
                element_shot(pg, "#clocks-section", "05-traffic-clocks.png")

            # ---------- sample 4: 지방세 ----------
            print("== sample: local_tax")
            pg.click('.sample-chip[data-sample="local_tax"]')
            pg.wait_for_timeout(600)
            check(pg.inner_text("#type-name") == "지방세 납세고지서", "type = 지방세 납세고지서")
            cd = pg.inner_text("#countdown-card")
            check("납부기한" in cd and "2026년 12월 31일 (목)" in cd and "D-13" in cd, "hero: pay due 12-31, D-13")
            check("₩162,480" in cd, "tax amount shown")
            cl = pg.inner_text("#clocks-section")
            check("2027년 3월 5일 (금)" in cl and "90일" in cl, "objection clock 2027-03-05")
            check("지방세 이의신청서" in pg.inner_text("#letter-text"), "local tax objection letter")
            check("₩167,354" in cl, "3% late penalty amount ₩167,354 (no monthly under ₩450k)")

            # ---------- sample 5: 행정처분 ----------
            print("== sample: admin_disposition")
            pg.click('.sample-chip[data-sample="admin_disposition"]')
            pg.wait_for_timeout(600)
            check(pg.inner_text("#type-name") == "행정처분 통지서", "type = 행정처분 통지서")
            cd = pg.inner_text("#countdown-card")
            check("행정심판 청구" in cd and "2027년 3월 9일 (화)" in cd, "hero: 행정심판 90d = 2027-03-09")
            cl = pg.inner_text("#clocks-section")
            check("2027년 6월 7일 (월)" in cl and "180일" in cl, "180-day cap 2027-06-07")
            check("행정소송" in cl, "lawsuit clock shown")
            check("행정심판 청구서" in pg.inner_text("#letter-text"), "administrative appeal draft")
            check("영업정지 15일" in pg.inner_text("#doc-card"), "disposition text extracted")

            # ---------- sample 6: 정보공개 ----------
            print("== sample: info_denial")
            pg.click('.sample-chip[data-sample="info_denial"]')
            pg.wait_for_timeout(600)
            check(pg.inner_text("#type-name") == "정보공개 비공개 결정 통지서", "type = 정보공개 비공개 결정 통지서")
            cd = pg.inner_text("#countdown-card")
            check("이의신청" in cd and "2027년 1월 11일 (월)" in cd and "D-24" in cd, "hero: 30-day objection 2027-01-11, D-24")
            doc = pg.inner_text("#doc-card")
            check("등록금 회계 세부 집행 내역" in doc and "비공개 결정" in doc, "requested info and decision extracted")
            check("경상국립대학교 총장" in doc, "agency with space parsed (경상국립대학교 총장)")
            check("정보공개 결정 이의신청서" in pg.inner_text("#letter-text"), "info objection letter")
            if STILLS:
                pg.wait_for_timeout(200)
                shot(pg, "06-info-denial.png")

            # ---------- unknown text ----------
            print("== unknown text")
            pg.fill("#notice-input", "안녕하세요. 이 문서는 특별한 내용이 없는 일반 안내문입니다.")
            pg.click("#btn-analyze")
            pg.wait_for_timeout(500)
            check(pg.inner_text("#type-name") == "알 수 없는 공문", "unknown type shown")
            check("날짜를 찾지 못했" in pg.inner_text("#countdown-card"), "no-date message when no date")
            check(len(errors) == 0, "no console errors after unknown")

            # ---------- English mode ----------
            print("== English")
            pg.click("#lang-btn")
            pg.wait_for_timeout(300)
            check(pg.evaluate("document.documentElement.lang") == "en", "html lang=en")
            pg.click('.sample-chip[data-sample="fine_imposed"]')
            pg.wait_for_timeout(600)
            check(pg.inner_text("#type-name") == "과태료 fine notice (imposed)", "EN type name")
            cd = pg.inner_text("#countdown-card")
            check("Wed, 10 Feb 2027" in cd and "D-54" in cd and "days left" in cd, "EN date and countdown")
            check("falls on" in cd and "Seollal" in cd, "EN holiday rollover sentence")
            check("All the clocks" in pg.inner_text("#clocks-section"), "EN section heading")
            check("과태료 부과처분 이의제기서" in pg.inner_text("#letter-text"), "letter stays Korean in EN mode")
            if STILLS:
                pg.evaluate("document.getElementById('result').scrollIntoView({block:'start'})")
                pg.wait_for_timeout(300)
                shot(pg, "07-english.png")

            # ---------- mobile ----------
            print("== mobile (390px)")
            pg.set_viewport_size({"width": 390, "height": 844})
            pg.wait_for_timeout(400)
            pg.evaluate("window.scrollTo(0,0)")
            pg.wait_for_timeout(200)
            overflow = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            check(overflow <= 1, f"no horizontal overflow on mobile (overflow={overflow})")
            if STILLS:
                pg.screenshot(path=os.path.join(DOCS, "09-mobile.png"))
            pg.set_viewport_size({"width": 1400, "height": 1000})
            pg.wait_for_timeout(300)

            # ---------- language back to Korean for a couple of stills ----------
            pg.click("#lang-btn")
            pg.wait_for_timeout(300)
            pg.click('.sample-chip[data-sample="fine_imposed"]')
            pg.wait_for_timeout(500)
            pg.evaluate("document.documentElement.style.scrollBehavior='auto'")
            pg.evaluate("document.getElementById('result').scrollIntoView({block:'start'})")
            pg.wait_for_timeout(300)
            if STILLS:
                element_shot(pg, "#letter-section", "08-letter.png")
                element_shot(pg, "#paths-section", "10-paths.png")
                element_shot(pg, ".saved-section", "11-library.png")
                # mobile still: the result, in Korean
                pg.set_viewport_size({"width": 390, "height": 844})
                pg.wait_for_timeout(400)
                pg.evaluate("document.getElementById('result').scrollIntoView({block:'start'})")
                pg.wait_for_timeout(300)
                pg.screenshot(path=os.path.join(DOCS, "09-mobile.png"))
                pg.set_viewport_size({"width": 1400, "height": 1000})
                pg.wait_for_timeout(200)

            print("== requests & errors")
            external = [u for u in reqs if not (u.startswith(f"http://localhost:{PORT}") or u.startswith("data:") or u.startswith("blob:"))]
            check(len(external) == 0, f"no external requests (found {len(external)}: {external[:3]})")
            check(len(errors) == 0, f"no console/page errors (found {len(errors)}: {errors[:3]})")
            final_text = body_text(pg)
            check("NaN" not in final_text and "undefined" not in final_text, "no NaN/undefined text")

            b.close()
    finally:
        srv.terminate()

    print()
    if FAILS:
        print(f"FAILED {len(FAILS)} check(s):")
        for f in FAILS:
            print("  -", f)
        sys.exit(1)
    print("All checks passed.")


if __name__ == "__main__":
    main()
