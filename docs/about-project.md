# About the project — ReplyBy

> **Tagline:** Every official letter is hiding a date you have to answer by. ReplyBy finds it.

## Inspiration

In Korea, administrative notices arrive as paper with a red seal and a paragraph of legal citations. A parking fine. A health-inspection penalty. A car-tax bill. A licence suspension. A refused information request.

The date that decides what happens is not on the calendar — it is buried in a sentence like *"같은 법 제20조에 따라 이 통지를 받은 날부터 60일 이내에 … 이의제기를 하실 수 있습니다."* And even after you find the sentence, the count is not obvious:

- the period starts on **the day you received the letter**, not the date printed on it;
- the first day is **not counted** (민법 제157조, applied to administrative matters by 행정기본법 제6조①);
- if the last day is a **Saturday, Sunday or public holiday**, the period expires the next working day (민법 제161조);
- and a period can annex another one — a traffic 범칙금 gives 10 days at 100%, then 20 days *from the day after that* at 120%, then a summary trial.

I watched people around me pay a fine they could have contested because the objection seemed more trouble than the money, or miss a tax objection because they thought the payment date was the only date that mattered. I am a public-administration student; the laws are not secret, but they are not readable at the kitchen table either. A lawyer costs several times the fine, a calendar reminder only remembers what you already decided, and a generic AI chat doesn't show its arithmetic.

I wanted a tool that meets the letter where it is: you paste the text, and it tells you **what this is, which dates the law actually sets, how the days are counted, what each choice costs, and what to write back** — and shows the statute it relied on so you can check it on the government's own site.

## What it does

**ReplyBy** is a single static web page that reads a Korean administrative notice and turns it into a deadline and a reply.

1. **Reads the notice.** Paste the text (title to signature) or press one of six sample chips. A weighted keyword classifier identifies the notice type and a confidence — 과태료 fine imposed, 과태료 pre-notice, traffic 범칙금 notice, local tax bill, national tax bill, administrative disposition, or information-disclosure denial. The user can override the type in a dropdown. A field extractor pulls out the issuing agency, document number, notice date, receipt date (if stated), amount, violation date/place, vehicle, violating act, the decision, and the articles the notice cites — **every value is displayed with the excerpt it came from** so it can be checked against the paper.
2. **Finds every clock the law sets for that notice.** Not one date — all of them. For an imposed fine: the 60-day objection (질서위반행위규제법 제20조①), the payment date written on the notice, and the fact that the 20% early-payment reduction belonged to the *pre-notice* stage and is no longer available. For a pre-notice: submit an opinion by the stated date, or pay ₩600,000 → ₩480,000 within that period and lose the right to object. For a traffic notice: 10 days 100% → 20 days 120% → 150% before a summary trial → 7 days to request a formal trial after judgment. For an administrative order: a 90-day appeal with a hard 180-day cap, plus the separate court-suit clock.
3. **Counts the days the way a Korean court would.** First day excluded; last day on Saturday/Sunday/public holiday moves to the next working day; a stated date (납부기한) is used as-is unless it falls on a non-working day. The 2026–2027 public-holiday table — including substitute holidays and the 2026 local-election day — is embedded. Chained periods are counted from the end of the previous one. Every clock has a **visible arithmetic trace**:

   ```
   received 2026-12-08 (Tue) → day 1 = 12-09 (초일 불산입) → day 60 = 2027-02-06 (Sat)
   2027-02-06 토·설날 연휴 → 02-07 일·설날 → 02-08 설날 연휴 → 02-09 대체공휴일
   → expires 2027-02-10 (Wed)
   ```
4. **Shows what each choice costs.** For every type: the paths the law leaves open (object, pay, appeal, do nothing) and what happens if the date passes — with the numbers computed for *your* amount: a ₩40,000 fine becomes ₩41,200 after the 3% late charge plus ₩480 per month (질서위반행위규제법 제24조); a ₩120,000 범칙금 becomes ₩144,000 then ₩180,000; a ₩162,480 car tax gets a 3% penalty but no monthly penalty because it is under ₩450,000.
5. **Drafts the reply.** Six formal Korean letters — 과태료 이의제기서, 과태료 사전통지 의견제출서, 지방세 이의신청서, 국세 이의신청서, 행정심판 청구서, 정보공개 결정 이의신청서. Tick the grounds that apply, add what happened, and the letter is filled with the document number, dates, amount and the right article — ready to copy, print as PDF, or save as `.txt`.
6. **Keeps track.** Save notices into a local library with a D-day badge; export every deadline as an `.ics` calendar file with a 3-day alarm.
7. **Shows its work.** A "Where these dates come from" section lists each article used, its quoted text, and its "as of" date (all from the National Law Information Center, law.go.kr, December 2026). The whole interface works in Korean and English.

