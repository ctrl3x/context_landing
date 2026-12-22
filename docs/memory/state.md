# State

_Last updated: 2026-12-22_

Detailed per-item logs live in
[`archive/state-done-2026-12.md`](archive/state-done-2026-12.md) — read them only
when you need the *why* behind a change. This file stays a **digest** (ADR 0007).

## Current status

**Mobile tiles are animated (2026-12-22).** «на мобилке плитки тоже должны быть с
анимациями». The unfolded mobile cards (`buildStack`) showed a plain PNG — the
dot-matrix engine was never called. Now each stacked `<img>` carries `data-tile`
and `applyStacks` calls `ContextTiles.show(img, tile, alt)` (else `restore`) when
the ≤780px breakpoint toggles — the **same** dot-matrices as the desktop tabs,
swapped only on a real breakpoint change so a resize never restarts an intro. The
engine's SVG carries `.card__img`, so `.mcard__media .card__img` was given the
200×200 box (256×256 for «Как работает»). Verified headless CDP (cache off): 390 —
9 tiles (4 adv 200×200 + 5 how 256×256), 9/9 PNGs hidden, 0 console errors;
**1280 unchanged** (stack `display:none`, stack tiles not even built — 0 extra
SVGs). `main.js` + `styles.css` (+ `?v=mobtileanim1`). **Not committed.**

**Phone hero gradient (2026-12-22).** Figma `2579:169660` — «поправь градиент на
мобилке». That node is `b_mob`, the phone hero screen's **own** glow group
(`Desktop_1 - 1` = `2579:169659`, 414×896), not a reflow of the desktop field: two
rotated ellipses (150.9×235.9 −30° @ (170.6,202.7); 135.5×215.4 +30° @
(324.0,641.3)), layer blur 64.8, fill opacity 0.5. The build stretched the
desktop `bg-hero.svg` (1280×720, blur 119) over the phone viewport, so the top-left
read too dark and the warm spot sat off. New `assets/img/bg-hero-mob.svg` (Figma's
own export of `b_mob`, verbatim, `feGaussianBlur` 32.4, sRGB); at **≤780px** the
grey pair (`.hero`, `.section--dark`) paints it, viewport-locked so the hero↔«О нас»
seam stays invisible. Verified headless CDP (cache off) 414/390/360/768 — mob SVG
active, `overflow: 0`; **1280 unchanged** (still `bg-hero.svg`).
`styles.css` (+`?v=mob-glow1`) + new SVG + `design-notes.md`. **Not committed.**

✅ The landing is **complete and corrected against the design** (Figma «СП_»):
all sections render at desktop (1280) and mobile (414/390), brand/labels/ratings
and the wordmark match, and the page is **dependency-free** (opens via `file://`).

**Mobile structure — unfolded cards + vertical testimonials (2026-12-22).** «Поправь
мобильную верстку, адаптив есть в фигме» (Figma `Phone` = `2579:169658`). On phones
the design (1) unfolds the «Преимущества» / «Как работает» tab widgets into a **stack
of individual white cards** — all four tiles / all five steps at once — and (2) turns
«Для кого» into a **centred vertical column** of full-width quote cards (no ratings).
`main.js` `buildStack()` rebuilds each stack from the same `DATA` + tab markup and
`matchMedia('(max-width:780px)')` toggles `is-stacked` on the section; marquee clones
get `.rail__clone` and are hidden on phones. Verified headless CDP 360/390/414/768/781/
1024 (cache off): stack on ≤780, tab widget `grid` on ≥781, desktop 1280 unchanged,
`overflow: 0`, 0 console errors. `index.html` (+`?v=mobstack1`) + `styles.css` +
`main.js` + `design-notes.md`. **Not committed.**

**Footer wordmark — same scroll "combination-lock" wheels as the hero (2026-12-22).**
«сделай анимацию прокрутки букв в футтере как и в hero». The hero `[data-drum-word]`
drum was refactored into a reusable `initDrumWord(word, isFooter)` (same `.drum*`
wheels, 64px/letter, chained 480/240ms rolls) and `main.js` now drives **every**
`[data-drum-word]`; `data-drum-word` was added to `.footer__wordmark-word`. The hero
word still arms from the top of the page; the footer word (fixed behind `main` until
the very end — see “Footer reveal”) follows its own reveal, so its wheels tick over
the final screenful and land fully clicked at the bottom (`drumWant` reads live rects:
`(innerHeight − main.bottom) / footer.height`, re-checked on load / fonts / resize).
Verified headless CDP 1280/800 and 390/780 (cache off): 8 drums, all ticked at the
bottom, hero still 6@400px → 8, `overflow: 0`. `index.html` (+`?v=drumfooter1`),
`assets/js/main.js`. **Not committed.**

