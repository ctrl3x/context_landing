# State

_Last updated: 2026-12-20_

## Current status

✅ Initial **full version** of the landing is in place and has been **corrected
against the design** — all sections of the Figma file «СП_» render correctly at
desktop (1280) and mobile (414), with the brand, labels, ratings and wordmark
matching the design.

The correction pass has been committed on `main`: the **anchor-landing** work as
`8564fa9` («якоря: целевая секция встаёт экраном в экран…», 2026-12-19 21:31)
immediately after it the **card text-alignment** fix (`index.html` +
`assets/css/styles.css`, 2026-12-19 21:38) and the **footer correction**
(`465f730`, «футер по макету…», 2026-12-19 22:02). The latest work is the
**«03 → 04» layout-jump fix** (`assets/css/styles.css`, 2026-12-19 ~22:40,
committed as `34ffc86`): the advantage/step cards no longer change height with the
active step, so nothing shifts when the long `04/` (or `05/`) copy appears.

Since then `main` also carries the hero-slogan typewriter, the hero-CTA swipe, the
restored background dot grid, the **animated illustration tiles** — now **all nine**
(`adv-1…4`, `step-1…5`) render as SVG dot-matrices that play the approved
intro/idle choreography, with the PNG kept as a fallback (merged from
`agent/anim-demo` as **`e0f1b55`** + **`6c3a8ac`**; see `Done` → «Точечные
анимации плиток») — and, latest, the **mobile navigation**: at ≤780px the pill's
link row folds into a burger menu (`[ ] │ 2×3 точки`) with a dropdown panel
(merged from `agent/mobile-nav` as **`0200984`**; see `Done` → «Мобильная
навигация»).

### ⚠️ Two working trees + browser cache (2026-12-19)

- The live tree is `/Users/elizaveta/НИУ ВШЭ/html/context_landing5` (`main`).
- `git worktree list` also shows **`.../T/opencode/wt-context5`** on branch
  `fork/visual-fixes` — a **snapshot of this work taken ~19:01**. It is missing
  `docs/decisions/0003-scrollytelling-sections.md`, the later `state.md` /
  `open-questions.md` text and the later `assets/js/main.js` (no scrolly
  mute / anchor-offset-aware click handler). Its `index.html`, `styles.css` and
  `avatar.png` matched the live tree at the time of writing.
- Local servers: **5173 + 5177 → live tree**, **5189 → the stale worktree**,
  54621 → `context_landing4` (unrelated older project), 8760 → `synth2`.
  Always preview **http://127.0.0.1:5177/** unless the worktree has been synced.
- `python3 -m http.server` serves correct `Last-Modified` headers, but Chrome
  happily reuses `styles.css` / `main.js` from its own cache, so a plain
  reload can keep showing **old** CSS/JS. Use a hard reload (⌘⇧R) or DevTools →
  Network → *Disable cache* when checking a change; the CDP checks in this repo
  disable the cache explicitly for the same reason.

## Done

- Git repository initialized (`main`), commit identity set locally to
  `Elizaveta Konopyova <konoplyova.liza18@yandex.ru>`.
- AI-ready docs: `AGENTS.md`, `README.md`, `docs/decisions/` (ADRs 0001–0002 +
  template + index), `docs/memory/` (state, design notes, open questions).
- Repo hygiene: `.gitignore`, `.editorconfig`, `.gitattributes`.
- Read the Figma design via `figma-bridge`; extracted copy, type system, tokens
  and the recurring visual rules (see `design-notes.md`).
- Exported 9 illustration PNGs into `assets/img/`.
- Built `index.html` + `assets/css/styles.css` + `assets/js/main.js`:
  - Hero (search field + CTA + full-width wordmark), About, Advantages
    (interactive), Testimonials, How-it-works (interactive), FAQ + contact form,
    footer.
  - Responsive down to ~414px; dotted textures and gradient blobs per section.
  - A11y: semantic landmarks, skip-link, keyboard-operable tabs, `<details>` FAQ.
- **Correction pass (this session)** — fixed the visual mismatches found by
  re-reading the design once the decorative dots were hidden in Figma:
  - `[КОНТЕКСТ]`: brackets now orange Roboto Mono with the word taking the
    surrounding colour (was all-orange).
  - Section labels: white brackets over small mono text, no border; boxed only on
    light sections; casing follows the source verbatim.
  - Hero/footer wordmark now spans ~95 % / ~93 % of the width with the design
    tracking; brackets 0.88em.
  - Testimonials: rating is **5 dots** (filled vs ring) per card; card radius 15,
    translucent `#303030`; names no longer wrap.
  - FAQ heading: second sentence muted; card radii 20; contact card restructured.
  - Advantages heading downsized to 32; steps show numbers/check only for the
    active item.
  - Buttons use the light circle + dark arrow icon; nav pill radius 15 and turns
    lighter while over a light section (scroll-driven).
  - Section bases are flat fills + blobs (were vertical gradients).
- Verified with headless Chrome (CDP): desktop 1280 & mobile 414, no console
  errors, tabs/FAQ/form interactions work, nav tone switches per section.
- **Second correction pass (this session)** — worked through the user's 7-point
  bug list:
  1. **О нас is now a full viewport** (`min-height: 100svh`, content vertically
     centred, text block bottom-right at ~x650 / 571px wide) — was a short band.
  2. **Backgrounds rebuilt** from the design's blurred-blob map: replaced the
     earlier over-saturated orange radials with subtle white/warm glows; colours
     tuned by pixel-sampling the design screenshots (see `design-notes.md`).
  3. **Testimonial avatars** now use the design's `GRADIENT_DIAMOND` circle
     (`assets/img/avatar.png`, exported from Figma) instead of a placeholder.
  4. **Testimonials slide** — two marquee tracks (row 1 offset +60px, row 2 +0),
     452px cards copied ×3 for a seamless loop; pauses on hover/focus and is
     disabled under `prefers-reduced-motion`.
  5. **«Как работает сервис» has its gradients** — grey wash over the top and the
     warm bloom under the card (was hidden by the card before).
  6. **Contact card rebuilt** to the design: white outer card + black inner card,
     uppercase lead, note, pill fields, outlined «Отправить».
  7. **Footer gradient fixed** — white glow rising from the lower-centre plus a
     warm band along the very bottom; link chips + bullet separators + socials.
  Re-verified at 1280 & 414 (no console errors). `.figma-cache/` holds the
  design/build comparison shots.