**Who it is for:** anyone in Korea who receives an administrative notice and is not a lawyer — students and part-timers with a parking fine, a small-business owner facing a suspension, a tenant with a tax bill, a citizen whose information request was refused. Also the people who help them: a parent, a friend, a community office.

**How to try it (30 seconds):** open the live app, press the first sample chip ("과태료 부과 통지서"), and look at the countdown: **2027년 2월 10일 (수) · D-54** with the explanation that the 60th day (2027-02-06) is the first day of the Seollal holiday. Scroll to "All the clocks" for the arithmetic trace, then "Draft the reply" to see the objection filled in. Change the "받은 날" date to see the deadline move; press EN to switch the interface.

## How we built it

A single static page with **no framework, no build step, no libraries and no network requests after load**:

- `src/holidays.js` — the 2026–2027 public-holiday map (dates, Korean/English names, substitutes, election day).
- `src/clock.js` — the date engine: Civil-Code counting (`periodEnd`), holiday roll-forward, stated-date handling (`statedEnd`), day differences. Pure functions over `YYYY-MM-DD` strings in UTC so no time-zone bug can shift a day.
- `src/parser.js` — text normalisation, Korean-date parsing (`2026년 12월 8일`, `2026.12.08`), amounts (`40,000원`, `30만원`, Korean numerals `금삼백만원`), a weighted keyword classifier, and labelled field extraction with source excerpts (`통지일:`, `납부기한:`, `위반일시:`, `…까지 의견을`, `같은 법 제N조` resolution).
- `src/rules.js` — the rule book: 7 notice types + an unknown fallback, 19 clocks, statute receipts with quotes, consequences, option cards, checklists and notes, all bilingual.
- `src/letter.js` — the six letter templates and the per-procedure grounds.
- `src/app.js` — rendering, state, localStorage library, `.ics` generation, copy / print / download, language toggle.
- `src/samples.js` — six synthetic sample notices.

The **type classifier** is deliberately simple and inspectable: each type scores weighted matches over the normalised text (e.g. `사전통지` +7, `의견제출` +4, `과태료` +3, `이의제기` +3, `범칙금` +8, `정보공개` +6), and the margin over the runner-up becomes a confidence (high / medium / low). If nothing clears the threshold the result is "unknown": the app says so, shows the generic 90-day administrative-appeal clock, and asks the user to pick the type.

**Counting** follows the law rather than a generic date library. 행정기본법 제6조① applies the Civil Code to administrative periods, so day 1 is the day after receipt; 민법 제161조 moves a last day on a Saturday or public holiday to the next working day; for a payment (unfavourable to the citizen) the proviso of 행정기본법 제6조② brings the Civil Code back in. Stated dates on the notice are used directly and rolled the same way, and the trace says which rule did what.

**Testing:** `tools/check.py` drives the real page in headless Chromium through all six samples in Korean and English and asserts exact dates, amounts, D-days and letter content — plus type override, receipt-date editing, grounds, checklist, save/library, `.ics`, an unknown document, the 390 px layout and zero external requests. It fails on any console error, page error or `NaN`/`undefined` text. `tools/check.py --stills` also regenerates the screenshots.

## Challenges we ran into