**Phone footer rebuilt (2026-12-22).** «Футтер мобилки неправильный» (Figma
`2579:174353`, «Desktop_1 - footer», 414×896). At ≤780px the footer reflowed the
desktop strip: links wrapped into a ragged left-aligned block and the socials
were left-aligned. The design's phone footer is its **own screen**: links become
a **centred vertical column** (five `[…]` rows 28px on a **74px** pitch, a **6px
white dot** between rows), link text **16px** (vs 12px desktop), the socials
**centre**, and the wordmark sits on the bottom edge — the footer fills the
screen (`min-height: 100svh`) with the warm bloom a full-width ellipse anchored
near the bottom. Verified headless CDP 414/390/360/768 (cache off): link block
**260×324** (design 258×324), «ПРЕИМУЩЕСТВА ПРОДУКТА» **260** (design 258),
socials centred, `overflow: 0`, footer = 100svh; **desktop 1280 unchanged**
(footer 350px, strip horizontal). `styles.css` (+`?v=m-footer1`) +
`design-notes.md`. **Not committed.**

**Hero search-field `+` circle — larger glyph + row spacing (2026-12-22).**
Figma link `2579:169652` — «плюсик внутри круга на макете гораздо больше,
расстояние до соседних элементов тоже отличается». The mock plus is a **2px-stroke,
15px vector** (`Light, market:menu`, white 70 %, ring 1px white **50 %**), not a thin
`+` text glyph, and the plus→chip gap is **46px** (was **12px**). Replaced the
`.hero__plus` 16px text `+` with the design's inline SVG and set
`.hero__field-row { gap: 46px; margin-left: -4px }` (plus sits 4px left of the text
inset) and `.chip { gap: 10px; padding: 0 20px }` (chip → **182px**, matching the
mock). Verified headless CDP 1280/1440/1024/768/390/360 (cache off): plus 26px ring
@ 0.5 white with a 15px glyph, gap **46**, chip **183.6**×26, `overflow: 0`. The phone
frame's field (`2579:174327`) uses the same 26/46/182 metrics. `index.html`
(+`?v=plus-fix1`) + `styles.css`. **Not committed.**

**«Преимущества» desc — conjunctions off the line end (2026-12-22).**
«Перенеси слово "или" на следующую строку», then «теперь перенеси И». In the «01
одно окно для проверки» description the conjunctions «или» (line 1) and «и» (line
3) dangled at the end of a line. Joined «или»→«громкое» and «и»→«подготовит» with
**non-breaking spaces** (`&nbsp;` in `index.html`, `\u00A0` in `main.js`) so the
browser wraps them onto the next line **adaptively** (a `<br>` would break at every
width). Verified headless at 1280/1440/390 (`…статистику`/`или громкое…`,
`…источники`/`и подготовит…`); at 1152/360 the conjunction sits mid-line (no
dangling). `index.html` (+`?v=nbspi1` on `main.js`) + `main.js`. **Not committed.**

**«Как работает» — пройденные шаги сохраняют галочку (2026-12-22).** «сделай
чтобы галочки предыдущего подраздела не убирались при переходе к следующему».
The step list is a progress indicator, but CSS hid number **and** check on every
non-active row, so a passed step went blank as soon as you moved on. JS already
set `is-done` on rows `i <= index`; CSS now keeps the **check** visible for
`.tab--step.is-done` while still hiding the **number** (only the active row shows
`NN/05`, per the design). Passed steps now show a check aligned in the number
column; future steps stay empty. Verified headless 1280 (isolated render):
«ввод»/«поиск» keep their checks with «данные» active, «скоринг»/«вывод» empty.
`styles.css` (+ `?v=howcheck1`). **Not committed.**

