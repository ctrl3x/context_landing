# Design notes (from Figma «СП_»)

Source: https://www.figma.com/design/y2IF2MxYCIyuSLp0dO9M6V/ — file **«СП_»**.
The landing is the concatenation of the `TV - …` screens on the **`Desktop`**
frame (`2579:4658`, 6480×4795); the mobile layout is the `Phone` frame
(`2579:169658`, 414×11386).

> Read warnings: `get_node` on the whole `Desktop` frame overflows the bridge
> (>16 MiB). Always read **individual `TV - …` frames** or export screenshots.

## Type system

| Role | Family | Weight | Sizes used in the design |
|------|--------|--------|--------------------------|
| Headings, labels, nav, quotes, tabs | **IBM Plex Mono** | 400/500/600 | 12 → 167 (hero) |
| Brackets `[ ]`, numbers `01/` | **Roboto Mono** | 400 | matches surrounding |
| Body / lead / answers | **Arsenal** | 400 | 16 → 20 |

Type scale (design px): hero wordmark **167** (brackets 147), `h2` **40** (who /
how / faq), advantages heading **32**, about title **32**, contact title **30**,
lead **18–20**, card description **18**, quote text **16**, nav link **14**,
chip **14**, section label **12** (brackets 20).

## Color tokens

| Variable | Value | Used for |
|----------|-------|----------|
| `--orange` | `#fc6030` | accent brackets, active tab numbers, links, blobs |
| `--grey` | `#7d818a` | dark section base, muted lead text, filled labels |
| `--grey-2` | `#6e6e6e` | "отзыв" sub-label |
| `--dark` | `#303030` | testimonial card background (70 % opacity over black → `#212121`) |
| `--black` | `#000000` | testimonials section background, contact block, footer base |
| `--white` | `#ffffff` | text on dark, cards on light |
| `--line` | `#d9d9d9` | FAQ dividers |
| `--line-hero` | `#9d9fa6` | Hero full-width hairlines (above **and** below the wordmark) |

Section bases are **flat** fills (hero/about/footer `#7d818a`, advantages/how/faq
`#ffffff`, testimonials `#000000`). **Every** screen except «Для кого» also carries
two or three **very soft glows** — the design's large blurred `Ellipse` +
`GRADIENT_LINEAR` layers (grey → white → orange, layer blur **64.8px**; the hero's
are blur **119px**). They are subtle: on grey a ±30 RGB lightening, on white a
**mild grey wash** (down to ~`#e2e2e2`) with a faint warm cast — never a saturated
orange field. Positions were pinned by exporting each frame with its content layers
temporarily hidden in Figma (`set_node_visibility`) and matching the renders
against the build:

| Screen | Glows |
|--------|-------|
| Hero | white wash upper-left/right (peak ~24 % / 78 % × 30 %), orange bloom lower-left/right (~68 %); centre flat grey |
| О нас | strong white glow left-centre (~14 % 50 %); faint warm edge at the right + a whisper bottom-left |
| Преимущества | grey wash over the **top band** (two lobes ~24 % / 74 % at the top edge) and the **bottom centre** (~40 % 100 %), faint grey lower-right; middle stays white |
| Для кого | flat black, no glows |
| Как работает | broad grey wash over the centre, warmer/stronger toward the **top-right** and **bottom-right**, orange bloom bottom-left |
| Вопросы | faint grey glow upper-left + a whisper of warmth at the bottom-left (mostly flat white) |
| Footer | white glow rising from the lower-centre + a warm band across the very bottom |

