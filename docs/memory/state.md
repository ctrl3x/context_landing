# State

_Last updated: 2026-12-19_

## Current status

✅ Initial **full version** of the landing is in place and has been **corrected
against the design** — all sections of the Figma file «СП_» render correctly at
desktop (1280) and mobile (414), with the brand, labels, ratings and wordmark
matching the design.

Nothing has been committed for this correction pass — the first commit
(`2e581e6`) is in place; the new work is uncommitted. **Awaiting the user's
go-ahead to commit.**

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
    the current step, no scroll); from elsewhere it lands on `01/`. The check uses
    the anchor offset (`--anchor-offset`, 96px), so it holds right after an anchor
    landing too. (Chrome reports `scroll-padding-top` as `auto`, so the token is
    read directly with a `scroll-padding-top` fallback.)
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
  - Each phase has 4 variants: **intro** A1 «набор по шкале» (gauge fills along
    the arc + counter 0→200), A2 «волна», A3 «сборка», A4 «проявление»;
    **idle** B1 «дыхание», B2 «мерцание точек», B3 «блик», B4 «пульс ядра»,
    B5 «шкала 0 ⇄ 600» (default — value runs 0 → 600 → 0, arc fills
    proportionally, 600 = the whole arc = π; ~12 s round trip so the digits
    don't race). The scale starts at the arc's
    bottom-left corner: the gauge dots are ordered by angle from the arc's
    fitted circle (`orderAlongArc`, index 0 = the lower-left end),
    and while **B5** runs the value is 0…600; switching to any other idle
    (B1–B4) restores the static design state («200» + full arc);
    **outro** C1 «обратная волна», C2 «схлопывание», C3 «затухание», C4 «сдвиг».
  - Controls: play cycle / isolated phases, «следующий элемент» with the seam mode
    **последовательно / с перекрытием**, speed 0.25×–1×, zoom 200/280/360, PNG
    overlay for fidelity, reset. «Следующий элемент» is a neutral placeholder tile
    (scope is the scoring tile only) so the outro→intro seam can be judged.
  - Verified with headless Chrome (CDP): **no console errors**, all 12 phase
    variants + all actions run cleanly (B2 = 315 dot animations, B4 = 63, A1 = 417);
    intro builds up on cue (mid-frame shows «199» counting toward «200»); layout
    checked at desktop and ~390px. Screenshots in the session tmp dir.
  - Awaiting per-variant approval (recorded as open question #15).
- **Nav anchor landing fix (this session)** — the header offset was written as
  `section[id] { scroll-margin-top: 96px }`, so it only applied to `<section>`
  targets. The «Контакты» link points at the contact card, which is an `<aside>`,
  so it had no offset and the card slid up under the fixed nav (landed at ~0–73px
  instead of 96px) — i.e. the nav «navigated a bit higher than it should».
  The offset is now the token `--anchor-offset: 96px` (= nav bottom ≈63px + 33px
  clearance) applied as `[id] { scroll-margin-top: var(--anchor-offset) }`, which
  covers **every** anchor target (sections, the contact card `<aside>`, `#main`,
  `#top`, footer links). `scroll-margin` on the target is deliberate: unlike
  `scroll-padding` on the scroller it applies whichever element ends up scrolling
  (`body { overflow-x: hidden }` can make `body` the scroller in WebKit).
- **Nav click on a pinned section did nothing (this session)** — `main.js` has a
  capture-time click handler that stops a click from re-entering a pinned
  (scrollytelling) section you are already standing on. Its «already arrived»
  test was `r.top <= pad + 1 && r.bottom >= innerHeight - 2`. `r.top` is
  unbounded below, so the test also matched **every** position at or past the
  section start while the section's bottom was still below the fold — clicking
  «Преимущества»/«Как работает сервис» from inside the runway (y ≈ 1503…3522)
  was silently swallowed. Now it requires actually being at the start,
  `Math.abs(r.top - pad) <= 2`, and the offset is read from the `--anchor-offset`
  token via a new `anchorOffset()` helper (previously it read
  `scroll-padding-top`, which no longer exists).
  Verified with real CDP mouse events, cache disabled: 20/20 nav clicks
  (4 links × 5 start positions 0 / 1500 / 3000 / 6000 / bottom) land with the
  target exactly 96px below the viewport top, the footer `#how` link works from
  the bottom, re-clicking an already-arrived pinned section is a true no-op, and
  the console stays clean — at 1280×800, 1440×900 (scrollytelling on) and 414×896.

## Next (suggested)

1. **Review the animations demo** (`demo/animations.html`) and approve a variant
   per phase (e.g. «A2 / B5 / C3»); then roll the scoring choreography into
   `assets/js` behind `prefers-reduced-motion` and extend it to the other tiles
   (`adv-1…4`, `step-1…5`).
2. Tune the scrollytelling feel on real hardware: the per-step scroll length
   (`--scrolly-step`, default `80svh`) and the enable thresholds (width ≥ 1000px
   + both cards fitting the viewport). Consider a visible "01/04" progress hint.
3. Confirm the open questions (FAQ answers Q2–Q5, testimonial-grid adaptation,
   low-contrast label/nav text, form target).
4. Optional: self-host webfonts; fine-tune spacing against per-section paddings.
5. Then commit (on user instruction).

## Notes / constraints

- **Do not commit** until the user explicitly says so.
- No build step; opens as a static file.
- The Figma **decorative dots are now hidden**, so per-section `get_node` reads
  come back small (hero ≈ 23 KB). Reading the **whole `Desktop` frame is still
  ~11.6 MB** and will trip the 16 MiB bridge limit — keep to individual
  `TV - …` frames and `save_screenshots`.
- `.figma-cache/` holds design/build screenshots during development; it is
  git-ignored.