**Contact-card glow matched (2026-12-22).** «на странице этот градиент светлее
чем на макете» (Figma `2641:7943` = `Ellipse 272`, the lower-left glow). The
rebuild had used a plain `rotate(-15°)`, but Figma's `Ellipse 272` carries a
**mirror** transform (`rotate +15°`, det −1) — a plain rotation flipped the glow
vertically and moved the white stop, so the card read too light; the filters also
lacked `color-interpolation-filters="sRGB"`. `bg-contact.svg` rebuilt **from
Figma's own SVG export** (`Ellipse 271` 274×266 horizontal gradient; `Ellipse 272`
matrix verbatim; coordinates relative to the 350×380 panel). Verified headless
against an isolated Figma render of the glows: mean |Δ| **1.0** (was 4.7).
`bg-contact.svg` + `styles.css` (+ `?v=glow2`) + `design-notes.md`. **Not committed.**

**Contact-card dots → 50 % (2026-12-22).** «сделай этим точкам прозрачность 50 %»
(referring to the orange contact-form dot grid, Figma `2664:7`). Deliberate
override of the designer's legend, which has **white 60 %** on the orange card:
`--dots-on-orange` is now `rgba(255,255,255,0.50)` (Ø1px, 9px pitch unchanged).
`styles.css` (+ `?v=dots-orange50`) + `design-notes.md`. **Not committed.**

**«Отправить» button per design (2026-12-22).** «Сделай кнопку отправить как в
макете» (Figma `2641:9593`, frame «ЦА»). It used to be a slim pill with a *drawn*
dark arrow (28px disc, 14px label). The design is a **white hairline pill
300×38** (radius 200) with a **30px white disc** inset 4px from the left cap and
a **cut-out** arrow (the orange card shows through, exactly like the hero CTA
`2579:169643`), an **18px IBM Plex Mono** label, a **79px** disc→label gap and a
**89px** right inset. The arrow is the mockup's SVG path verbatim (its disc is
already 30px), translated by −4,−4. New modifier `.btn--send` replaces
`.btn--outline`; below 1024px the disc leaves the flow and the label centres
(otherwise the clamped gap pushed the text left). Verified headless CDP 1280/390
(cache off): 300×38, radius 200, `#fff` border, disc inset **4**, gap **79**,
right inset **89**, 18px label, centre offset **+11.6** (design ≈ +12); 390 —
label centred, `overflow 0`, 0 console errors. `index.html` (+ `?v=send-btn1`) +
`styles.css` + `design-notes.md`. **Not committed.**

**Contact-card glow restored (2026-12-22).** «на странице нет этого градиента с
макета» (Figma `2641:7942`, `Ellipse 271`). The orange card in «Вопросы» was a
flat `#fc6030` + dots; the mockup also has **two soft glows** on it — `Ellipse
271`/`272` (`2641:7942`/`2641:7943`, siblings of the dot group `p_m` in the
`contact` frame `2641:7939`, so **above** the dots): 266×274, rotated 90° / −15°,
linear gradient `#7d818a` 60 % → `#ffffff` 50 % @ 41.8 % → `#fc6030` 10 %
(fill opacity 60 %), layer blur 64.8px. Rebuilt exactly as
`assets/img/bg-contact.svg` (viewBox 350×380 = the orange panel; centres
(332,75) and (80.93,356.75); `feGaussianBlur` 32.4) and painted as the top
`background` layer of `.contact__card`, above `--dots-on-orange`. Verified
headless CDP 1280/390 (cache off): the card now shows the lighter upper-right
and lower-left wash of the mockup; `index.html` + `styles.css` + new SVG +
`design-notes.md`. **Not committed.**

**Label/footer plates over the dot grid (2026-12-21).** The «О нас» section label
and the footer link strip were see-through, so the decorative dot grid showed
through them. Both now carry the design's **opaque `#7d818a` plate** (footer links
per node `2579:87391`; the about label on the grey base, where it masks the dots
invisibly). `.about__label` also needs `align-self: flex-start` (a `inline-flex`
child of the column flex was stretching full-width). `styles.css` +
`?v=plates1`. **Not committed.**

**FAQ card padding 40/40 (2026-12-21).** «Немного увеличила отступы от первого и
последнего вопроса до края блока на макете» (node `Q` = `2579:87456`). The card
now pads **40 / 20 / 40 / 20** (was 20 / 20 / 21 / 20): top/bottom match the 40px
row rhythm, so the first and last questions each sit **40px** from the card edge.
Since the outermost rows trim their own half of that rhythm, setting
`.faq__list { padding: var(--faq-row-pad) 20px }` (40px @1280) is enough. Verified
headless 1280: `cardPadding 40px 20px`, first-question top gap **40**, last-question
bottom gap **40**, rows 105px, `overflow: 0`. `styles.css` + `?v=faq-pad2`.
**Not committed.**

