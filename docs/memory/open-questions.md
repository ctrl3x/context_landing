# Open questions

Unresolved items or assumptions to confirm with the user. Close entries as they
are answered; move lasting answers into `design-notes.md` or an ADR.

| # | Question | Status | Answer |
|---|----------|--------|--------|
| 1 | Design read of the landing sections | ✅ resolved | All `TV - …` frames on the `Desktop` frame read; copy, colors and illustrations extracted into `design-notes.md`. |
| 2 | Are Figma illustrations exported into `assets/img/`? | ✅ resolved | Yes — 9 PNGs (2×): `adv-1…4.png`, `step-1…5.png`. |
| 3 | Fonts | ✅ resolved | Design uses IBM Plex Mono + Roboto Mono + Arsenal; loaded from Google Fonts. *Self-hosting still optional.* |
| 4 | FAQ answers for Q2–Q5 | 🟡 assumption | Only Q1's answer exists in the design; answers for «Как формируется оценка?», «Какие результаты…», «Можно ли посмотреть источники…», «Можно ли полностью доверять…» were **authored** to match the product. Confirm wording. |
| 5 | Mobile advantage/steps behaviour | 🟡 assumption | The `Phone` frame stacks **all** advantage/step items; this build keeps a single-active **tab** at every width. Confirm whether mobile should show all items. |
| 6 | Interactive states (hover, focus, tab switching, form submit) | ⚪ open | Not defined in the design — sensible defaults implemented; confirm desired behaviour. |
| 7 | Hero tagline case | 🟡 assumption | Text node is ALL-CAPS but the rendered design shows sentence case; used sentence case «Проверяйте утверждения. Изучайте источники.». |
| 8 | Form destination (email / CRM / backend) | ⚪ open | Form is a client-side demo (no network). Where should submissions go? |
| 9 | Hosting target (GitHub Pages / Netlify / other) | ⚪ open | — |
| 10 | Offline fonts | ⚪ open | Self-host the webfonts instead of Google Fonts CDN? |
| 11 | Testimonial grid width | ✅ resolved | Cards are **452px** and bleed off the right edge. Implemented as a two-track **marquee** (row 1 offset +60px, row 2 +0) that slides left, matching the design's staggered rows and the request that the reviews «ездят». |
| 12 | Low-contrast label / nav text | 🟡 assumption | The design renders white text on a light-grey block (`#7d818a` ≈52 %) for section labels and on the light nav pill — roughly 2:1 contrast (fails WCAG AA). Kept faithful to the design; say the word and it can be darkened. |
| 13 | Hero divider line | ✅ resolved | The thin rule above the wordmark (`#9d9fa6`) is part of the design and is implemented. |
| 14 | Scrollytelling feel & thresholds | 🟡 assumption | «Преимущества»/«Как работает» advance with the scroll (ADR 0003). Step length (80svh) and the enable rule (≥ 900px wide, both pinned panels fit the viewport height, no reduced-motion) are our defaults — confirm on real hardware. |
| 15 | Animations for the dot-matrix illustration tiles | 🟡 in review | A standalone **playground** is built at `demo/animations.html` (opens as a static file; main code untouched). It reconstructs the scoring tile **`adv-3`** as an SVG dot-matrix straight from Figma (`2579:145821`, 416 dots) with per-phase variants — intro **A1–A4**, idle **B1–B5**, outro **C1–C4** — plus a tab-switch simulator (sequential / overlap). Approve per code, e.g. «A2 / B5 / C3». Intro **A1** is liked; idle default is **B5 «шкала 0 ⇄ 600»** (per user: value runs 0 → 600 → 0, arc fills **proportionally**, 600 = the whole arc = π; 300 = half). Range was narrowed from 1000 and the tempo slowed (~12 s round trip) so the digits don't race/skip. The scale runs **from the arc's bottom (lower-left) corner** — dot order fixed by fitting the arc circle (index 0 = the bottom-left end), so 0 is at the corner and the fill climbs the left leg → top → right end. **Rule (per user): brightness only** — no animation moves geometry, so dots stay fixed in *every* variant (the scoring scale included); per-dot scale and whole-tile scale/translate were all removed and replaced with opacity (B3's sheen is now a travelling brightness band, not a moving rect). Intro **A1** now uses **B5's mechanic**: counter 0→200 and the arc fills **proportionally** to the value with the same soft front (200 = the whole arc). The **outro (C) and the switch simulator are currently hidden** («припрятано») — the C row/legend, «Аутро»/«Следующий элемент» buttons and the seam selector are `hidden`; the code is kept. Assumption: digits «200» and the counter use a generated 5×7 dot-font (the design's «200» is a text layer, not dots). Roll-out to the other tiles (`adv-1…4`, `step-1…5`) and to `main.js` happens only after approval. |

Legend: 🔴 blocked · 🟡 assumption · ⚪ open · ✅ resolved