Reproduced **verbatim** as one SVG per screen in `assets/img/bg-*.svg`
(`bg-hero`, `bg-about`, `bg-adv`, `bg-how`, `bg-faq`): each screen's `пятна` /
`b` ellipse group is exported with its **exact size, rotation matrix and
`GRADIENT_LINEAR` stops**, and the Figma **layer blur** (64.8px; hero **119.1px**)
becomes a `feGaussianBlur` (`stdDeviation` ≈ radius / 2 → **30**, hero **55**).
Since 2026-12-21 `bg-about.svg` / `bg-faq.svg` are no longer painted — their
screens ride the shared `bg-hero.svg` / `bg-how.svg` field (see *Seamless
same-colour runs*) — but the files are kept.
The section then just does
`background: var(--dots-on-*), url("../img/bg-<screen>.svg") center / 100% 100% no-repeat, <base>`.
Verified against the isolated Figma renders — mean |Δ| (of 255): **hero 0.7 ·
about 0.6 · adv 0.9 · how 1.5 · faq 0.8** (previously 5–6, with hand-fitted
`radial-gradient`s). This replaced the earlier radial-gradient approximation.

The **phone hero** does **not** reflow the desktop field: the phone frame's hero
screen (`Desktop_1 - 1` = `2579:169659`, **414×896**) carries its own glow group
`b_mob` (`2579:169660`), a fresh composition of the same two ellipse layers
(`Ellipse 269` 150.9×235.9 rotated **−30°** at (170.6, 202.7); `Ellipse 268`
135.5×215.4 rotated **+30°** at (324.0, 641.3); both layer blur **64.8px**, fill
opacity 0.5, same `#7d818a → #ffffff → #fc6030` stops). Stretching the desktop
`bg-hero.svg` onto a phone therefore reads wrong (too dark top-left, warm spot
misplaced), so at **≤780px** the grey pair paints `assets/img/bg-hero-mob.svg`
(Figma's own SVG export of `b_mob`, verbatim, `feGaussianBlur` 32.4,
`color-interpolation-filters="sRGB"`) — still viewport-locked so hero↔«О нас»
stay seamless. Desktop keeps `bg-hero.svg` (verified headless 1280/768/414/390/360:
the mob field only applies ≤780, `overflow: 0`).

The **orange contact card** in «Вопросы» carries its own pair of glows —
`Ellipse 271` (`2641:7942`) and `Ellipse 272` (`2641:7943`), siblings of the dot
group `p_m` inside the `contact` frame (`2641:7939`), i.e. **above** the dots.
Both are 266×274, filled with the same linear gradient (`#7d818a` 60 % →
`#ffffff` 50 % @ 41.83 % → `#fc6030` 10 %, fill opacity 60 %) and layer blur
**64.8px**. Their orientation is **not** a plain rotation: `Ellipse 271` is a
274×266 ellipse (rx 137 / ry 133, no rotation) and `Ellipse 272` carries the
export's transform matrix `(rotate +15° with mirror)` — a plain **−15° rotation
flips it vertically**, which made the card read too light. Rebuilt from Figma's
own SVG export in `assets/img/bg-contact.svg` (viewBox **350×380** = the orange
panel `Rectangle 1697` = `2641:7941`; the glow centres land at `(332, 75)` and
`(80.93, 356.75)` in that space; blur → `feGaussianBlur` `stdDeviation 32.4`,
`color-interpolation-filters="sRGB"`, as in the export). `.contact__card` paints
it as the top layer,
`background: url(bg-contact.svg) center / 100% 100% no-repeat,
var(--dots-on-orange), var(--orange)` — that is **glows above the dot grid**, as
in Figma. This was the missing gradient the mockup showed on the card.

The «Вопросы» screen's white base is a **card with rounded bottom corners**
(`Rectangle 1700` = `2579:68358`: `bottomLeft`/`bottomRight` **40px @1280**, top
square), sitting on the grey screen base — so the **footer's grey shows through
the two bottom corners**. Implemented as `border-radius: 0 0 <r> <r>` on
`.faq.section--light` (`clamp(24px, 3.125vw, 40px)`), over a `--grey` backdrop
supplied by the `main` element.

On the two scrollytelling screens (`Преимущества`, `Как работает`) these glows
are applied to the pinned panel (`.scrolly__panel`, token `--section-bg`), so they
stay fixed to the visible frame while the section scrolls as a tall runway
(ADR 0003). The section itself falls back to flat white in that mode.