**«Как работает» step list + description alignment (2026-12-21).** In the
mockup the five-row step list and the description share one top edge, centred
against the 256px illustration (both top = 75 of the 300px card); in the build
they were pinned to the card's inner top (28). `main.js` measures the free space
`(mediaH − listH)/2` into `--how-indent` and the stylesheet applies it as
`margin-top` to `.card__list--steps` and `.card__text` (≥1025px only), so the two
line up. Verified headless 1280: list/text top **74** (design 75), media 28
(design 22), 0 console errors; 390px unchanged. `styles.css` + `main.js` +
`?v=how-align1`. **Not committed.**

Shipped on `main`, newest last:

| Area | Commit |
|---|---|
| static landing (base version) | `2e581e6` |
| design correction pass (rails, section heights, footer) | `8cf4e0d` |
| smooth anchor landing (ADR 0005) | `8564fa9` |
| card text aligned to the design | `a02e2d0` |
| no layout jump on `03/ → 04/` | `34ffc86` |
| footer rebuilt from the design | `465f730` |
| testimonial rails ×3, pause on the hovered line only | `ae8201c` |
| hero slogan typed with a caret | `fa1b360` |
| hero CTA per design (white disc, cut-out arrow) | `d93ba29` |
| hero CTA swipe «сдвинь, чтобы начать» | `c1bc000` |
| background dot grid restored (CSS, reconstructed) | `edf8ed9` |
| **all 9 tiles animated** (dot-matrix engine, ADR 0006) | `e0f1b55`, `6c3a8ac` |
| mobile navigation (burger + panel) | `0200984` |
| memory registry roll-up | `0589074` |

**FAQ rounded bottom corners (2026-12-20):** the white «Вопросы» card now ends
with **rounded bottom corners** (`Rectangle 1700` = `2579:68358`; 40px @1280,
`clamp(24px, 3.125vw, 40px)`) so the **grey page base/footer shows through them**
— `border-radius` on `.faq.section--light` + a `--grey` backdrop on `main`.
Verified by a headless render: the grey intrudes as a 40px-radius triangle at
each bottom corner, flushing into the grey footer. CSS-only. **Not committed.**

**Mobile hero (2026-12-20):** at ≤780px the hero now follows the phone frame
(`m-0`): the field→CTA gap is tighter than the desktop `9vh` and the
`[КОНТЕКСТ]` wordmark is **pinned to the bottom edge** of the screen (it used to
float ~50px high with an empty strip under it — all the free space sat above the
field). CSS-only, in `assets/css/styles.css`. **Not committed.**

**Scrolling backgrounds (2026-12-20; re-done 2026-12-21).** The user reported the
page background didn't match the mockup: «немного другие градиенты, а на белых
экранах вообще нет градиента», and later, pointing at the `TV - how work service 1`
«пятна» node, «градиенты на фоне всё ещё не те». The first pass hand-fitted layered
`radial-gradient`s on an 8×8 grid (mean |Δ| 4–6) — still visibly off. The background
is now reproduced **exactly**: each screen's Figma glow group is exported to
`assets/img/bg-<screen>.svg` (`bg-hero`, `bg-about`, `bg-adv`, `bg-how`, `bg-faq`)
with the real ellipse size, rotation matrix and gradient stops, and the layer blur
as `feGaussianBlur` (`stdDeviation` ≈ radius/2 → **30**; hero **55**). Sections paint
`var(--dots-on-*)`, then the SVG (`center / 100% 100% no-repeat`), then the base fill.
Verified against isolated Figma renders — mean |Δ| (of 255): **hero 0.7 · about 0.6 ·
adv 0.9 · how 1.5 · faq 0.8**. CSS + 5 small SVG files (~1.5 KB each); no HTML/JS
change. **Not committed.**

**Dot grid — colour by backdrop (2026-12-21).** «Много одинаковых точек… они
должны отличаться в зависимости от цвета фона», per the designer's legend
`Section 1` (`2664:3`): dots are **white 70 %** on the grey and orange bases and
**`#7d818a` 60 %** on the white ones. Took the exact geometry from the hidden
layer `p` (`2579:158171`) too — a **9px** lattice of **Ø1px** dots (was 14px /
larger). Only the two tokens `--dots-on-dark` / `--dots-on-light` changed (they
are already split per section), so both schemes shift at once. `styles.css` +
`design-notes.md`. **Not committed.**

