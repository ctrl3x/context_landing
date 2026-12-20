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

Approximated in CSS as layered `radial-gradient`s on the section (the blur is not
reproduced literally, only the position/colour/opacity envelope).

On the two scrollytelling screens (`Преимущества`, `Как работает`) these glows
are applied to the pinned panel (`.scrolly__panel`, token `--section-bg`), so they
stay fixed to the visible frame while the section scrolls as a tall runway
(ADR 0003). The section itself falls back to flat white in that mode.

Every tinted screen also carries the design's **decorative dot grid** — a fine
1px-dot lattice at a **14px** pitch, **white `rgba(255,255,255,.16)`** on the
grey/dark screens (hero, О нас, footer) and **black `rgba(0,0,0,.06)`** on the
light ones (Преимущества, Как работает, Вопросы). It is rebuilt as a single tiled
`radial-gradient` (tokens `--dots-on-dark` / `--dots-on-light`, applied as a
leading `background` layer), **not** as thousands of dot nodes — the real Figma
layer is still hidden and reading it back overflows the bridge's 16 MiB limit
(see `state.md`). The pure-black «Для кого» screen stays flat. Values are a
reconstruction from the page's earlier build; pitch and opacity are the two knobs.

### Recurring visual rules

- **Brand word.** `[КОНТЕКСТ]` is always uppercase; the `[` `]` are **orange
  Roboto Mono**, while the letters take the colour of the surrounding text
  (white on dark, black on light, grey in the body lead). Never make the whole
  word orange.
- **Section label.** White Roboto-Mono brackets (fs20) around small IBM Plex Mono
  text (fs12). On dark sections it has **no background**; on light sections it sits
  on a light-grey block (`#7d818a` ~52 %). Label casing follows the source verbatim
  (`О нас`, `ПРЕИМУЩЕСТВА ПРОДУКТА`, `для кого`, `КАК РАБОТАЕТ СЕРВИС`, `ВОПРОСЫ`).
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
- **Buttons.** Fully-rounded outline pill. The **hero CTA** (`.btn--pill`) has a
  `#ffffff` 1px hairline and a **white 38px disc whose arrow is a cut-out**
  (background shows through — `2579:169643`); the other outline buttons (e.g.
  «Отправить») keep the light circle + *drawn* dark arrow.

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
| Links strip | IBM Plex Mono, `[ … ]` in brackets, `•` dot separators, no background fill (`2579:87391` has no fills) |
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
> authoritative.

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