Every tinted screen also carries the design's **decorative dot grid** — a lattice
of Ø**1px** dots at a **9px** pitch (both axes; read from the hidden layer
`p` = `2579:158171`, `Ellipse 1×1` at x=683/692/701… and y=4/13/22…). The dot
colour **depends on the backdrop**, per the designer's legend
(`Section 1` = **`2664:3`**):

| Backdrop | Screens | Dot fill |
|----------|---------|----------|
| grey `#7d818a` | Hero, О нас, Footer | **white, 70 %** |
| white `#ffffff` | Преимущества, Как работает, Вопросы | **`#7d818a`, 60 %** |
| orange `#fc6030` (contact card) | «Вопросы» aside | **white, 60 %** in Figma (`2664:7`); built as **white, 50 %** (client override) |

So the same lattice reads differently on each base — it is **not** one identical
dot everywhere. It is rebuilt as a single tiled `radial-gradient` (tokens
`--dots-on-dark` / `--dots-on-orange` / `--dots-on-light`, applied as a leading `background` layer),
**not** as thousands of dot nodes — the real Figma layer is still hidden and
reading it back overflows the bridge's 16 MiB limit (see `state.md`). The
pure-black «Для кого» screen stays flat (the legend lists no black case).

### Recurring visual rules

- **Brand word.** `[КОНТЕКСТ]` is always uppercase; the `[` `]` are **orange
  Roboto Mono Medium (500)** — the same weight as the word (the design node
  `2641:841` is fw500, and its `[` stroke is 4px, equal to the word's), while
  the letters take the colour of the surrounding text (white on dark, black on
  light, grey in the body lead). Never make the whole word orange.
  - **О нас title** (`2641:848`). Two lines, `[КОНТЕКСТ]` + tail, no tracking
    (`letter-spacing: 0`, *not* the earlier `-0.01em`) and the opening `[`
    **hangs** `0.125em` left so the brand's left edge lines up with the wrapped
    second line — the design places the brand node 4px left of the tail node for
    exactly this. The `]` keeps a gap (~`0.14em`) before the em dash.
- **Section label.** White Roboto-Mono brackets (fs20) around small IBM Plex Mono
  text (fs12). On light sections it sits on a light-grey block — measured exactly
  `#7d818a` at **60 %** over white (render `(177,179,185)`; `.label--dark`). On the
  grey «О нас» screen it rides a **solid** `#7d818a` plate (the base is the same
  grey, so the chip is all but invisible there) — the point of the plate is to
  **mask the decorative dot grid**, which otherwise shows through/around the label.
  The black «для кого» screen has no dots, so its label keeps no plate. Labels are
  set **UPPERCASE** on the page
  (`О НАС`, `ПРЕИМУЩЕСТВА ПРОДУКТА`, `ДЛЯ КОГО`, `КАК РАБОТАЕТ СЕРВИС`, `ВОПРОСЫ`);
  the Figma source typed `О нас` / `для кого` in mixed case, overridden per request.
- **Wordmark.** The giant `[КОНТЕКСТ]` spans ~95 % of the frame width (hero
  1220/1280, footer 1176/1280); letters IBM Plex Mono fs167 with large positive
  tracking, brackets Roboto Mono fs147 (0.88em).
- **Rating.** Five dots out of five (filled `#7d818a`, empty = grey ring).
  Filled counts for the six cards, in order: **5, 3, 4** (row 1) and
  **5, 3, 4** (row 2).
- **Avatar.** 66px circle filled with a `GRADIENT_DIAMOND` (grey → black) dot
  matrix, exported from Figma to `assets/img/avatar.png` and reused on every card.
- **Nav pill.** 43px tall, radius 15, dark translucent (`#000` 20 %) on dark
  sections and grey translucent (`#7d818a` ~45 %) on light sections. At **≤780px**
  the link row folds into a **burger menu** (see `### Mobile nav menu`).
- **Buttons.** Fully-rounded outline pill with a `#ffffff` 1px hairline and a
  **white disc whose arrow is a cut-out** (the surface shows through):
  - **hero CTA** (`.btn--pill`, `2579:169643`) — **38px** disc, label
    `clamp(14px, 1.40625vw, 18px)`.
  - **«Отправить»** (`.btn--send`, `2641:9593`) — a **300px** pill, 38px tall,
    with a **30px** disc inset 4px from the left cap, an **18px** IBM Plex Mono
    label and a 79px disc→label gap (which puts the label ~12px right of centre,
    as in the design).

## Sections (top → bottom)

1. **Hero** (`TV - ГЭ`) — centred pill nav; a mock search field
   («Проверяйте утверждения. Изучайте источники.» + `Текстовый файл` chip);
   CTA «Проверить утверждение»; giant `[КОНТЕКСТ]` wordmark (white letters,
   orange brackets).
2. **О нас** (`TV - о нас`) — label top-left; right-aligned
   «[контекст] — быстрый способ проверить научный аргумент» + lead about
   ИИ-поиск and прозрачный скоринг.
3. **Преимущества продукта** (`TV - ПРЕИМУЩЕСТВА 1…4`) — 4 interactive items
   (01 одно окно · 02 ии-поиск · 03 скоринг · 04 понятный инструмент), each with
   its own illustration + description. Variants 1–4 differ only by active item.
   Scrollytelling: the item follows the scroll (ADR 0003).
4. **Для кого** (`TV - who 2`) — label left, «Что говорят пользователи?» centred +
   6 testimonial cards (avatar, name, «отзыв», 5-dot rating, quote). The design
   places the cards in **two staggered rows** (row 1 at x=60, row 2 at x=0, cards
   **452px** wide with a 20px gap) that **bleed off the right edge** — implemented
   as a two-track **marquee** that slides left — row 1 drifts right, row 2 left,
   one loop = **21.3333s** (`--rail-duration`: 64s at 1× → 42.6667s at 1.5× →
   21.3333s after a further 2×, i.e. **3× the original**; phases −0.28125 / −0.4375
   of the loop); **the row under the pointer pauses**, the other keeps running (was:
   the whole block paused).
5. **Как работает сервис** (`TV - how work service 1…5`) — 5-step interactive
   (01 ввод · 02 поиск · 03 данные · 04 скоринг · 05 вывод), each with
   illustration + description. Scrollytelling: the step follows the scroll
   (ADR 0003); the step list doubles as a progress indicator.
6. **Вопросы** (`TV - вопросы`) — FAQ accordion (5 questions) + contact card
   «Связаться с [контекст]» with a form (Имя, Email, Сообщение, Отправить).
7. **Footer** — links strip `[ О нас ] • [ Преимущества продукта ] • …`,
   social icons (Telegram, VK, sparkle), giant `[КОНТЕКСТ]` wordmark.

### Mobile layout (phone frame `Phone` = `2579:169658`, 414 wide)
The phone mockup is **7 full frames** (`Desktop_1 - 1…6` + `- footer`), each a
screen re-flowed, not a squeezed desktop:
- **Nav**: centred pill with the burger (dots) → dropdown panel (see *Mobile nav*).
- **Преимущества** (`Desktop_1 - 3`, 414×2688): label + h2 + lead, then the 4
  items **unfolded into a stack of white cards** (`Rectangle 1708`: `#fff`, radius
  30, padding `40px 27px`, gap between cards **50px**). Card = 200px tile (top,
  centred) → `01/` orange + label + copy, 50px rhythm.
- **Для кого** (`Desktop_1 - 4`, 414×896): label + heading + lead, then a
  **centred vertical column** of full-width quote cards (`Rectangle 1037`:
  `#303030` 70 %, radius 15, 374 wide = viewport − 40, gap 40): avatar + name +
  «отзыв» + quote — **no rating dots** on phones.
- **Как работает** (`Desktop_1 - 5`, 414×3584): same stack idea, 5 cards, but the
  titled row (`01/05 ✓ ВВОД`) sits **above** the 256px tile; copy below, 50px
  rhythm.
- **Вопросы** (`Desktop_1 - 6`, 414×1530): FAQ accordion + orange contact card
  (unchanged structurally).
- **Footer** (`Desktop_1 - footer`): see *Phone footer layout*.
- The decorative **dot grid is hidden in these frames** (`p_mob`, `visible:false`)
  but **must stay on the page** — the page reconstructs it in CSS.

### Hero hairlines (`TV - ГЭ`)

The hero frame is **1280×720** and carries **two** full-width `LINE` rules,
both 1px `#9d9fa6` (token `--line-hero`):

| Node | y (of 720) | Where | Build |
|------|-----------|-------|-------|
| `2579:169648` (`Line 51`) | 500 | above the wordmark | `.hero__bottom { border-top }` |
| `2668:12` (`Line 52`) | 716 | below the wordmark, 4px from the frame bottom | `.hero__bottom { border-bottom }` + `padding-bottom: 48px` |

The wordmark (`Group 355`) sits at y=552–668, so the design gaps are
**≈52px** line → wordmark and **≈48px** wordmark → line. Implemented with
`.hero { padding-bottom: 4px }`, which puts the lower rule exactly 4px above the
hero's bottom edge.

### Hero CTA (`TV - ГЭ` → `2579:169643`)

| Token | Design value |
|-------|--------------|
| Node | `2579:169643` («ЦА» inside `TV - ГЭ` = `2579:158166`), centred at x=640 |
| Size | **299×46**, radius 200, icon↔label gap 12 |
| Padding | 4 / 18 / 4 / 4 (icon left, label right) — CSS `0 17px 0 3px`, since the border is `inside` |
| Border / fill | 1px `#ffffff` (inside), transparent fill |
| Label | IBM Plex Mono 400, **18px @1280** (`clamp(14px, 1.40625vw, 18px)`; 14px on the phone frame) |
| Icon | **38px white disc `#ffffff`** with a **cut-out** arrow (`Exclude`: disc − «Arrow 22»); shaft 20px, stroke 2, chevron ±6.5px |

> The desktop `TV - ГЭ` is authoritative; the phone frame (`m-0.png`) still shows
> the older CTA (grey disc `#d9d9d9`, ~0.55 hairline). Implemented as inline-SVG
> `circle` + `mask` (`.btn--pill`, `index.html`).

### Hero search field (`TV - ГЭ` → `Group 586` = `2579:169649`)

The mock input field (926×125 @1280, radius 30, `#000` 20 % fill): the tagline
text sits 30px in from the top-left, and the **`+` row** (plus circle + chip)
sits at the bottom-left.

| Token | Design value |
|-------|--------------|
| Plus (`2579:169652`, `Light, market:menu`) | **26px** circle, 1px `#ffffff` **50 %** inside hairline, radius 30 |
| Plus glyph (child `Vector` = `2579:169653`) | arm span **12.87px**, stroke **2**, round caps, `#ffffff` **70 %** — exported SVG is a **15×15** viewBox (`M1 7.43H13.87M7.43 13.87V1`), i.e. the plus fills ~58 % of the circle |
| Plus inset | **26px** from the field's left edge — 4px **left** of the 30px text inset |
| Chip (`2579:169654`, `ЦА`) | **192×26**, radius 200, 1px `#fff` 50 % hairline, padding `0 20px`, icon↔label gap **20**, icon 14×18, label IBM Plex Mono **14px** `#fff` 70 % |
| Row gap | plus right edge → chip left edge = **46px** |
| Chip inset | **98px** from the field's left edge |

Implemented as `.hero__field-row` (`gap: 46px`, `margin-left: -4px`), `.hero__plus`
(inline 15px plus SVG at 0.7 white in a 26px 0.5-white ring) and `.chip`
(`gap: 20px; padding: 0 20px`). The chip icon is the **exact Figma vector**
(`2579:169655`, `14×18`, `fill` white 70 %, a **filled** document with folded
corner + two inner rules) — was a square 14×14 **stroked** generic file glyph.
Previously the plus was a **16px text `+`** (≈9px
glyph) with a 0.75 ring and a **12px** row gap. The phone frame's field
(`2579:174327`) uses the same 26px/46px/192px metrics (plus inset 20 because its
field starts at x=20) and is a **tall panel**, not a short strip: **374×230** at
414 wide, with the tagline 30px from the top and the `+`/chip row pinned **20px
above the bottom edge** — a **~110px gap** between them. The tagline keeps the
desktop **20px** (two lines) there. Built in `@media (max-width: 780px)`:
`.hero__field { display:flex; flex-direction:column; min-height: min(230px,
55.5vw); padding: 30px 24px 20px }`, `.hero__field-row { margin-top: auto }`
(auto gap) and `.hero__tagline { font-size: 20px }`. Measured 414 → **374×229.8**
(tagline 60, row bottom 21 from edge), 390 → 350×216, no overflow.

### FAQ rows (`TV - вопросы` → `Q` = `2579:87456`)

The white FAQ card (`Q`, 708×585, radius 20) pads **40 / 20 / 40 / 20** (updated
2026-12-21 — top/bottom grew 20/21 → **40**, so the first and last question each
sit 40px from the card edge), and its rows breathe **40px** on each side of a
divider (the inner `FAQ` frame's auto-layout gap). A closed question row is therefore **105px** tall
(40 + 25 + 40), the 25px row height coming from the icon (the question text is
IBM Plex Mono **20px**, line-height **100%**). The open row is 85px — question
25 + **25px** gap + answer — after which the 40px rhythm resumes. The answer is
Arsenal **18px**, line-height **125.4%**.

The `+/−` toggle is a **25px** circle: closed = 1px `#000` ring + 1px black plus
(**9×9**); open = black disc + 1px white minus. Stroke is **1px** (it was 1.6).

### Mobile nav menu (`TV - ГЭ` phone frame `2579:169658` → `2579:202424`)

| Token | Design value |
|-------|--------------|
| Node | `2579:202424` («menu» inside the phone frame) — **collapsed** state only |
| Pill | **114×43**, radius **15**, fill `#7d818a` **60 %** (grey translucent) |
| Padding / gap | `0 20px` / gap **21px** |
| Logo `[ ]` | Roboto Mono 18 (`[` `]` orange), as the desktop pill |
| Divider | vertical, **27px**, `#fff` |
| Icon | **2×3 round dots** (d=4; step x **9**, y **7.5**) — *six dots, not a hamburger* |
| Open panel | **not in Figma** — designed in the pill's language: same fill/border/blur/radius 15, `min-width: 190px`, column of links |

> Implemented at `≤780px` in `.nav__burger` / `.nav__links` (`index.html`,
> `assets/css/styles.css`, `main.js`). Tone follows the pill (`.nav.is-on-light`).

### Footer measurements (`TV - footer` = `2579:81803`)

The footer is **not** a child of the desktop frame `2579:4658`; it lives inside
**`TV - вопросы`** (`2579:68357`) as `2579:81803`, 1280×350.

| Token | Design value |
|-------|--------------|
| Frame | 1280×350, base fill `--grey` `#7d818a` |
| Content box | **82px** each side (links `[` ink at x=82; socials right edge 1198) — narrower than the page's 60px `--pad-x` |
| Top padding | ≈50px (from frame top to the socials/links row) |
| Links strip | IBM Plex Mono, `[ … ]` in brackets, `•` dot separators; each link sits on a **solid `#7d818a` plate** (node `2579:87391`, frame 94×28) — the plate is the same grey as the footer base, so its job is to **mask the dot grid / warm bloom** behind the link (without it the dots show through) |
| Socials | three **50×50** shapes, top y=50, **30px** gap, right edge x=1198 |
| Wordmark | `[КОНТЕКСТ]` mono, brackets slightly smaller (`0.887em`) |
| Bloom | `Ellipse 269` (`2579:81804`): **1153×709** ellipse, local x=63 y=33, centred at 50 % / 110.6 %, vertical gradient `#7d818a` → `#ffffff` at **33.17 %** → `#fd3d01`, fill opacity 50 %, layer blur **64.8px** |

**Social glyphs** are the exact Figma vectors — white shapes whose glyph is a
**cut-out** (the background shows through), *not* an opaque tile with a drawn
mark. Source nodes: Telegram `2579:87389`, VK `2579:87387` (monogram ligature),
sparkle `2579:87384` (`Exclude` boolean). Exported with
`figma-bridge.get_screenshot({ format: "SVG" })`.

> The mobile frame's footer (`m-6.png`) uses an **older** icon set — an opaque
> white tile with a drawn dark glyph (VK as text). The desktop `TV - footer` is
> authoritative **for the glyphs**; the current phone footer is its own frame,
> `2579:174353` («Desktop_1 - footer», **414×896**, a whole screen).

### Phone footer layout (`Desktop_1 - footer` = `2579:174353`, 414×896)

Same base/glyphs/wordmark as desktop, but the footer fills a **whole screen** and
stacks its content centred — a phone-shaped variant, not a reflow of the strip.

| Element | Design value |
|---------|--------------|
| Frame | 414×896, base `--grey`; dot grid `p_mob` covers it |
| Link block | **258×324**, centred (x=78), starts y=180 — a **vertical column**: five `[…]` links (28px tall) with a **6px white dot** between rows; pitch **74px** (28 + 46) |
| Link text | **16px** (vs the desktop strip's 12px) — «ПРЕИМУЩЕСТВА ПРОДУКТА» plate **258px**, «О нас» **92px** |
| Socials | centred row (x=102), 50px, **30px** gap, y=644 — the **same** cut-out glyphs as desktop |
| Wordmark | `[КОНТЕКСТ]`, centred, y=790 (h 42, brackets **orange** `#fc6030` — same as desktop) |
| Bloom | `Ellipse 269` (`2579:174354`): **414×709** at y=579 → **full width**, top **64.6 %**, i.e. centred at 50 % / **104.2 %**, same stops/blur as desktop |

> Implemented at `≤780px` in `.footer` (`min-height: 100svh`, column flex; links
> become a centred vertical column with the dots rotated above each next link,
> link font **16px**, socials centred, wordmark `margin-top:auto`).

## Assets exported from Figma

Illustrations are exported as PNG (2×) into `assets/img/`:

| Advantage | File | Step | File |
|-----------|------|------|------|
| 01 | `adv-1.png` | 01 | `step-1.png` |
| 02 | `adv-2.png` | 02 | `step-2.png` |
| 03 | `adv-3.png` | 03 | `step-3.png` |
| 04 | `adv-4.png` | 04 | `step-4.png` |
| | | 05 | `step-5.png` |

Source nodes: `adv-1` → `2579:157717`, `adv-2` → `2579:133916`,
`adv-3` → `2579:145821`, `adv-4` → `2579:122012`; `step-1..5` →
`2579:67336`, `2579:54613`, `2579:41976`, `2579:16166`, `2579:29197`.

### Animated background (drift layers, 2026-12-21)

Not from Figma — an added, self-contained motion layer. On top of each screen's
exact static glow (`bg-*.svg`) two soft radial-gradient layers of the **same
palette** drift, scale, rotate and fade out of phase, so the backdrop
«переливается» like a lava lamp. They are the surface's `::before` / `::after`,
`position:absolute; z-index:-1` (the surface gains `isolation:isolate;
overflow:hidden`) — i.e. **above the dots + SVG, below the content**. Animated:
`transform` + `opacity` (`lava-drift-a` **18s** / `lava-drift-b` **27s**
ease-in-out, plus a slow `lava-pulse` **11s/13s** breathe; footer bloom **24s**) —
no blur filter, the gradients are already soft.

**Contrast (2026-12-22 rework — «кажется, что фон статичный»).** The first build
moved only a low-opacity white lobe, so against the flat grey it was nearly
invisible. Each layer now carries a **light** lobe *and* a **dark** lobe in
addition to the **warm** accent, and the travel/scale/rotation amplitude was
raised. Palette tokens `--lava-light/dark/warm`:
- grey screens (hero, «О нас», footer): white **46 %**, dark `rgb(60,63,70)` **30 %**, orange **38 %**;
- white screens («Преимущества», «Как работает», «Вопросы»): grey **36/26 %** + orange **26 %**;
- black testimonials screen, faint: white **16 %**, black **42 %**, orange **18 %**.

Coverage: applied to `.hero`, `.section--dark`, `.faq`, `.who` and — for the
pinned scrolly sections — `.scrolly__panel`; the sections `.adv`/`.how` themselves
get a layer **only while not pinned** (`:not(.is-scrolly)`, since the pinned
section needs a non-clipping ancestor), so mobile/static layouts are covered too.
`prefers-reduced-motion: reduce` does **not** remove the layers (that left the
background looking frozen) — it slows them to **70s/40s** and **95s/52s** (the old
140s/190s still read as a still image).

### Seamless same-colour runs (screen-locked backgrounds, 2026-12-21)

Two pairs of neighbouring screens share a base colour: **hero + «О нас»** (grey)
and **«Как работает» + «Вопросы»** (white). Each originally painted its own glow
field, so the pair met in a visible step at the seam. Each pair now paints **one
background anchored to the viewport** (`background-attachment: fixed`), so both
screens are clipped out of the same field and the pixels — glow *and* the
dot-lattice phase — line up across the seam. The shared field is one screen's
worth: `bg-hero.svg` for the grey pair, `bg-how.svg` for the white pair. So
`bg-about.svg` and `bg-faq.svg` are **no longer painted** (files kept) and
`.faq` loses its own `bg-faq.svg`. The pinned `.how.is-scrolly .scrolly__panel`
and the drifting lava `::before`/`::after` layers are viewport-locked too. The
footer's bottom-anchored grid still continues into FAQ's rounded bottom corners.

### Dot-matrix geometry (for the animated tiles)

Each illustration is really a **lattice of dots** on a rounded tile, exported from
Figma as SVG and kept in `assets/js/tiles-data.js` (and, with all nine tiles,
`demo/tiles-data.js`). Coordinates are in the tile's own `viewBox`; the page
drops the SVG into the same box the PNG used, so nothing shifts.

| Group | `viewBox` | tile rect | corner radius | dots | dot colours |
|-------|-----------|-----------|---------------|------|-------------|
| `adv-1/2/4` | `0 0 200 200` | `0,0 200×200` | 30 | 416 | white on the tile fill |
| `step-1..5` | `0 0 262 264` | `3,8 256×256` | 30 | 1000–1259 | `white`, grid dots at `fill-opacity` **0.7** |

Tile fills: `#FC6030` (`adv-1`, `adv-4`, `step-1`, `step-5`), black (`adv-2`,
`step-2`, `step-4`). Dot radius is **0.5** for the grid and **1–4.5** for the
pattern — the engine treats `r > 0.6` as «pattern» (the part that pulses in idle
`B4`). `step-1` / `step-5` also carry vector captions («ВСТАВЬТЕ ТЕЗИС»,
«ПОЛУЧИТЕ ВЫВОД») inside the same SVG; they are part of the tile artwork, not HTML
text. The raw exports live in `demo/_figsvg/`.

## Web fonts

Loaded from Google Fonts (IBM Plex Mono, Roboto Mono, Arsenal). If the page must
work fully offline, self-host these — see `open-questions.md`.