**«О нас» brand alignment (2026-12-21).** «Слово КОНТЕКСТ и скобочки надо
немного выровнять, уточни по макету». Measured the heading against `TV - о нас`
(`2641:850`) at 1:1 and fixed three deviations, scoped to `.about__title` only
(`styles.css`): (1) brackets are Roboto Mono **Medium (500)** in the design (4px
stroke, as heavy as the word; ours were 400) → `.brand::before/after` 500;
(2) the opening `[` is **hung** `0.125em` left (`text-indent`, first line only)
so the brand lines up with the wrapped second line, and the erroneous
`letter-spacing: -0.01em` was dropped (the design node has **0** — that was what
made the word ~3.5px narrower than the mockup); (3) `]` now keeps a `0.14em`
gap before the em dash (`.about__title-tail`). Verified by render at 1280/390:
`[` 651 ↔ `п` 652, `]` 831, `—` 842 — matches the mockup; line-wrap and mobile
unchanged. HTML/JS untouched. **Not committed.**

**Footer reveal (2026-12-21).** «Сделай чтобы футер будто выкатывался из-под
страницы, когда вниз долистываешь». The footer is now pinned **behind** the page
(`position: fixed; bottom: 0`, `z-index: 0`) and the last screen scrolls up off
it, so it rolls out from under the content as you reach the bottom. `main` is
lifted above it (relative + `z-index: 1`) and, being opaque, hides the footer
until the content has passed. The document reserves exactly the footer's height
as `body { padding-bottom: var(--footer-h) }`, measured in `main.js` from
`footer.offsetHeight` and kept in step via resize / load / `document.fonts.ready`
/ `ResizeObserver`. Progressive: the trigger class `html.footer-reveal` is added
by JS only, so with no script the footer stays in normal flow. Keyboard focus
landing on a still-tucked footer link scrolls it out (`focusin`). Verified
headless — at max scroll the footer is flush with `main`'s bottom (desktop
1280×800: footer 350px, `mainBottom = footerTop = 450`; mobile 390×844: 279px,
both 565). CSS + `main.js`. **Not committed.**

**Grey dots + hard scroll stop (2026-12-21).** «Добавь на серый фон вокруг
закругления точки тоже» + «долистав до конца нельзя было страницу ещё дальше
свайпать… остановка жёсткая». (1) The grey backdrop `main` (which the FAQ card's
rounded bottom corners expose) now carries the same dot grid as the footer:
`main { background: var(--dots-on-dark), var(--grey); background-position: 0 100%, 0 0 }`
— the lattice is anchored to `100%` (the bottom) so its rows continue seamlessly
into the footer's grid across the seam. (2) `overscroll-behavior-y: none` on `html`
removes the elastic overscroll (macOS rubber-band included), so the page can no
longer be pulled away from the fixed footer at either end — a hard stop. Verified
headless: the corner now shows white dots on grey, columns/rows continuous with
the footer; no dots leak anywhere the old flat grey wasn't already hidden. CSS
only. **Not committed.**

**Hero bottom hairline (2026-12-21).** «Добавь линию» — Figma `2668:12`
(`Line 52`). The hero frame (`TV - ГЭ`, 1280×720) carries **two** full-width
`#9d9fa6` hairlines: `Line 51` at y=500 (above the wordmark — already present)
and `Line 52` at y=716 — a second hairline **48px under the wordmark, 4px above
the hero's bottom edge**. Added the lower one: `.hero__bottom` now has
`border-bottom: 1px solid var(--line-hero)` + `padding-bottom: 48px`, and
`.hero { padding-bottom: 4px }`; the existing top divider switched from
`rgba(255,255,255,.32)` to the design colour `var(--line-hero)` (**`#9d9fa6`**,
new token) so both lines match. Verified headless 1280×720: the bottom border
lands at **y=716** (design 716) and the wordmark bottom at 667 (design 668);
mobile 390×844 puts the line 4px above the edge, no overflow. `styles.css` only.
**Not committed.**

