# ReplyBy

**Every official letter is hiding a date you have to answer by. ReplyBy finds it.**

Paste a Korean administrative notice — a fine, a tax bill, a licence suspension, a refused information request — and ReplyBy reads what it is, finds the deadline the law sets, counts the days the way a Korean court would (first day excluded, weekends and public holidays included), tells you what happens if the date passes, and drafts the reply.

Built for **[Syntax Hacks 2026](https://syntax-hacks-2026.devpost.com/)** (Open Ended track) — solo entry, Wonjun Hwang (황원준).

- **Live app:** https://hwj030917-dev.github.io/replyby/
- **Repository:** https://github.com/hwj030917-dev/replyby
- **Devpost:** https://devpost.com/software/replyby-read-the-deadline-hidden-in-an-official-notice
- **Thumbnail:** [`docs/thumbnail.png`](docs/thumbnail.png) · **Architecture:** [`docs/architecture.png`](docs/architecture.png)

![ReplyBy](docs/thumbnail.png)

No install, no account, no server, no API key: one static page, vanilla JavaScript, and **zero network requests after load**. What you paste never leaves the browser tab.

---

## 한국어 요약

ReplyBy는 과태료·세금·행정처분·정보공개 결정 같은 **한국 행정 공문을 붙여넣으면, 법이 정한 답변 기한을 계산해 주는 무료 웹 도구**입니다.

- 공문의 종류·기관·문서번호·금액·위반 사실·근거 조문을 읽고(원문 근거 함께 표시),
- 유형별로 걸리는 법정 기한을 모두 계산합니다. **초일 불산입·주말·공휴일 보정(민법 제157조·제161조)**, 범칙금 2차 기간 같은 **연쇄 기한**까지.
- 기한이 지나면 무슨 일이 생기는지(가산금·즉결심판·확정 등)를 **금액으로** 보여주고,
- **이의제기서·의견제출서·행정심판 청구서** 같은 서면 초안을 바로 만들어 복사·인쇄·저장할 수 있습니다.
- 「보관하기」로 여러 통지서의 D-day를 모아 보고, **캘린더(.ics)에 기한을 넣을 수도** 있습니다.
- 서버 없이 브라우저에서만 동작하고, 어떤 데이터도 외부로 보내지 않습니다.

지원 유형 7종 + 기타: 과태료 부과 통지서 · 과태료 부과 사전통지서 · 범칙금 납부통고서 · 지방세 납세고지서 · 국세 납세고지서 · 행정처분 통지서 · 정보공개 비공개 결정.

> 이 앱은 일반 정보를 제공하는 도구이며 법률 자문이 아닙니다. 법령은 2026년 12월 기준 현행 조문을 옮겼고, 공휴일은 2026~2027년 관공서 공휴일(대체공휴일 포함)만 반영합니다.

스크린샷: [`docs/01-hero.png`](docs/01-hero.png) · [`docs/02-result-fine.png`](docs/02-result-fine.png) · [`docs/03-clocks-holiday.png`](docs/03-clocks-holiday.png) · [`docs/08-letter.png`](docs/08-letter.png)

---

## The problem

Korean administrative notices are written to record an administrative decision — not to be understood by the person who receives them.

- **The date is buried.** A 주정차 fine notice says "이 통지를 받은 날부터 60일 이내" in the middle of a paragraph quoting two articles of the Act on the Regulation of Violations of Public Order. A traffic 통고서 has three different numbers (10 days 100%, 20 days 120%, 150% before a summary trial). A tax bill's payment date is printed somewhere else than its objection deadline (90 days).
- **The clock starts on a day you have to find, not the date on the letter.** It runs from *the day you received it* — and the first day is not counted (민법 제157조, applied to administrative matters by 행정기본법 제6조①). If the last day is a Saturday, Sunday or public holiday, the period expires the next working day (민법 제161조).
- **Holidays matter.** A 60-day objection period that starts on 8 December 2026 ends on 6 February 2027 — the first day of the 2027 Seollal holiday — and actually runs to **10 February 2027** after the Saturday, Sunday, Seollal holidays and the substitute holiday. Almost no calendar app knows that.
- **What happens if you miss it is expensive.** A ₩40,000 fine becomes ₩41,200 after the due date plus 1.2% each month (질서위반행위규제법 제24조). A missed 범칙금 becomes a summary trial; a missed tax objection is dismissed (각하); a missed administrative appeal is barred (불변기간).
- **The alternative costs more than the problem.** A consultation costs several times the fine. Most people either pay what they are told or ignore the letter until it is too late.

A calendar reminder tells you *when you decided* to do something. ReplyBy tells you **what the law makes you answer, by when, to whom — and writes the answer.**

## What ReplyBy does

1. **Reads the notice.** Paste the text of the letter (title to signature). A weighted keyword classifier identifies the notice type with a confidence level (and the user can override it in one click). A field extractor pulls out the issuing agency, document number, notice date, the day it was received (if stated), the amount, violation facts, and the articles the notice itself cites — **each value is shown with the excerpt it came from**, so you can verify it against the paper.
2. **Starts every clock the law sets for that notice.** Each notice type has its own rule set (19 clocks across 7 types plus a fallback). They are shown together: a fine imposed after a pre-notice has only a 60-day objection and a payment date — the 20% early-payment reduction belonged to the *pre-notice* stage and is gone. That kind of distinction is the point.
3. **Counts the days like a lawyer.** Periods run from receipt with the first day excluded; a last day on Saturday, Sunday or a public holiday moves to the next working day. The 2026–2027 Korean public holiday table (including substitute holidays and the 2026 local election day) is embedded. Where one period starts after another ends — the second traffic payment window runs "from the day after the first period ends" — the clocks are chained. Each clock has a **visible arithmetic trace**.
4. **Tells you what each choice costs.** For every type: the paths the law leaves open (object, pay, appeal, do nothing), what happens if the date passes, and the numbers computed for *your* amount (₩40,000 → ₩41,200 after a 3% late charge, ₩480 per month after that; ₩120,000 → ₩144,000 → ₩180,000; ₩600,000 → ₩480,000 early payment).
5. **Drafts the reply.** Six formal Korean letters: 과태료 이의제기서, 과태료 의견제출서, 지방세 이의신청서, 국세 이의신청서, 행정심판 청구서, 정보공개 결정 이의신청서. Tick the grounds that apply, describe what happened, and the letter is filled with the document number, dates, amount and the right article. Copy it, print or save as PDF, or download it as a `.txt`.
6. **Keeps track.** Save notices into a local library with a D-day badge; export all deadlines as an `.ics` calendar file with 3-day alarms.

### Try it in 10 seconds

Open the live app and press one of the six sample chips (they are synthetic — made-up names, plates and phone numbers):

| Sample | What it shows |
|---|---|
| 과태료 부과 통지서 | 60-day objection; 60 days from 2026-12-08 lands on Seollal → **2027-02-10**; late charge maths |
| 과태료 부과 사전통지서 | Submit an opinion by 2026-12-28, or pay **₩600,000 → ₩480,000** (20% off) and lose the right to object |
| 범칙금 납부통고서 | 10 days 100% (2026-12-21) → 20 days 120% (₩144,000, rolled from Sun 01-10 to Mon 01-11) → summary trial |
| 지방세 납세고지서 | Due 2026-12-31; 90-day objection (2027-03-05); 3% late penalty but no monthly penalty under ₩450,000 |
| 행정처분 통지서 | Administrative appeal: 90 days (2027-03-09) with a hard 180-day cap (2027-06-07); separate court-suit clock |
| 정보공개 비공개 결정 | 30-day objection (2027-01-11); or an administrative appeal in 90 days without objecting |

Everything is also in English: press **EN** in the top bar (or add `?lang=en`). The interface and all explanations switch; the draft letters stay in Korean because they are addressed to Korean agencies.

## Screenshots

| | |
|---|---|
| ![Hero](docs/01-hero.png) | ![Result](docs/02-result-fine.png) |
| The input: paste a notice or pick a sample | The verdict: the first deadline, the stamp, the decoded fields with sources |
| ![Clocks](docs/03-clocks-holiday.png) | ![Letter](docs/08-letter.png) |
| Every clock with its arithmetic trace (Seollal rollover) | The drafted objection, with grounds and facts filled in |
| ![Pre-notice](docs/04-fine-pre.png) | ![Traffic](docs/05-traffic-clocks.png) |
| Pre-notice: opinion vs. 20% early payment | Traffic: 10 days / 20 days 120% / 150% before summary trial |
| ![English](docs/07-english.png) | ![Mobile](docs/09-mobile.png) |
| English mode | 390 px mobile |

Also: [`docs/06-info-denial.png`](docs/06-info-denial.png), [`docs/10-paths.png`](docs/10-paths.png), [`docs/11-library.png`](docs/11-library.png), and [`docs/12-devpost-submitted.png`](docs/12-devpost-submitted.png) (the Devpost page after submission).

## How it works

![Architecture](docs/architecture.png)

One static page; six small modules with no dependencies (plain scripts, no build step, no framework):

| File | Role |
|---|---|
| `src/holidays.js` | 2026–2027 Korean public holidays (incl. substitutes) as a date → name map |
| `src/clock.js` | Date arithmetic: first day excluded, holiday roll-forward, stated-date handling, day counts |
| `src/parser.js` | Normaliser, date/amount/Korean-numeral parsing, type classifier, field extraction with source excerpts |
| `src/rules.js` | The rule book: 7 notice types (19 clocks) plus an unknown-notice fallback, consequences, paths, checklists, statute receipts |
| `src/letter.js` | Formal Korean letter templates + grounds checkboxes |
| `src/i18n.js` | Interface strings in Korean and English |
| `src/samples.js` | Six clearly-labelled synthetic sample notices |
| `src/app.js` | Rendering, interactions, localStorage library, `.ics` export, print, copy |

### 1. Type detection

The classifier scores each type with weighted regular expressions over the normalised text — e.g. `사전통지` +7, `의견제출` +4, `과태료` +3, `이의제기` +3, `정보공개` +6, `범칙금` +8 — and reports a confidence from the margin over the runner-up. If nothing reaches the threshold the result is "unknown": the app says so, shows the generic administrative-appeal clock, and invites the user to pick the type. The user can always override the type with a dropdown; everything recomputes.

### 2. Field extraction

Every field is extracted with a labelled pattern first (`통지일: …`, `납부기한: …`, `위반일시: …`) and falls back to context patterns (`…까지 의견을`) or the last date in the document. Amounts understand `40,000원`, `30만원` and Korean numerals (`금삼백만원`). `같은 법 제24조` is resolved to the last named statute. **Each value keeps the excerpt it came from**, displayed under the value in the "What the notice says" card.

### 3. The rule book

| Notice type | Clocks | Key articles |
|---|---|---|
| 과태료 부과 통지서 | 이의제기 60일 from receipt · 납부기한 (stated) · paying now | 질서위반행위규제법 제20조①, 제21조, 제24조①② |
| 과태료 부과 사전통지서 | 의견 제출 (stated; ≥10 days) · 자진납부 −20% (same period) · fine imposed next day | 제16조①, 제18조, 시행령 제5조, 제2조의2 |
| 범칙금 납부통고서 | 10 days 100% · 20 days from the day after at 120% · 150% before summary trial · formal trial within 7 days of judgment | 도로교통법 제164조①②, 제165조①②, 즉결심판절차법 제14조① |
| 지방세 납세고지서 | 납부기한 (stated) · 이의신청 90일 | 지방세기본법 제90조, 제55조, 제91조 |
| 국세 납세고지서 | 납부기한 (stated) · 이의신청 90일 (→ 심사·심판청구 90일) | 국세기본법 제66조⑥·제61조①, 제68조 |
| 행정처분 통지서 | 행정심판 90일 · 상한 180일 from disposition · 행정소송 90일 | 행정심판법 제27조①③, 행정소송법 제20조①② |
| 정보공개 비공개 결정 | 이의신청 30일 · 행정심판 90일 (no objection needed) | 정보공개법 제18조①, 제19조② |

The app carries the quoted text and "as of" date of every article it uses, in a collapsible **Where these dates come from** section, so a reader can check the rule rather than trust the app.

### 4. Counting days — the part that is easy to get wrong

```
received 2026-12-08 (Tue)
  day 1        = 2026-12-09        first day not counted (민법 제157조)
  day 60       = 2027-02-06 (Sat)  +60 days
  2027-02-06   Saturday, 설날 연휴
  2027-02-07   Sunday, 설날
  2027-02-08   설날 연휴
  2027-02-09   대체공휴일
  → expires    = 2027-02-10 (Wed)  next working day (민법 제161조)
```

- 행정기본법 제6조① applies the Civil Code to administrative periods.
- Payments (a duty that is unfavourable to the citizen) also use Civil Code counting because of the proviso to 행정기본법 제6조②.
- Traffic second window: counted **from the end of the first window**, not receipt.
- A date written on the notice (납부기한) is used as-is unless it falls on a non-working day, in which case it rolls to the next working day — and the app says so.
- The holiday table covers 2026–2027 only (관공서의 공휴일에 관한 규정, 대체공휴일 포함, 2026 지방선거일 포함). **One-off temporary holidays (임시공휴일) are not included** — the app says this in the law section.

### 5. The dictionary / letter builder

Each letter type has a list of grounds phrased for that procedure (e.g. for an objection: not the recipient / no violation / wrong person / no prior notice / grounds for reduction / unlawful). Ticked grounds become numbered paragraphs; the optional free-text facts go in a "구체적인 사실관계" block; the document number, dates, amount, vehicle and violating act are filled from the parsed fields. Personal blanks (phone number, address, signature) are left as lines to fill by hand — the app does not invent them.

## Accuracy, scope and honesty

- **This is general information, not legal advice.** The app says so in the footer and in the law section, and recommends confirming with the issuing agency or a professional for important decisions.
- **Law snapshot: December 2026.** Articles were copied and paraphrased from the National Law Information Center (law.go.kr) as in force on 2026-12-18; each article has its own "as of" date shown. Do not rely on it for later amendments.
- **Public holidays: 2026–2027 only.** Temporary holidays (임시공휴일) and dates after 2027 are not covered. The app says so instead of guessing.
- **The receipt date is the user's.** Notices often do not state the day they were delivered. ReplyBy fills in the date printed on the notice and says, in plain words, "if it actually arrived another day, change it — the deadline moves." The user can edit it (and reset it).
- **Samples are synthetic.** All six sample notices were written for this demo; names, plate numbers, organisations (○○식당) and phone numbers are invented (055-000-0000). No real person's notice is included.
- **Some clocks are open-ended.** A 범칙금's "150% before the summary trial" and "7 days from the judgment" have no fixed date — they are shown without a date rather than given a made-up one.
- **Type detection can be wrong.** The confidence chip and a one-click type override make that recoverable; the "unknown" state shows the generic appeal clock and asks the user to choose.
- **Statute text is quoted, not authoritative.** Quotations are condensed with ellipses where marked; the official text at law.go.kr is the authority.

## Built with / what I did not write

- **Written for this hackathon (2026-12-14 → 2026-12-18, inside the submission period).** Concept, parser, rule book, date engine, letter templates, interface, CSS, tests, screenshots, thumbnail and architecture diagram.
- **Code libraries: none.** Vanilla HTML, CSS and JavaScript; no framework, no CDN, no analytics, no fonts downloaded (system fonts only). Inline SVG icons are drawn in the source.
- **AI coding assistant:** used to write and review code, the interface text and the documentation (as the rules allow; disclosed here as requested).
- **Sources:** article text from the National Law Information Center (law.go.kr): 질서위반행위규제법 [시행 2026. 10. 2.], 도로교통법 [시행 2026. 12. 3.], 지방세기본법 [시행 2026. 10. 2.], 국세기본법 [시행 2026. 10. 2.], 행정심판법 [시행 2023. 3. 21.], 행정소송법 [시행 2026. 5. 12.], 공공기관의 정보공개에 관한 법률 [시행 2023. 11. 17.], 행정기본법 [시행 2026. 3. 19.], 민법 제157조·제160조·제161조. Public holidays: 관공서의 공휴일에 관한 규정 (대통령령 제36290호, 2026-04-30 개정) and the 2026·2027 월력요항, as collected by the open holiday dataset at utileno.com (checked 2026-12-18).

## Run it locally

```bash
cd replyby
python3 -m http.server 8000
# open http://localhost:8000/?lang=ko&today=2026-12-18
```

`?lang=ko|en` sets the language; `?today=YYYY-MM-DD` pins "today" for reproducible screenshots and tests (the app otherwise uses the device's date).

### Tests

```bash
python3 tools/check.py            # headless Chromium smoke test (Playwright)
python3 tools/check.py --stills   # also regenerate docs/*.png screenshots
```

The check walks all six samples in Korean and English and asserts the exact dates, amounts, D-days and letter contents; it also exercises the receipt-date change, type override, grounds, checklist, save/library, ICS export, an unknown document, the 390 px mobile layout, and fails on any console error, page error, `NaN`/`undefined` text or external request.

### Regenerate the artwork

```bash
python3 tools/make_thumbnail.py     # docs/thumbnail.png (1200×800)
python3 tools/make_architecture.py  # docs/architecture.svg + docs/architecture.png
```

## Repository map

```
index.html            the whole app (one page)
style.css             paper-and-ink design, responsive, print styles
src/
  holidays.js         2026–2027 public holidays
  clock.js            date arithmetic for statutory periods
  parser.js           reading the notice
  rules.js            the rule book (types, clocks, statutes, outcomes, checklists)
  letter.js           reply-letter templates and grounds
  i18n.js             한국어 / English interface strings
  samples.js          six synthetic sample notices
  app.js              rendering, interactions, library, .ics, print
tools/
  check.py            headless tests + screenshots
  make_thumbnail.py   thumbnail renderer (Playwright)
  thumbnail.html      thumbnail source layout
  make_architecture.py  architecture.svg generator
docs/                 screenshots, thumbnail, architecture, Devpost copy
```

## License

MIT — see [LICENSE](LICENSE).