- **Statute numbering is not what you remember.** While checking the current text, the objection article in the 질서위반행위규제법 turned out to be **제20조** (not 제16조, which is the pre-notice stage) and the local-tax objection is 지방세기본법 **제90조** (not 제121조). I re-read every article on law.go.kr and stored the exact quote and "as of" date beside each rule instead of trusting notes.
- **Period counting has exceptions inside exceptions.** 행정기본법 제6조② counts the first day for restrictions of rights — but its proviso says not when that is unfavourable to the citizen. For objections and appeals (민법 준용: first day excluded, holidays roll), and for payment deadlines (also Civil Code), the counting ends up the same; for a licence-suspension period it does not. The app only computes the former and says which rule it used.
- **Chained periods.** The second traffic payment window runs "from the day after the first period ends" — and the end of the first period may already have been rolled forward by a holiday. The engine takes the rolled end date as the start, then counts 20 days and rolls again (the sample's second window lands on Sunday 2027-01-10 → Monday 01-11).
- **Holidays are a moving target.** Labor Day and Constitution Day became public holidays in 2026 and substitute-holiday rules differ between holiday types. I embedded the official 2026–2027 list (with substitutes and the 2026 local-election day) and decided **not** to guess one-off temporary holidays — the app states the limitation instead.
- **The receipt date is often unknown.** Notices rarely say the day they were delivered. Rather than pretend the printed date is the receipt date, ReplyBy loads it into an editable field, labels it "using the date on the notice", and explains that changing it moves the deadline.
- **Extraction quality on real-world messiness.** Dates appear in several formats, amounts in digits or Korean words, notices cite "같은 법" instead of repeating the law's name, and agency names may sit at the bottom above a seal. Each extractor prefers a labelled pattern and falls back to context; every extracted value keeps its source excerpt so a wrong read is visible rather than silent.

## Accomplishments that we're proud of

- **The countdown that surprises people.** 2026-12-08 + 60 days is 2027-02-06 — the first day of Seollal — and the real deadline is 2027-02-10. The app not only computes this, it shows all four skipped days with their names.
- **Every date is explained.** Each clock carries its arithmetic trace, the article it comes from, and the article's text and date — "here is the rule, here is the count, here is the paper it came from".
- **The reply exists.** Most deadline tools stop at "you have until Friday." ReplyBy hands you the objection letter with the document number, dates, amount and article already in it.
- **Distinctions that matter.** Pre-notice vs. imposed fine (the 20% reduction belongs only to the former), an objection you did not file (still 60 days to object), a suit clock that has a 1-year cap while an appeal has a 180-day cap — the rule book keeps these apart.
- **It is honest about its limits.** 7 types plus "unknown", open-ended clocks shown without a date, a one-click type override, a "not legal advice" footer, and a law section that says the snapshot date and what is not covered.
- **Zero infrastructure.** One static page; works offline after load; 0 network requests; the pasted notice never leaves the browser tab.

## What we learned

- Korean administrative law has a lot of *counting* rules, and most of them live in the general part (행정기본법, 민법) rather than in the notice. Reading the notice is half the job; applying the general rules is the other half.
- A date widget is only trustworthy if it shows its arithmetic. Writing the trace into the interface changed design decisions: the clock card had to carry the day-1 line, the raw last day and every skipped holiday by name.
- "Unknown" is a feature. Early versions forced every document into a type; a confident wrong answer is worse than an honest fallback with a dropdown.
- The hardest text to extract is not the amount — it is the *reference*: which day, whose date, from when. Labelled patterns plus a visible excerpt handled it better than a clever regex.

## What's next for ReplyBy

- More notice types: 건축물대장·토지 관련 시정명령, 과징금, 행정대집행 계고, 건강보험·국민연금 공단 고지, university and school notices.
- A small editable field card so a mis-read value can be corrected in place (today the date and type are editable).
- English letter drafts alongside the Korean ones for foreign residents (the Korean original stays the filing version).
- Offline PWA install, and a print stylesheet for a one-page "what to do by when" summary.
- A public regression corpus of anonymised, synthetic notices per type so contributions can add a type with tests.
- A careful review by a Korean administrative lawyer of every rule and quote.

## Sources, accuracy and what I did not write

**This is general information, not legal advice.** Confirm with the issuing agency or a professional for important decisions.

- **Statute text:** National Law Information Center (law.go.kr) as in force on 2026-12-18: 질서위반행위규제법 [시행 2026. 10. 2.], 도로교통법 [시행 2026. 12. 3.], 지방세기본법 [시행 2026. 10. 2.], 국세기본법 [시행 2026. 10. 2.], 행정심판법 [시행 2023. 3. 21.], 행정소송법 [시행 2026. 5. 12.], 공공기관의 정보공개에 관한 법률 [시행 2023. 11. 17.], 행정기본법 [시행 2026. 3. 19.], 민법 제157조·제160조·제161조. Quotations are condensed with ellipses where marked.
- **Public holidays:** 관공서의 공휴일에 관한 규정 (Presidential Decree No. 36290, amended 2026-04-30; Labor Day and Constitution Day are public holidays from 2026) and the 2026·2027 official almanac — as published in the open holiday dataset at utileno.com (checked 2026-12-18). 2026–2027 only; temporary holidays (임시공휴일) are not included.
- **Sample notices:** all six are synthetic, written for this demo — names, plate numbers (`12가 3456`), organisation (`○○식당`) and phone numbers (`055-000-0000`) are invented. No real person's notice is included.
- **Code libraries:** none. Vanilla HTML, CSS and JavaScript; no framework, no CDN, no analytics, no web fonts; inline SVG icons drawn in the source.
- **AI coding assistant:** used to write and review the code, interface copy and documentation (disclosed as the rules ask — AI tools are allowed).
- **Letter templates:** drafted for this project from the relevant article's requirements (e.g. 이의신청인의 인적사항, 대상 처분, 취지, 이유); personal blanks (contact, address, signature) are left for the user to fill.