**FAQ rows taller + thinner `+/−` (2026-12-21).** «Блок каждого вопроса на
макете шире по вертикали, а толщина линий в + и − меньше» (Figma `Q` =
`2579:87456`). Measured the mock: the card pads **40 / 20 / 40 / 20** (top/bottom
bumped 20/21 → 40 on 2026-12-21) and every row sits **40px** from a divider, so a
closed row is **105px** (ours was ~73). Set
`.faq-item__q` padding-block `clamp(24px, 3.125vw, 40px)` (**40px @1280**), let
the outermost rows trim their half (`:first-child` top / `:last-child` bottom) so
the design's card padding stays 40/40, and gave the open item only the design's
**25px** question→answer gap. The `+/−` icon is now **25px** (was 28) with
**1px** bars (was 1.6px) forming a **9px** plus; the answer line-height is the
design's **1.254** (was 1.45). Verified headless 1280/414: closed rows **105px**
(mock 105), dividers on the 40px rhythm, icon 25px / 1px, `overflow: 0`, 0
console errors. `styles.css` (+ `?v=faq-row1`). **Not committed.**

**Seamless same-colour runs (2026-12-21).** «Склей фон одного цвета (между
блоками 1-2 и 5-6) в один фон, а то там граница прям видна». Each screen painted
its own glow field, so two same-colour neighbours met in a step at the seam.
Fixed by giving each **pair** one **screen-locked** background
(`background-attachment: fixed`): hero + «О нас» both draw `bg-hero.svg` on the
grey base, «Как работает» + «Вопросы» both draw `bg-how.svg` on white — matches
`main`'s grey/white. `bg-about.svg` and `bg-faq.svg` are no longer painted (files
kept). The pinned `.how.is-scrolly .scrolly__panel` and the drifting `::before`/
`::after` lava layers are viewport-locked too, so glows **and** the dot-lattice
phase line up across both seams; the footer's `100 %`-anchored grid still runs
into FAQ's rounded corners. Verified headless 1280/390: no step at either seam,
`overflow: 0`, 12 lava animations running, 0 console errors. `styles.css` only
(+ the `?v=` cache-buster). **Not committed.**

**Background dynamics — «фон статичный» fix (2026-12-22).** The lava drift from
2026-12-21 was too low-contrast (a single faint white lobe on flat grey), so it
read as static. Reworked each animated layer to carry a **light** *and* a **dark**
lobe plus the **warm** orange accent, and raised the travel/scale/rotation
amplitude; added a slow `lava-pulse` opacity breathe. New tokens
`--lava-light/dark/warm` (grey screens white 46 % / dark 30 % / orange 38 %;
white screens grey 36/26 % + orange 26 %; black screen faint 16/42/18 %). Loops
tightened to **18s / 27s** (+11s/13s pulse). Coverage extended so `.adv`/`.how`
also animate when not pinned (`:not(.is-scrolly)`), on top of `.scrolly__panel`
for the pinned case, plus hero/`.section--dark`/`.faq`/`.who`. `prefers-reduced-motion`
keeps the layers but at **70s/95s** (the old 140s/190s still looked frozen).
Verified headless 1280 / 390 / 1000 (live, not paused): two hero frames 8s apart
differ visibly, panel + section layers `running`, `overflow: 0`, 0 console errors.
`styles.css` + `?v=bg-lava2` in `index.html`. **Not committed.**

**Animated background — slow lava-lamp drift (2026-12-21).** «Добавь анимацию
фона — плавное переливание… очень медленное и медитативное». On top of each
screen's exact static Figma glow, two soft layers of the **same palette** now
drift slowly and out of phase (`transform` only; **22s / 32s** ease-in-out loops,
footer bloom **24s**) — the backdrop breathes/переливается like a lava lamp.
Layers are
`::before`/`::after` at `z-index:-1` (surface gets `isolation:isolate;
overflow:hidden`) so they sit **above the dots + SVG but below the content**;
blob shapes are radial gradients (already soft, no blur filter). Applied to the
hero, «О нас», the «Преимущества»/«Как работает» panels, «Вопросы» and (faintly)
the black testimonials screen; the footer bloom drifts too. Tokens `--lava-1/2/warm`
per palette (white 38 % on grey, `#7d818a` 30 % on white, orange accents).
`prefers-reduced-motion: reduce` keeps the layers but slows them (140s/190s) —
removing them entirely read as «ничего не изменилось» for OS reduced-motion users;
the `<link>` also carries a `?v=` cache-buster (now `?v=lava7`) to defeat a stale
cached stylesheet. Verified
headless 1280/390: layers + keyframes present and **running** live, no console
errors, no horizontal overflow, blobs visibly travel between frames. `styles.css`
(+ the `index.html` link) only. **Not committed.**

