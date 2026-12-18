"""Generate docs/architecture.svg and docs/architecture.png (system diagram)."""
import os

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.sysroot/usr/lib/x86_64-linux-gnu")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1200, 780

SANS = "'Noto Sans CJK KR', sans-serif"
MONO = "'Noto Sans Mono CJK KR', monospace"
SERIF = "'Noto Serif CJK KR', Georgia, serif"


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def box(x, y, w, h, fill="#fffdf7", stroke="#d7cbb3", rx=14, dash=None, sw=1.5):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>'


def txt(x, y, s, size=13, fill="#1b2836", weight=400, font=SANS, anchor="start", ls=0):
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" letter-spacing="{ls}">{esc(s)}</text>')


def arrow(x1, y1, x2, y2, col="#2a5273", marker="ar", sw=2):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{sw}" marker-end="url(#{marker})"/>'


parts = []
parts.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">')
parts.append('<defs>'
             '<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
             '<path d="M0 0 L10 5 L0 10 z" fill="#2a5273"/></marker>'
             '<marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
             '<path d="M0 0 L10 5 L0 10 z" fill="#c3412d"/></marker>'
             '</defs>')
parts.append(f'<rect width="{W}" height="{H}" fill="#f2ebda"/>')
parts.append(f'<rect x="14" y="14" width="{W-28}" height="{H-28}" fill="none" stroke="#d7cbb3" stroke-width="1.5" rx="6"/>')

# header
parts.append(txt(40, 48, "ReplyBy — system architecture", 27, "#10263a", 900, SERIF))
parts.append(txt(40, 70, "Everything below happens inside one browser tab: no server, no API key, no request after page load.", 13.5, "#6b7886"))
parts.append(box(848, 24, 318, 40, "#10263a", "#10263a", 999))
parts.append(txt(1007, 49, "● 100% on-device · 0 network calls", 13, "#cfe8d9", 700, SANS, "middle"))

# browser container
parts.append(box(30, 92, 1140, 560, "#fffdf7", "#c9bda3", 18, sw=2))
parts.append(txt(50, 116, "BROWSER TAB — static site on GitHub Pages (index.html + style.css + src/*.js)", 12, "#6b7886", 800, SANS, "start", 1.2))

# row A: inputs
parts.append(box(50, 130, 760, 62, "#f3f8fd", "#b8cee0", 12))
parts.append(txt(66, 155, "① Notice text  (paste, any Korean administrative notice)", 15, "#1c3f5e", 800))
parts.append(txt(66, 176, "과태료 · 범칙금 · 지방세 · 국세 · 행정처분 · 정보공개 — or pick one of six synthetic samples", 12.5, "#4a5a6e"))
parts.append(box(824, 130, 336, 62, "#f3f8fd", "#b8cee0", 12))
parts.append(txt(840, 155, "② Sample notices ×6 (synthetic)", 15, "#1c3f5e", 800))
parts.append(txt(840, 176, "src/samples.js — written for the demo", 12.5, "#4a5a6e"))

# arrows inputs -> engines
parts.append(arrow(430, 192, 430, 222))
parts.append(arrow(990, 192, 990, 222))

# row B: engines
# parser
parts.append(box(50, 224, 350, 212, "#f6f1e6", "#c9bda3", 14, sw=1.8))
parts.append(txt(68, 250, "PARSER  ·  src/parser.js", 13, "#9c6d21", 800, SANS, "start", 1))
parts.append(txt(68, 274, "normalise → classify → extract", 16, "#10263a", 800))
for i, line in enumerate([
    "• weighted keyword classifier (type + confidence)",
    "• labelled dates: 통지일 · 납부·의견·위반일시",
    "• amounts: 40,000원 / 30만원 / 금삼백만원",
    "• violation facts, vehicle, doc no., agency",
    "• cites articles; resolves 「같은 법 제N조」",
    "• keeps the source excerpt for every value",
]):
    parts.append(txt(68, 300 + i * 20, line, 12.5, "#33475b"))

# rule book
parts.append(box(420, 224, 360, 212, "#f6f1e6", "#c9bda3", 14, sw=1.8))
parts.append(txt(438, 250, "RULE BOOK  ·  src/rules.js", 13, "#9c6d21", 800, SANS, "start", 1))
parts.append(txt(438, 274, "7 types + fallback · 19 clocks · receipts", 16, "#10263a", 800))
for i, line in enumerate([
    "• each clock: title, days, statute, explanation",
    "• what happens if it passes — and the money",
    "• the paths the law leaves open",
    "• checklist + notes (e.g. 50% reduction)",
    "• exact article quotes with “as of” dates",
    "• text in 한국어 + English",
]):
    parts.append(txt(438, 300 + i * 20, line, 12.5, "#33475b"))

# clock engine
parts.append(box(800, 224, 350, 212, "#f6f1e6", "#c9bda3", 14, sw=1.8))
parts.append(txt(818, 250, "CLOCK ENGINE  ·  src/clock.js", 13, "#9c6d21", 800, SANS, "start", 1))
parts.append(txt(818, 274, "date arithmetic for statutory periods", 16, "#10263a", 800))
for i, line in enumerate([
    "• day 1 = receipt + 1  (민법 제157조)",
    "• last day = receipt + N",
    "• Sat · Sun · holiday → next working day",
    "  (민법 제161조, 행정기본법 제6조)",
    "• stated date (납부기한) rolls the same way",
    "• chained periods: traffic 2nd window",
    "• holidays: 2026–2027 map, substitutes incl.",
]):
    parts.append(txt(818, 300 + i * 20, line, 12.5, "#33475b"))

# horizontal arrows between engines
parts.append(arrow(400, 330, 418, 330))
parts.append(arrow(780, 330, 798, 330))

# row C: outputs
oy = 480
outs = [
    (50, 350, "#1b3a57", "VERDICT & CLOCKS", ["hero countdown D-54 + stamp", "all clocks with arithmetic trace", "paths · consequences · checklist", "statute receipts (quotes)"]),
    (420, 360, "#9c6d21", "LETTER BUILDER · src/letter.js", ["6 formal Korean replies", "grounds → numbered paragraphs", "facts injected from parsed fields", "copy · print/PDF · .txt"]),
    (800, 350, "#2f6a4f", "LIBRARY & EXPORT", ["localStorage list with D-day", "deadline alarms → .ics (3 days)", "bilingual UI (ko / en)", "no network calls"]),
]
for (x, w, col, title, lines) in outs:
    parts.append(box(x, oy, w, 118, "#fffdf7", col, 12, sw=1.8))
    parts.append(txt(x + 16, oy + 26, title, 12.5, col, 800, SANS, "start", 0.8))
    for i, ln in enumerate(lines):
        parts.append(txt(x + 16, oy + 48 + i * 18, "• " + ln, 12.5, "#33475b"))

# arrows engines -> outputs
parts.append(arrow(225, 436, 225, 476))
parts.append(arrow(600, 436, 600, 476))
parts.append(arrow(975, 436, 975, 476))

# bottom strip inside browser
parts.append(box(50, 612, 1100, 26, "#f2ebda", "#e0d5c0", 6, sw=1))
parts.append(txt(62, 630, "static files only:  index.html  ·  style.css  ·  src/{holidays, clock, parser, rules, letter, i18n, samples, app}.js   —   no fetch(), no cookies, no analytics, no CDN", 11.5, "#6b7886", 600, MONO))

# outside strip
parts.append(txt(40, 690, "DATA & SOURCES   (embedded as code/data at build time — not fetched at runtime)", 12.5, "#6b7886", 800, SANS, "start", 1))
parts.append(box(40, 702, 356, 50, "#fbf7ee", "#d7cbb3", 10, sw=1.3))
parts.append(txt(54, 722, "Statute text — law.go.kr (Dec 2026)", 13, "#10263a", 800))
parts.append(txt(54, 741, "질서위반행위규제법 · 도로교통법 · 지방세기본법 · 국세기본법 · 행정심판법 · 행정소송법 · 정보공개법 · 민법", 9.5, "#6b7886"))
parts.append(box(412, 702, 356, 50, "#fbf7ee", "#d7cbb3", 10, sw=1.3))
parts.append(txt(426, 722, "Public holidays 2026–2027 — src/holidays.js", 13, "#10263a", 800))
parts.append(txt(426, 741, "관공서의 공휴일에 관한 규정 + 월력요항 · substitutes · 2026-06-03 election · no 임시공휴일", 9.5, "#6b7886"))
parts.append(box(784, 702, 376, 50, "#fbf7ee", "#d7cbb3", 10, sw=1.3))
parts.append(txt(798, 722, "Delivery — GitHub Pages (static)", 13, "#10263a", 800))
parts.append(txt(798, 741, "https://hwj030917-dev.github.io/replyby/ · tests: tools/check.py (Playwright) · MIT License", 9.5, "#6b7886"))

parts.append('</svg>')
svg = "\n".join(parts)
svg_path = os.path.join(ROOT, "docs", "architecture.svg")
with open(svg_path, "w", encoding="utf-8") as f:
    f.write(svg)

from playwright.sync_api import sync_playwright  # noqa: E402

with sync_playwright() as pw:
    b = pw.chromium.launch()
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1.5)
    pg.goto("file://" + svg_path)
    pg.wait_for_timeout(400)
    out = os.path.join(ROOT, "docs", "architecture.png")
    pg.screenshot(path=out)
    b.close()

print("wrote", svg_path, os.path.getsize(svg_path) // 1024, "KB")
print("wrote", out, os.path.getsize(out) // 1024, "KB")