- **Scrollytelling (this session)** — «Преимущества продукта» and «Как работает
  сервис» now advance their step with the scroll (ADR 0003):
  - Section = tall runway (`.is-scrolly`); content wrapped in `.scrolly__panel`,
    pinned via `position: sticky`; the panel carries the screen gradient so the
    pinned frame stays identical to the design (verified: element geometry is
    unchanged).
  - `main.js` maps scroll progress → `activate(step)`; the step list doubles as a
    progress indicator on «Как работает». Click / arrow-key / anchor links scroll
    onto the chosen step.
  - Progressive: switched on only without `prefers-reduced-motion`, at ≥ 900px
    wide, and when **both** pinned panels fit the viewport height; otherwise
    (mobile, short windows, reduced motion, no JS) the original tab behaviour is
    kept.
  - The pinned panel carries a smaller padding (`clamp(20px, 4vh, 116px)`), which
    main.js measures against the viewport. **Bug found & fixed:** the first cut
    required the full design padding, so the effect silently disabled itself on
    real laptop windows (repro on the user's 1440×694 window; now ON).
  - **Follow-up fix:** a nav/footer/anchor smooth scroll used to "play" every step
    of the runways it flew past, and the browser's own smooth scroll takes up to
    ~1.6 s across the page, during which the pinned panel looks frozen. In-page
    jumps (links + step clicks) now run a short distance-bounded tween of our own
    (≈0.35 s per 1000 px, capped to 260–650 ms) with step switching muted until it
    lands. Note the guard deliberately has **no** `scrollend` listener — the
    tween moves the page with one instant `scrollTo` per frame, so `scrollend`
    fires every frame and would drop the guard on the first one; completion is
    owned by the tween's rAF loop instead (also paused in a background tab, so a
    throttled tab cannot finish it early).
  - **Follow-up fix 2:** a link to the runway already on screen is a no-op (keeps
    the current step, no scroll); from elsewhere it lands on `01/`. "Already on
    screen" means the viewport is inside the runway — `r.top <= 1` (a pinned
    section stops flush with the top) while the section still reaches past the
    bottom of the screen. Superseded detail: the check used to compare `r.top`
    against the anchor offset; the offset no longer applies to pinned sections
    (ADR 0005).
  - **Follow-up fix 3:** clicking a step item (`01/ → 04/`, arrows, `01/05 → 05/05`)
    now switches the visible step at once and slides the page with switching
    muted, instead of sweeping through the steps in between. The URL of a link
    jump is updated with `history.pushState` (not `location.hash =`, which would
    trigger a second browser scroll and fight the just-finished tween).
  - `overflow: hidden` dropped from these two sections (sticky needs a
    non-clipping ancestor); their decoration is gradients on the section itself,
    so nothing overflows.
  - Verified end-to-end in headless Chrome (CDP) at 1280×900, 1920×1080,
    1024×800/900, 940×1200, 1280×560 and 414×812: step mapping, pinning,
    click/keyboard jump, anchor landings, live resize, reduced motion, no
    horizontal overflow, no console errors.
- **Hero layout pass (this session)** — the search field + CTA were centred in a
  flexible area while the wordmark was pinned to the bottom, leaving a large empty
  gap and pushing «Проверить утверждение» away from the divider, and the vh-based
  spacing could overflow shorter windows (MacBook Air). Rebuilt the hero as one
  flowing column: the field/CTA group is pushed up with `margin-top: auto`, the
  divider + wordmark follow with the design's gaps (CTA→divider ≈ 3.4vh,
  divider→wordmark ≈ 7vh) and a bottom margin so the wordmark never touches the
  edge. Field padding reduced to match the design height (≈132 vs 120). Verified
  at 1280×720, 1440×780/900, 1470×860, 1512×820 and 414 — hero exactly fills the
  viewport, no horizontal overflow, no console errors.