**Design-update pass (2026-12-20).** The «СП_» mockup was refined in **two
places** — found by a pixel diff of the current `Desktop`/`Phone` frames against
yesterday's cached renders (no full re-read of Figma). Page updated: (1) **«О нас»**
heading is now **two blocks** — `[контекст]` and `— быстрый способ проверить
научный аргумент` (with a gap after the bracket — corrected 2026-12-21); (2) **contact card** in
«Вопросы» — block background black → **orange `#fc6030` + dot grid**, title
«Связаться с **сервисом** [контекст]», the «Имя» field removed, **two consent
checkboxes** added («Обработка персональных данных» — required, «Политика
конфиденциальности»). To keep the title on **two lines** the `.faq__grid` aside
went 354 → **368px** and `.contact__title` caps at **26px**. HTML+CSS only; no JS
change. **Not committed.**

**Legal pages (2026-12-20).** Added two simple legal-style pages —
`privacy.html` (Политика конфиденциальности) and `terms.html`
(Пользовательское соглашение) — sharing a small `assets/css/legal.css` (brand
tokens + a readable column, top bar with «← Назад к форме»). Both consent texts
in the contact form are now **links** («Обработка персональных данных» →
`terms.html`, «Политика конфиденциальности` → `privacy.html`); labels unchanged
(per the mockup). The checkbox row was split into `label.consent__toggle` + link
so clicking a link doesn't toggle the checkbox. Texts are **templates** with
`[наименование]`/ИНН/адрес placeholders. HTML+CSS only. **Not committed.**

**Scrollytelling** (ADR 0003): «Преимущества» / «Как работает» advance their step
with the scroll while pinned; progressive — off without JS, under
`prefers-reduced-motion`, below 900px, or when the pinned panel doesn't fit.

**README (2026-12-20):** `README.md` rewritten as a human-facing overview +
the human↔AI workflow (project, OpenCode sessions/model `deepseek/deepseek-v4.1-flash`,
`figma-bridge` MCP, `AGENTS.md` contract, memory/ADR instead of `LOG.md`,
parallel-session rules, task cycle, QA, cost discipline). **Not committed.**

**Process (2026-12-20):** the project was re-scoped for **cost** — worktrees and
the session ritual are now conditional on real parallelism, the memory files were
split into digests + `archive/`, and AGENTS.md carries a **Cost discipline**
section (ADR 0007). Counted spend to date: **773.84 ₽** over 16 sessions;
cache-read was 54 % of it.

## Next (suggested)

1. **Tiles closed** — all 9 animated. Leftovers: unify `demo/*` onto the
   production engine, confirm adv-3 resting value (650) and step-5 idle (`B4`).
2. Tune the scrollytelling feel on real hardware (`--scrolly-step` default
   `80svh`, enable thresholds); consider a visible `01/04` progress hint.
3. Confirm the open questions (FAQ Q2–Q5, testimonial grid on mobile,
   low-contrast label/nav text, form target).
4. Optional: self-host webfonts; per-section padding fine-tuning.
5. Commit — on user instruction only.

## Notes / constraints

- **Do not commit** until the user explicitly says so.
- **Every session names the preview port** when it finishes a task — for agents
  *and* the integrator. Read the port from `sessions.md`, not memory. See AGENTS.md
  → «Port reminder (mandatory)».
- **Cost discipline (ADR 0007):** one task = one session; stop and split after two
  compactions; never pull heavy artifacts into context (`*.svg` dumps, PNGs, whole
  Figma JSON). No build step; opens as a static file.
- **Figma limits:** the decorative dots are hidden in the file and the page
  **reconstructs** the grid in CSS. `get_document` and `get_node({nodeId: <page>})`
  **kill the bridge** (>16 MiB); `Desktop` frame is ~11.6 MB. Keep to individual
  `TV - …` frames and `save_screenshots` (targeted `get_node` only).
- The **footer is `TV - footer` = `2579:81803`**, nested inside
  **`TV - вопросы` (`2579:68357`)** — *not* a child of the desktop frame
  `2579:4658`. Socials/bloom: `2579:87389` / `2579:87387` / `2579:87384` and
  `2579:81804`.
- `.figma-cache/` holds design/build screenshots during development; git-ignored.