- **Animations demo (this session)** — built a standalone playground at
  `demo/animations.html` (+ data in `demo/score-dots.js`) to **review and approve**
  animations before touching the page. Main code (`index.html`, `assets/css`,
  `assets/js`) is **not** changed by this.
  - The scoring tile **`adv-3`** was re-extracted from Figma (`2579:145821`) as an
    SVG dot-matrix — **416 dots** with exact positions/sizes — so individual dots
    can be choreographed (the exported PNGs are flat rasters and can't).
  - Each phase has 4 variants: **intro** A1 «набор по шкале» (now driven by
    **B5's mechanic**: counter 0→200 and the arc fills **proportionally** to the
    value with the same soft front, 200 = the whole arc), A2 «волна», A3 «сборка»,
    A4 «проявление»;
    **idle** B1 «дыхание», B2 «мерцание точек», B3 «блик», B4 «пульс ядра»,
    B5 «шкала 0 ⇄ 600» (default — value runs 0 → 600 → 0, arc fills
    proportionally, 600 = the whole arc = π; ~12 s round trip so the digits
    don't race). The scale starts at the arc's
    bottom-left corner: the gauge dots are ordered by angle from the arc's
    fitted circle (`orderAlongArc`, index 0 = the lower-left end),
    and while **B5** runs the value is 0…600; switching to any other idle
    (B1–B4) restores the static design state («200» + full arc);
    **outro** C1 «обратная волна», C2 «схлопывание», C3 «затухание», C4 «сдвиг»
    — **currently hidden** («припрятано» per user): the C row, the C legend card,
    the «Аутро» and «Следующий элемент» buttons and the seam selector are
    `hidden`; the code is kept intact and easy to restore.
  - **Rule: brightness only.** Per user request, **no animation moves geometry** —
    no per-dot scale and no whole-tile scale/translate anywhere (the scoring scale
    included). Dots stay fixed; only opacity changes (plus the counter's digits).
    A1 fills the arc by opacity proportional to the counter (B5 mechanic), A2/A3
    stagger dots by opacity, A4 is a whole-tile brightness fade, B1 is a
    brightness breath, B3 is a brightness band travelling across the fixed dots
    (the old moving sheen rect is no longer animated), B4/B5 pulse/fill by opacity,
    and C1–C4 are opacity fades (C2 edges→center, C4 left→right). Verified in
    headless Chrome: every variant leaves `.dot`/`.inner`/`.number` transforms at
    `none` (`dotMoved = 0`).
  - Controls: play cycle / isolated phases, speed 0.25×–1×, zoom 200/280/360, PNG
    overlay for fidelity, reset. (The switch simulator + seam mode are hidden along
    with the outro.)
  - Verified with headless Chrome (CDP): **no console errors**, all phase variants
    run cleanly; intro A1 fills proportionally from the bottom-left corner and
    settles at 200 with the full arc (62/62 dots). Screenshots in the session tmp dir.
  - Awaiting per-variant approval (recorded as open question #15).
- **Nav anchor landing — history** — the offset that keeps an `#anchor` target
  clear of the fixed nav has been through three iterations, each reported by the
  user as the page «stopping above the block» / the nav «navigating a bit higher
  than it should»:
  1. `section[id] { scroll-margin-top: 96px }` applied to `<section>` targets only,
     so «Контакты» — which points at the contact card `<aside id="contacts">` — had
     no offset and the card slid up under the fixed nav. Fixed by moving the value
     into a token used as `[id] { scroll-margin-top: var(--anchor-offset) }`, which
     covers **every** anchor target (sections, the contact card, `#main`, `#top`,
     footer links). `scroll-margin` on the *target* is deliberate: unlike
     `scroll-padding` on the scroller it applies whichever element ends up scrolling
     (`body { overflow-x: hidden }` can make `body` the scroller in WebKit).
  2. The pinned-section click test (bullet below) swallowed clicks *past* the
     runway start.
  3. **This session — ADR 0005.** `--anchor-offset` was 96px (nav bottom 63px +
     ~33px "breathing room"), so *every* block stopped with a visible slice of the
     previous section above it, and for the pinned sections it landed the runway
     96px below the viewport top, i.e. the pinned frame sat a screen-height short
     and jumped up on the first scroll. Trimmed to 64px (just under the pill) the
     slice got smaller but did not go away, and the user came back specifically
     about «Вопросы» — «сильно вылазит на экран предыдущий блок, пусть экран =
     экран» (measured: at `#faq` the previous `#how` panel still reached `y = 64`,
     i.e. the previous *frame* showed above the block). Now:
     - a **design section** (`.section--dark/light/black`) lands **flush with the
       top of the viewport** (`scroll-margin-top: 0`): the section *is* the screen,
       its own top padding (`clamp(64px, 9vw, 116px)` ≥ the 63px pill) already
       keeps the label clear of the nav, and nothing of the previous block is left
       above it. Pinned sections are `section--light`, so it covers them too.
     - `--anchor-offset` now applies only to targets that are *not* a padded
       section — the contact card (`<aside id="contacts">`, 30px top padding, where
       the nav would otherwise sit on its heading) — and is derived from the nav:
       `calc(var(--nav-top) + var(--nav-h) + 1px)` (new `--nav-top` token, 14px
       below 780px ⇒ 58px).
     - `main.js` reads the resolved `scroll-margin-top` **off the target** instead
       of parsing the token: `getPropertyValue` on a `calc()` custom property
       returns the symbolic string (`calc(20px + 43px + 1px)`), so the old
       `parseFloat` produced `NaN` and the jump silently landed at 0.
- **Nav click on a pinned section** — `main.js` has a delegated click handler that
  keeps a click from re-entering a pinned (scrollytelling) section you are already
  standing on: while the viewport sits inside the runway the click is a true no-op
  (`preventDefault`, no scroll, the current step is kept — clicking «Преимущества»
  while reading `04/` stays on `04/`). `r.top` is unbounded below, so the earlier
  test `r.top <= pad + 1 && …` also matched every position *past* the section start;
  with the flush landing it is simply `r.top <= 1 && r.bottom >= innerHeight - 2`
  (the offset is 0 for a pinned section). The `anchorOffset()` helper is gone with
  it.
  Verified headless (Chrome CDP, cache disabled — with `Page.captureScreenshot`
  pumping frames, since rAF only runs when frames are produced):
  - 1440×900 / 1280×800 / 1024×800: every **section** — «О нас», «Преимущества»,
    «Вопросы» — lands with its top edge at **0**, and `document.elementsFromPoint`
    at `y = 3` returns that section itself, i.e. **nothing** of the previous block
    is left above the block (the nav floats over the section's own top padding:
    label at 116px / 92px vs the 63px pill). «Преимущества» lands with its panel at
    `top: 0`, a full screen tall.
  - «Контакты» (the `<aside id="contacts">` card, only 30px top padding) keeps the
    `--anchor-offset` clearance: top edge at **64px**, heading at 94px, clear of the
    63px pill.
  - 390×844: sections flush at 0 (label at 64px vs the 57px pill); «Контакты»
    at 58px.
  - Width sweep 360→1920 (820 tall): «Вопросы» always lands at 0 with the section
    itself as the top-most element at `y = 3`; the label clears the pill by 7px
    (≤711px) up to 53px (≥1280px).
  - Footer `#how` link from the bottom of the page lands «Как работает» flush at 0
    on `01/05`; a repeat click inside the runway is a no-op (step kept); a step
    click still jumps to its step (`04/`); console clean, no page errors.
  - **Known, pre-existing (not from this change):** opening a URL that already
    carries a `#fragment` **cold** (a real reload, not an in-page click) can land
    the page far from the target — the browser scrolls to the fragment before the
    runways, webfonts and images settle, so the layout the scroll was computed
    against is gone. Reproduced on **HEAD as well** (e.g. `#how` landed at 3327px
    on `http://localhost:5173/#how`, `#faq` at 2495px on `file://…index.html#faq`).
    Warm same-document fragment navigation (the nav/footer clicks, F5 with the
    hash in a loaded page) is exact. Candidate fix: re-apply the fragment landing
    after `sync()` / `window.load` when `location.hash` matches an element.

- **Card text alignment fixed (2026-12-19, S1).** User: «в «Преимуществах» и
  «Как работает» текст отличается по выравниванию от макета»; confirmed goal
  «всё, как в макете». Measured both cards against `.figma-cache/d-adv1.png` /
  `d-how.png` at 1280 and fixed three things (`index.html` + `styles.css`):
  - The description starts flush with the **top** of the first tab (it was
    vertically centred). «Преимущества» wraps the list + text in a
    `.card__body` sub-grid (`align-items: start`); «Как работает» sets
    `align-items: start` on the card directly.
  - The «Преимущества» list is no longer jammed against the illustration: the
    column gap is the design's **96px** at 1280 (`clamp(24px, 7.5vw, 96px)`);
    the tab label now lands at x≈456 vs the design's 452.
  - Spacing matches the design: advantage tabs 44px apart (10px list gap),
    steps 34px apart (no gap); `.tab` numeral/label gap 20px, line-height 1.32.
  - Below 1024px `.card__body { display: contents }` drops the wrapper so the
    list + description stack under the illustration as before.
  - Verified headless (CDP, cache off, 0 console errors) at 1280×720 and
    390×844: label/heading/lead unchanged; description top-aligned to the list;
    tile / tab / description columns land within ~4px of the design.

- **Footer brought back to the design (2026-12-19, S1).** User: «футтер не
  соответствует разметке», scope «всё сразу — прогнать футер по макету».
  - **Found the real design node.** The footer is **`TV - footer` = `2579:81803`**,
    living inside **`TV - вопросы` (`2579:68357`)** — *not* one of the 13 children
    of the desktop frame `2579:4658`, which is why earlier sweeps never reached it.
    Frame: **1280×350**.
  - **Socials** were placeholders (opaque white tiles: a made-up plane, the text
    `VK`, a thin sparkle). Rebuilt from the **exact Figma vectors** exported as SVG
    (`get_screenshot`): Telegram `2579:87389`, VK monogram ligature `2579:87387`,
    sparkle `2579:87384` (`Exclude` boolean). They are white shapes whose glyph is a
    **cut-out**, so the background shows through. Gap 18 → **30px**; the row's right
    edge is now 1198 = the design's.
  - **Background rebuilt faithfully.** The bloom is **`Ellipse 269` (`2579:81804`)**:
    1153×709, centred at 50 % / **110.6 %**, filled with a vertical gradient
    `#7d818a` → `#ffffff` (**33.17 %**) → `#fd3d01`, fill opacity 50 %, layer blur
    **64.8px**. Now a real `.footer::before` ellipse (`border-radius: 50%` +
    `filter: blur()`), replacing the flat radial approximation; the content row got
    `z-index: 1` so it stays above it.
  - **Geometry:** the footer's content box is its own **82px** inset, narrower than
    the page's `--pad-x` (`.footer .wrap { padding-inline: clamp(20px, 6.4vw, 82px) }`);
    `padding-top` 64 → **~50px**; footer height 322 → **350** (= design).
  - Tokens tabulated in `design-notes.md` → «Footer measurements».
  - **Checks** (headless CDP, cache disabled): **0 console errors**, no horizontal
    overflow at 1280 / 1024 / 768 / 390 / 360; at 1280 — social gap 30px, footer
    h=350, socials right edge 1198, links `[` ink at x=82; the background column
    profiles now match `.figma-cache/z-design-footer-real.png` within **1–2 levels**
    (row/column pixel scans in the session tmp dir).
  - **Note (no change made):** the reference render carries a ~6-level darker band
    across the links row; the design's links frame `2579:87391` has **no fill**, so
    that band is an artifact of the render, not a design element.

### «03 → 04 прыжок по вёрстке» (2026-12-19 ~22:40)

- **Symptom (user):** «03-04 прыжок по верстке» — switching the Advantages/How-it-
  works tabs made the layout hop.
- **Cause:** in `#advantages` the list + description block is centred against the
  200px illustration, and its height changed with the active step — the `04/` copy
  is the longest, so the whole block (list included) rose **~9px**. The description
  was also set at `line-height: 1.5` while the design uses **125.4 %**.
- **Fix** (`assets/css/styles.css`): `line-height: 1.25` on `.card__text` (as the
  design); on desktop `>1024px` the description is taken out of the block's
  intrinsic height, so the tab list always sets it (as the illustration does in the
  design); while pinned below 1024 the stacked card reserves the height of the
  longest step instead of growing.
- **Verified** (headless CDP, cache off, 0 console errors): the section runway is
  now perfectly still in both sections at 900 / 1000 / 1024 / 1025 / 1080 / 1200 /
  1280 / 1440 / 1512; the design match is unchanged (columns within ~4px, 21–24px
  line pitch) and the 360–390px stacked layout is untouched. **Committed** as
  `34ffc86`.

### Отзывы «для кого» — бег ×1.5 (2026-12-19, S1)

- **Запрос (user):** «ускорь в полтора раза скорость бега комментариев на «для
  кого»».
- **Правка** (`assets/css/styles.css`): длительность петли дорожек вынесена в
  `--rail-duration` — **64s** (1×) → **42.6667s** (×1.5) → **21.3333s** (ещё ×2,
  всего **×3**). Фаза ряда сохранена как доля цикла:
  `animation-delay: calc(var(--rail-duration) * -0.28125)` для верхнего (было −18s)
  и `* -0.4375` для нижнего (было −28s) ⇒ **взаимный сдвиг рядов и кадр дизайна не
  изменились**, ускорился только бег. Направления (верхний вправо, нижний влево) и
  `prefers-reduced-motion` — как были.
- **Проверено** (headless CDP, кэш off, 0 ошибок консоли) на 1280×800, на каждой
  из двух скоростей: бег дорожки **33.15 px/s** при 42.6667s (**×1.499**) и
  **66.32 px/s** при 21.3333s (**×2.0 к предыдущей, ×3.0 к исходным 64s**);
  вычисленные из движения длины петель **42.72s** и **21.35s**. Геометрия карточек
  не менялась (анимируется только `transform`).
- **Пауза только у одной линии (user, ~22:20):** «наведение пусть останавливает
  только одну линию». Правило было `.who__rails:hover .rail { paused }` — замирали
  оба ряда; стало `.rail:hover, .rail:focus-within { paused }`, т.е. встаёт только
  та дорожка, на которой курсор. **Проверено** (headless CDP, `Input.dispatchMouseEvent`,
  кэш off, 0 ошибок консоли) на 1280×800: без наведения — `running/running`;
  курсор на верхнем ряду — `rail--a = paused` (сдвиг **0** за 1.5s), `rail--b`
  продолжает (−49.8px = 33.15 px/s); курсор на нижнем — зеркально (`rail--a` +49.8,
  `rail--b` 0); в 20px зазоре между рядами обе снова едут. `:focus-within` оставлен
  про запас — в карточках пока нет фокусируемых элементов, так что он ни на что не
  влияет; клавиатурной паузы, как и раньше, нет. Повторно проверено на скорости
  21.3333s: пауза по-прежнему ровно на наведённой линии (0 px сдвига за 1.5s),
  вторая едет (99.6 px).
- **Закоммичено** — `ae8201c`.

### Hero-слоган: печать с кареткой (2026-12-19, ветка `agent/typewriter-hero`, влито S1)

- **Задача (user):** «на "Проверяйте утверждения. Изучайте источники." сделай эффект
  печати с движением каретки» — scope: только слоган героя.
- **Почему не чистый CSS.** Классический трюк `width: 0 → Nch` + `steps(N)` требует
  одной строки и моно-метрики; на **390px слоган уже переносится на две строки**, и
  width-версия обрезала бы текст на мобиле ⇒ сделано на JS.
- **Реализация.** `index.html`: слоган завёрнут в `.hero__type` — внутри невидимый
  `.hero__type-ghost` (тот же текст + каретка, `visibility: hidden`) держит **финальный**
  размер параграфа, а абсолютный `.hero__type-live` печатается; каретка — сосед
  напечатанного текста, поэтому едет за ним и переносится вместе со строкой.
  `assets/css/styles.css`: три правила `.hero__type*`. `assets/js/main.js`: цикл —
  48 мс на символ, 320 мс стартовая пауза, **~3 с держит готовую строку**, стирает с
  той же скоростью, 0.9 с пустая пауза, заново; при `prefers-reduced-motion` не
  запускается (полный слоган уже есть в HTML — скрипт-less и reduced-motion видят
  готовую строку).
- **Проверено интегратором** (headless CDP, кэш off, **0 ошибок консоли**) на
  1280×900 и 390×844: печать доходит до всех **43** символов, плато готовой строки
  **2.9–3.0 с**, печать **19.5–20.5** симв/с и стирание **20–20.5** (одна скорость,
  как в задании); `fieldH`/`fieldY` **не меняются за весь цикл** (131.8 / 334.1 на
  1280, 127 / 401.6 на 390) — переливки вёрстки нет; на 390 слоган в две строки,
  каретка уходит на вторую; при `prefers-reduced-motion: reduce` полный слоган сразу
  и движения нет; горизонтального переполнения нет. Регрессия лент отзывов — те же
  21.3333s / 66.7 px/s, что в `ae8201c`.
- **Файлы:** `index.html`, `assets/css/styles.css`, `assets/js/main.js` (только
  hero-слоган). **Мерж:** `agent/typewriter-hero` (`5a1e53e`) влита в `main`
  мерж-коммитом `fa1b360` (автор — Elizaveta Konopyova).

### Hero CTA по макету (2026-12-19, ветка `agent/hero-cta`, влито S1)

- **Задача (user):** «"Проверить утверждение" — не соответствует макету».
- **Эталон:** десктопный узел `2579:169643` (внутри `TV - ГЭ`), **299×46**, центр 640.
- **Что изменилось** (`.btn--pill`; `index.html` + `assets/css/styles.css`):
  иконка — серая плашка `#d9d9d9` с нарисованной стрелкой → **белый диск 38px
  `#ffffff`** со **вырезанной** стрелкой (inline-SVG `circle` + `mask`, сквозь
  стрелку виден фон секции); обводка `rgba(255,255,255,.55)` → **`#fff`**; кегль на
  1280 — 16.64px → **18px** (`clamp(14px, 1.40625vw, 18px)`); отступы 24/4 →
  **17/3px** (border `inside`). Ширина **298.8px** против 299 в макете. Варианты
  заданы только для `.btn--pill`, поэтому «Отправить» не задет.
- **Проверено интегратором** (headless CDP, кэш off, **0 ошибок консоли**): на
  **360 / 390 / 414 / 768 / 1024 / 1100 / 1240 / 1280 / 1440 / 1512** CTA всегда
  **46px** высотой, кегль **14→18px**, горизонтального переполнения нет; на 1280
  обводка `#fff`, диск `#fff`, кегль 18px, `padding 0 17px 0 3px`, gap 12; пиксельная
  проба `cta-merged-1280.png` — **прорезь стрелки = цвет фона секции** `(125,129,138)`,
  а не заливка; «Отправить» — `137×38`, кегль 14, белая иконка (не тронут).
  Регрессия слогана: печать `0→43`, каретка `211→739.9`, `fieldH/fieldY` постоянны,
  ошибок нет.
- **Файлы:** `index.html`, `assets/css/styles.css` (только hero CTA). **Мерж:**
  `agent/hero-cta` (`1983ef7`) влита в `main` мерж-коммитом `d93ba29`; ветка и
  worktree удалены, порт **5176** освобождён. Токены — в `design-notes.md` →
  «Hero CTA (`TV - ГЭ` → `2579:169643`)».

### Hero CTA: свайп «сдвинь, чтобы начать» (2026-12-19, `main`)

- **Задача (user):** «пусть стрелочку на "проверить утверждение" можно будет
  свайпнуть» → выбрано «слайдер сдвинь, чтобы начать».
- **Поведение:** белый диск со стрелкой внутри пилюли — это **thumb**: его можно
  потянуть вправо до правого капа (симметрично левому), тогда срабатывает тот же
  переход к «Преимуществам», что и по клику (через обычный in-page glide, не новый
  скролл-код); отпустил раньше — диск **пружиной возвращается** на место, перехода
  нет. Мышь (pointer events + capture) и палец (`touch-action: pan-y` на пилюле,
  `none` на диске) — одинаково. Прорезь стрелки в диске по-прежнему показывает фон
  секции: пока диск проезжает по подписи, та **обрез`clip-path` по правому краю
  диска** — текст не просвечивает сквозь вырез.
- **Разметка/стили:** подпись вынесена в `.hero__cta-label`, диск получил
  `.hero__cta-thumb` (absolute, `left/top: 3px` — центр левого капа, `z-index:1`).
  Пилюля: `position:relative; overflow:hidden; padding: 0 17px 0 53px`
  (4px бордюр+инсет + 38px диск + 12px зазор = подпись на **54px**, как раньше).
  Новая инлайновая геометрия **не изменила кадр покоя** — диск 4px от края, подпись
  54px, правый отступ 18px, диск 38px, CTA 298.8×46 — то же, что в макете; стили
  прежнего варианта (`gap:12` + инлайн-иконка) заменены этой раскладкой.
- **JS** (`assets/js/main.js`, новая секция «Hero CTA: swipe to start»): порог
  сдвига 4px (клик без движения не трогается — ссылка работает как была),
  `pointerdown/move/up/cancel` на диске, `setPointerCapture`; на завершении до капа
  — доводка с easing и `cta.click()` (тот самый переход), при откате — reset.
  Один «свой» клик от drag глушится (capture-слушатель). Reduced motion: без
  transition (мгновенно).
- **Проверка** (headless CDP, кэш off, **0 ошибок консоли**):
  - покой @1280: CTA 298.8×46, диск 4px от левого края, 38px, подпись 54px,
    правый отступ 18px, `clip-path:none` — совпадает с макетом;
  - неполный свайп (+70px): `translateX(70)`, `clip-path: inset(0 0 0 58px)`
    (== 70+4+38−54), после отпускания — **назад в 0**, `clip:none`, hash пустой,
    `scrollY 0`;
  - полный свайп до капа (`translateX 252.8` = travel, `clip` = вся подпись):
    hash → `#advantages`, `scrollY 1626` (переход сработал), диск вернулся в 0;
  - **обычный клик** без движения: hash → `#advantages`, `scrollY 1626` — ссылка не
    сломана;
  - **360 / 390**: CTA 248.4×46, диск 4px, подпись 54px, правый отступ 18px,
    горизонтального переполнения нет, 0 ошибок.
  - Скриншоты `rest.png` (покой) и `middrag.png` (диск проезжает подпись) в tmp.
- **Файлы:** `index.html`, `assets/css/styles.css`, `assets/js/main.js` (все три
  за мной, S1). **Закоммичено** — `c1bc000` («герой: CTA … свайп "сдвинь, чтобы
  начать"»), 2026-12-19 ~22:56.

### Фоновая сетка точек вернулась (2026-12-19, ветка `agent/dots-background`, влито S5)

- **Задача (user):** «на фоне раньше были тысячи точек, которые на фигме были скрыты,
  чтобы не ddos-ить плагин, можешь вернуть на саму заверстанную страницу?»
- **Почему не из макета.** Слой с точками в Figma так и **скрыт**, поэтому скриншоты
  его не показывают, а прочитать его нельзя: `get_document` по странице и `get_node`
  по странице **дважды уронили мост** («больше 16 МиБ без границы сообщения»). В
  отдельных кадрах `TV - ГЭ` / `TV - о нас` слоя с точками нет. Значит — сетка
  **реконструкция**, а не измерение.
- **Как сделано** (`assets/css/styles.css`, только он): одна тайловая
  `radial-gradient` — **один paint** на весь экран вместо тысяч узлов. Токены
  `--dots-on-dark` / `--dots-on-light` — полный слой `background` (image + `0 0 /
  14px 14px`): шаг **14px**, точка r=1px, **white 16 %** на серых/тёмных экранах,
  **black 6 %** на светлых. Значения — из прежней вёрстки (убраны в `8cf4e0d`).
- **Куда легли:** `.hero`, `.section--dark` (О нас), светлые экраны через
  `--section-bg` (`.adv`, `.how`) — то есть и на секции, и на **pinned-панели**
  (иначе sticky-панель их закрывала бы), `.faq`, и футер — новым `.footer::after`
  (`::before` занят бликом Ellipse 269), точки над бликом и под контентом. Чёрный
  «Для кого» остаётся плоским (как было).
- **Проверка** (headless CDP, кэш off, **0 ошибок консоли**): точки видны на
  hero / О нас / Преимущества (в т.ч. на панели) / Как работает / Вопросы / футере и
  нет на «Для кого»; **горизонтального переполнения нет** (`scrollWidth ==
  clientWidth`) на 1512 / 1280 / 1024 / 900 / 768 / 414 / 390 / 360; на 390 сетка та
  же. Скриншоты в tmp сессии.
- **Токены/оговорки** — в `design-notes.md` («Color tokens»); шаг и прозрачность —
  две ручки, если понадобится точное совпадение с макетом.
- **Файлы:** `assets/css/styles.css`. **Мерж:** ветка `agent/dots-background` влита
  в `main`; worktree снят, порт **5175** освобождён.

### Точечные анимации плиток — 7 «простых» (2026-12-19, ветка `agent/anim-demo`, влито `e0f1b55`)

- **Задача (user):** оживить иллюстрации-плитки в карточках «Преимущества» /
  «Как работает». Сначала — отобрать хореографию на отдельной площадке, потом
  перенести в страницу **без потери качества** и так, чтобы варианты легко
  правились.
- **Отбор (демо, ветка держит их и дальше):** `demo/tiles.html` — 9 плиток,
  переключатели интро/постоянной, PNG-оверлей для сверки; `demo/step3.html` —
  планета (P0–P4); `demo/animations.html` — скоринг `adv-3`. Плитки воспроизводятся
  из **Figma-экспорта SVG**, а не из PNG (в растре точки не подвигаешь).
- **Закреплено (user, 2026-12-19):** adv-1 `A1·B4`, adv-2 `A1·B4`, adv-4 `A5·B4`,
  step-1 `A1·B4`, step-2 `A6·B4`, step-4 **`A0·B0`** (статично, без интро),
  step-5 `A5·B4`; adv-3 → `A1·B2` (своя страница), step-3 → `A1` + планета `P4`.
  Аутро (C) **не нужно** — остаётся скрытым. Правило прежнее: **только яркость**;
  исключение — шаг 3 (P4), где двигается геометрия, и это согласовано.
- **Как сделано:** `assets/js/tiles-data.js` (только данные: точки/фон/подписи),
  `assets/js/tile-anim.js` (движок: библиотека `A0–A6` / `B0–B4` + таблица
  `CONFIG` — **единственное место**, где меняются варианты), в `main.js` — поле
  `tile` и вызов `ContextTiles.show()` вместо `media.src`, в `index.html` — два
  `<script defer>`. Разметка карточек не менялась: PNG-`img` остаётся фолбэком.
- **Поведение:** ленивая сборка SVG и кэш на контейнер; анимация идёт только пока
  плитка в кадре (`IntersectionObserver`), вне кадра — стоп; `prefers-reduced-motion`
  выключает движок и показывается PNG. Перезапуск интро — на возврате в кадр и на
  смену плитки (не на каждом колбэке наблюдателя).
- **Проверка** (headless CDP, кэш off, 0 ошибок консоли, 0 провалившихся запросов):
  размеры и число точек совпадают с данными (adv-1 416, step-1 1000, step-4 1136),
  step-4 статичен (0 анимаций), adv-3/step-3 отдают PNG, смена табов и скролл-свип
  включают/выключают анимацию; **пиксельный диф SVG-кадра против PNG ≤ 0.94/255**
  на плитку (канты точек и штрихи подписей — субпиксельное сглаживание);
  `demo/rollout-check.html` повторяет эту сверку в один клик.
- **Открыто:** adv-3 (счётчик + шкала) и step-3 (планета `P4`) — следующий заход;
  постоянная step-5 взята `B4` по аналогии с adv-4 (подтвердить).
- **Файлы:** `assets/js/{tile-anim,tiles-data,main}.js`, `index.html`, `demo/`.
  **Мерж:** `agent/anim-demo` → `main` (`e0f1b55`), по просьбе пользователя мерж
  выполнил S2; ветка/worktree оставлены под следующий заход, порт **5174** занят.

### Точечные анимации плиток — спец-плитки (2026-12-20, ветка `agent/anim-demo`, влито `6c3a8ac`)

Второй (заключительный) заход роллаута: **adv-3** (скоринг), **step-3** (планета) и
**step-4** (скоринг результата) перенесены в тот же движок. Теперь **все 9 плиток
страницы анимированы**, статичных нет; PNG остаётся фолбэком (нет JS / reduce).

- **adv-3 «скоринг» → `A1·B2`.** Данные: `type:"score"`, 416 точек + счётчик. Интро
  A1 набирает **0 → 650** и заливает дугу-шкалу пропорционально (мягкий фронт
  `GAUGE_W 0.12`); покой B2 мерцает только фоном, дуга и число держатся. Число —
  **точечный шрифт 5×7** (в макете «200» — вектор; на покое прода показывает **650**,
  согласованное отклонение — см. ADR 0006).
- **step-3 «данные» → интро `A1` + покой `P4`.** Данные: `type:"planet"`, 1137 точек.
  Диск трактуется как **сфера** (центр ≈ (138, 135), R ≈ 105): точки узора честно
  вращаются (`x = R·cosφ·sin(λ+θ)`), у лимба гаснут, у каждой скрытый «двойник» на
  обратной стороне; **качание ±10°** синусом, период 10 с, `dotScale` **0.65**
  («средние»). **Глобуса нет** — это `P4` из демо со снятой галкой (узор-кольцо
  рассыпается в дуги). Единственная плитка, где **двигается геометрия** — согласованное
  исключение; вне кадра стоп, `resetTile` возвращает кадр дизайна.
- **step-4 «скоринг результата» → `A7·B5`.** Данные 1136 точек (900 сетки + 216 кольца
  + ядро). Общая функция `ringParts(t)` делит точки по расстоянию до центра кольца
  (`RING_R = 42`); интро **`A7` «заливка кольца»** (шкала по часовой от верхнего
  разрыва, мягкий фронт, `total 1800 мс`), покой **`B5` «бег по кольцу»** (световой
  сектор, цикл 4200 мс). Демо — `demo/step4.html`.
- **`main.js` не менялся** — у обеих плиток уже стояло поле `tile`; включение плитки —
  одна строка в `CONFIG` (её наличие переключает PNG → SVG).
- **Проверено интегратором** (headless CDP, кэш off, **0 ошибок консоли**): `node
  --check` всех JS; своим чеком (`tiles-merged-check.mjs` + `tiles-op.mjs`; полный
  скрипт S2 `verify-step4-full.mjs` не переиспользован — он целился в снятый ворктри
  и зависал на своей мобильной секции): движок включён, **9 плиток**; вкладки adv/how
  отдают SVG с ожидаемым числом точек; **step-4/B5 бежит** (77 точек меняют яркость
  за 700 мс, Δ до 0.448), **step-3/P4** качает геометрию; step-4 замирает ровно вне
  кадра; `prefers-reduced-motion` — движок выключен, показан PNG; `file://` — движок
  включён, 9 плиток. Пиксельные совпадения с макетом (по логу S2): adv-3 vs демо
  **mean 0.478/255**, step-3 vs `step-3.png` **0.33/255**, качание точки
  **36.46 px** против `2·R·sin10° = 36.47`.
- **Файлы:** `assets/js/{tile-anim,tiles-data}.js`, `demo/step4.html`,
  `docs/decisions/0006-dot-matrix-tile-animations.md`. **Мерж:** `agent/anim-demo`
  (`6dc6755`) → `main`, мерж-коммит **`6c3a8ac`** (без конфликтов); ветка/worktree
  сняты, порт **5174** освобождён.

### Мобильная навигация — бургер-меню (2026-12-20, ветка `agent/mobile-nav`, влито `0200984`)

- **Задача (user):** «на мобилке навигацию нужно прибрать» + узел Figma
  **`2579:202424`** («menu» в телефонном фрейме `2579:169658`). На узкой ширине
  строка ссылок (`О нас · Преимущества · Вопросы · Контакты`) больше не влезала и
  уезжала в горизонтальный скролл — её свернули под кнопку-«меню».
- **Эталон — узел `2579:202424`.** Свёрнутая пилюля **114×43**, radius **15**,
  заливка `#7d818a` 60 %; внутри **`[ ]`** (Roboto Mono 18), вертикальный
  разделитель (27px, `#fff`) и справа значок-«сетка»: **2×3 круглые точки**
  (d=4, шаг по x 9, по y 7.5) — это **не** гамбургер, а шесть точек. Открытого
  состояния в макете нет — панель спроектирована в языке пилюли.
- **Что сделано.** `index.html`: кнопка `.nav__burger` (inline-SVG 13×19, 6 точек
  r=2) + `aria-expanded` / `aria-controls="nav-links"` / `aria-label="Меню"`;
  ссылки остаются в `ul.nav__links` (`id="nav-links"`). `styles.css`: кнопка
  только ≤780px; `.nav__links` становится **выпадающей панелью** под пилюлей
  (`position:absolute; top:calc(100% + 10px); right:0; min-width:190px`, столбик
  ссылок, тот же фон/бордер/blur/radius 15), открывается классом **`.nav.is-open`**;
  тон панели повторяет пилюлю (`.nav.is-on-light`); `prefers-reduced-motion` — без
  transition. `main.js` (секция «Mobile nav: burger menu (≤780px)»): тоггл `is-open`
  + `aria-expanded`; закрытие по ссылке (якорный glide штатный) / **Escape** (фокус
  назад на кнопку) / клику вне; сброс на ≥781px через `matchMedia`.
- **Проверено интегратором** (headless CDP, кэш off, **0 ошибок консоли**):
  `nav-sweep.mjs` на **12 ширинах 320→1512** — бургер `flex` ≤780 и `none` ≥781,
  ссылки `hidden` ≤780 и `visible` ≥781, **0 переполнения** на всех; на 390
  открытая панель **190px** внутри вьюпорта (x 67.6…257.6), закрытие по ссылке
  (`hash #faq`), по Escape (фокус вернулся на `BUTTON`) и по клику вне; тон на
  светлой секции — `rgba(125,129,138,.6)`, на тёмной — `rgba(0,0,0,.2)`; десктоп
  1280 не изменился (пилюля 458.2×43, строка ссылок 352px, кнопка скрыта).
- **Файлы:** `index.html`, `assets/css/styles.css`, `assets/js/main.js`.
  **Мерж:** `agent/mobile-nav` (`a71802b`) → `main`, мерж-коммит **`0200984`**
  (конфликт только в `sessions.md` — реестр); ветка/worktree сняты, порт **5175**
  освобождён.

## Next (suggested)

1. **Плитки закрыты** — все 9 анимированы (см. `Done` → «Точечные анимации плиток»,
   ADR 0006). Осталось по мелочи: свести `demo/*` на продакшн-движок (follow-up ADR),
   подтвердить **значение покоя adv-3 = 650** (vs максимум дуги) и **постоянную
   step-5 = `B4`**.
2. Tune the scrollytelling feel on real hardware: the per-step scroll length
   (`--scrolly-step`, default `80svh`) and the enable thresholds (width ≥ 900px —
   it pins in the stacked layout too, 900–1024 — and both cards fitting the
   viewport). Consider a visible "01/04" progress hint.
3. Confirm the open questions (FAQ answers Q2–Q5, testimonial-grid adaptation,
   low-contrast label/nav text, form target).
4. Optional: self-host webfonts; fine-tune spacing against per-section paddings.
5. Then commit (on user instruction).

## Notes / constraints

- **Do not commit** until the user explicitly says so.
- **Every session names the preview port** when it finishes a task (user request,
  2026-12-19) — mandatory for agents *and* the integrator. Read the port from
  `sessions.md`, not memory; close with one line, e.g. «Превью:
  http://localhost:5173». See AGENTS.md → «Port reminder (mandatory)».
- No build step; opens as a static file.
- The Figma **decorative dots are still hidden**, so per-section `get_node` reads
  come back small (hero ≈ 23 KB) — and the page now **reconstructs** the grid in CSS
  instead of reading it (see «Фоновая сетка точек вернулась»). Reading the **whole
  `Desktop` frame is still ~11.6 MB**, and reading a **whole page** is worse: both
  `get_document` and `get_node({nodeId: <page>})` now **kill the bridge** («wrote more
  than 16 MiB … without a message boundary»). Keep to individual `TV - …` frames and
  `save_screenshots`.
- The **footer is `TV - footer` = `2579:81803`**, nested inside
  **`TV - вопросы` (`2579:68357`)** — it is *not* a child of the desktop frame
  `2579:4658`, so search there first when it «disappears». Its three social icons
  and the bloom ellipse are `2579:87389` / `2579:87387` / `2579:87384` and
  `2579:81804`.
- `.figma-cache/` holds design/build screenshots during development; it is
  git-ignored.
