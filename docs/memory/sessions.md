# Sessions — live registry

Single source of truth for **who is working where**. Rules:
[ADR 0004](../decisions/0004-multi-agent-workflow.md).

Read this before you start; **update it when you start and when you stop.**

**Integrator:** the session working in the `main` checkout (currently S1). Any
session that has not been told it is the integrator is an **agent**.

## Active

| Session | Role | Branch | Worktree | Port | Owns | Since | Status |
|---------|------|--------|----------|------|------|-------|--------|
| S1 | integrator | `main` | `…/html/context_landing5` | 5173 | integration; shared memory; `index.html` + `assets/css/styles.css` + `assets/js/main.js` | 20:33 | active |
| S2 | agent | `agent/anim-demo` | `…/T/opencode/wt-context5-anim-demo` | 5174 | `demo/`, animations | 19:00 | active |

> S2 migrated off the `main` tree on 2026-12-19 ~20:48 onto `agent/anim-demo`
> (worktree `…/T/opencode/wt-context5-anim-demo`, port 5174). Its earlier edits to
> `state.md` / `open-questions.md` are still **uncommitted on `main`** — left for
> the integrator to fold. Confirm the session names/ports.

## Retired / other

| Branch | Worktree | Port | Note |
|--------|----------|------|------|
| `fork/visual-fixes` @ `8cf4e0d` | `…/T/opencode/wt-context5` | 5189 | stale snapshot (19:01), already merged into `main`. **Worktree removed and branch deleted 2026-12-19** — port 5189 free again. |

Ports **54621** (`context_landing4`) and **8760** (`synth2`) belong to other
projects — not this repo.

## How to register

1. **Worktree + branch:**
   `git worktree add <path> -b agent/<name>-<topic> main` (or the
   `opencode worktree_create` tool), then work from that directory.
2. **Port:** take the first free one from `5173` up and serve the tree there —
   ```sh
   for p in $(seq 5173 5190); do lsof -i :$p >/dev/null 2>&1 || { echo $p; break; }; done
   python3 -m http.server <port>
   ```
3. **Register:** add a row to the **Active** table above.
4. **Finish:** move your row to **Retired**, tell the integrator — it folds your
   log into `state.md` and merges the branch. **Always end by naming the preview
   port** from your row (e.g. «Превью: http://localhost:5173») — mandatory for
   every session, so the user always knows where to look.

## Claiming files

`index.html`, `assets/css/styles.css`, `assets/js/main.js` — **one owner at a
time**: put the file names in your row's *Owns* cell before you edit them.

The shared memory files — `state.md`, `design-notes.md`, `open-questions.md` and
`../decisions/README.md` — are **integrator-only**. Until they are merged, an
agent's findings live in its own log below.

## Session logs

Each session appends to **its own** subsection; never edit another session's.

### S1 — integrator

**Branch:** `main` · **Worktree:** `…/html/context_landing5` · **Port:** 5173

- **Anchor landing (nav → block), 2026-12-19 ~21:00.** User: «при переходе по
  панельке навигации страница останавливается выше, чем сам блок». Measured first
  (headless Chrome over CDP, cache off): every nav link landed the target 96px
  below the viewport top while the nav pill's bottom edge is at 63px, so a 33px
  slice of the previous section stayed above the block — and «Преимущества» /
  «Как работает» landed with their pinned panel 96px down instead of flush, i.e.
  the pinned frame jumped up on the first scroll.
  - **Decision** (user: «full screen for the pinned sections»; then, after round 2,
    «пусть экран = экран»): ADR **0005**. A **design section**
    (`.section--dark/light/black`) now lands **flush at 0** — it *is* the screen and
    its own top padding keeps the label clear of the nav — so nothing of the
    previous block is left above it. `--anchor-offset` survives only for targets
    that are not a padded section (the contact card, 30px top padding) and is
    derived from the nav: `calc(var(--nav-top) + var(--nav-h) + 1px)` (new
    `--nav-top` token ⇒ 64px; 58px below 780px). `main.js` reads the resolved
    `scroll-margin-top` off the **target** (parsing the `calc()` token gave `NaN`
    ⇒ a 0px landing — caught during verification) and the pinned "already here"
    test is now `r.top <= 1 && r.bottom >= innerHeight - 2`.
  - **Round 2:** the first cut (64px for every anchor) still showed the previous
    frame above «Вопросы» — measured `howBottom = 64` at the `#faq` landing — hence
    the flush rule above.
  - **Files:** `assets/css/styles.css`, `assets/js/main.js` (both claimed above),
    new `docs/decisions/0005-anchor-landing-offsets.md`, `docs/decisions/README.md`,
    `docs/memory/state.md` (this log folded in).
  - **Checks:** no console errors / page errors; **sections land flush at 0**
    («О нас», «Преимущества», «Вопросы») with `elementsFromPoint(y=3)` returning the
    section itself — nothing of the previous block above; «Преимущества» panel at
    `top: 0`; «Контакты» at 64px (58px at 390×844), heading clear of the pill;
    footer `#how` from the page bottom lands flush at 0 on `01/05`; a repeat click
    inside the runway is a no-op; a step click still jumps to `04/`.
    Screenshots of all four landings in the session tmp dir.
  - **Committed** on the user's go-ahead («коммить и погнали в мастер») as
    `8564fa9` — anchor work only. (A first attempt accidentally swept in the
    card CSS; amended so `main` stayed consistent — see the card entry below.)
    S2's `demo/` (untracked in its own worktree) is **not** part of it.
  - Found while testing (pre-existing, reproduced on HEAD, left for a separate
    fix): a **cold** load of a URL that already has a `#fragment` lands wrong —
    the browser scrolls before the runways/fonts settle. Recorded in `state.md`.
- **Still open from the previous session:** S2's earlier edits to `state.md` /
  `open-questions.md` (animation log, question #15) were already in `state.md` and
  are left in place; S2 keeps working in its own worktree (`demo/` only).
- **Card text alignment, 2026-12-19 ~21:30.** User: «в «Преимуществах» и «Как
  работает» текст отличается по выравниванию от макета» → «всё, как в макете».
  Measured both cards against `.figma-cache/d-adv1.png` / `d-how.png` (1280).
  - Description now top-aligns with the first list item (was vertically centred);
    «Преимущества» uses a new `.card__body` sub-grid, «Как работает» just
    `align-items: start`.
  - «Преимущества» column gap → 96px at 1280 (`clamp(24px, 7.5vw, 96px)`) so the
    `01/–04/` list sits where the design has it (label x≈456 vs design 452).
  - List pitch: advantage tabs 44px (10px gap), steps 34px (no gap); `.tab`
    gap 20px, line-height 1.32.
  - `@media (max-width:1024px) .card__body { display: contents }` restores the
    stacked mobile layout.
  - **Files:** `index.html`, `assets/css/styles.css` (both mine). **Checks:** CDP
    headless, cache off, 0 console errors, 1280×720 + 390×844; columns within
    ~4px of the design.
  - **Committed** on the user's go-ahead («да, закоммитить») — the commit right
    after the anchor one (`8564fa9`).

### S2 — animations

**Branch:** `agent/anim-demo` · **Worktree:** `…/T/opencode/wt-context5-anim-demo` · **Port:** 5174

Scope: the dot-matrix **animations demo** (`demo/animations.html` + `demo/score-dots.js`).
Main page code (`index.html`, `assets/css`, `assets/js`) is **not** touched.

- **What it is.** A standalone playground to review/approve animations for the
  scoring tile **`adv-3`** before touching the page. Reconstructs the tile as an
  SVG dot-matrix from Figma (`2579:145821`, **416 dots**). Phases **intro A1–A4**,
  **idle B1–B5**; **outro C1–C4 are currently hidden** (user: «припрятано»).
- **User decisions so far.**
  - **Brightness only** — no animation may move geometry (no per-dot scale, no
    whole-tile scale/translate). Dots stay fixed; only opacity changes (+ the
    counter digits).
  - **Intro A1 approved** and now uses **B5's mechanic**: counter + arc fill
    **proportionally** to the value, same soft front. **Ceiling is 650** (`0 → 650`,
    650 = the whole arc) — done and verified on this branch (2026-12-19).
  - **Постоянная = конец интро (user, 2026-12-19).** New idle **B0 · стоп-кадр**
    (default): holds the intro's end — number + full arc at the current value.
    Added a live field **«Значение интро»** (`#value`, default 650) that edits the
    number **at any moment**: it is the intro ceiling, the resting frame, and the
    scale top (A1, B0, B5 and the static/reset frame all read `state.value`).
    Changing it snaps the tile to the new stop-frame instantly.
  - **Idle B** (B1–B5) to be chosen later; resting default is now **B0**
    (stop-frame = end of intro), superseding the old «200» static value.
  - Gauge order starts at the arc's **bottom-left corner** (`orderAlongArc`).
- **Checks (headless Chrome, CDP, cache disabled):** no console errors; all phase
  variants run; `dotMoved = 0` everywhere (freeze probe); A1 counts `0 → value`,
  fills proportionally and settles at the full arc (62/62); the value field edits
  the number live and B5's max follows it; QA harness 19/19.
- **Extended to the other 8 tiles (2026-12-19 ~21:10).** New page `demo/tiles.html`
  + `demo/tiles-data.js` covers **adv-1, adv-2, adv-4** and **step-1…step-5**.
  Data comes from Figma by **SVG export** (`figma-bridge.save_screenshots`, format
  `SVG`) of each tile frame — exact `<circle>`/`<rect>`/`<path>` vectors, parsed
  into `window.CONTEXT_TILES_EXTRA` (dots `cx,cy,r[,fill-opacity]`; step labels kept
  as raw SVG paths). `adv-3` stays on its own approved page `animations.html`.
  - adv tiles: 200×200 frame, radius 30, **416 dots**. step tiles: 256×256 frame in
    a 262×264 viewBox (bg rect at `3,8`), **1000–1259 dots**; their grid dots are
    `fill-opacity 0.7`; step-1/step-5 carry the vector labels «[ ВСТАВЬТЕ ТЕЗИС ]» /
    «[ ПОЛУЧИТЕ ВЫВОД ]».
  - Variants: intro **A1–A4**, idle **B0–B4** (no counter — these tiles have no
    number). Outro C stays hidden / omitted here too.
  - **Checks (headless Chrome, CDP, cache off):** no console errors; per-tile dot
    counts match the vectors; `dotMoved = 0` on every idle; rendered tiles match the
    reference PNGs (adv-1/2/4, step-1…step-5).
- **Закреплено по плиткам + новый A5 (user, 2026-12-19 ~21:35).**
  - **adv-1** и **adv-2** — **A1 · B4** (пульс ядра); **adv-4** — **A5 · B4**;
    **step-1** — **A4 · B4**. Picked as each tile's default (a green «закреплено»
    chip in the caption); step-2…step-5 still start on A1 · B0.
  - **New intro `A5 · сборка слева направо`** — dots appear column by column with a
    crisp left→right front (delay ∝ normalized `x`). Added for **adv-4**.
  - **`A4` is now tile-aware:** when the pattern's features fall into ≤8 clean rows
    (only **step-1**: 6 rows) they animate as **one continuous top→bottom sequence**
    — measured uniform **78 ms** row step straight across the top/bottom gap, no
    «two halves» pause; other tiles keep the index stagger.
  - **Checks:** no console errors; `A5` delay↔`cx` correlation **0.998** (strict
    left→right); no animation-induced geometry change (the one transformed element
    is step-1's static label rect `translate(52 122)` from the design); mid-flight
    frames confirm the fronts (session tmp dir).
- **Раунд 3 (user, 2026-12-19 ~22:05).**
  - **step-1 → `A1 · B4`** (было A4 · B4).
  - **Группа adv зафиксирована целиком** (adv-1/2 — A1·B4; adv-4 — A5·B4). У **adv-3**
    (своя страница `animations.html`) утверждено интро A1; его «постоянная» —
    единственный незакрытый пункт группы.
  - **Новый интро `A6 · циферблат`** для **step-2** (закреплено **`A6 · B4`**):
    быстро (280 мс) проявляется стрелка на 6 часах → полный оборот 360° по часовой
    (1900 мс) со следом-кометой → доводка к кадру дизайна (440 мс), стрелка снова на
    6 часах. Центр циферблата — центр плитки; след 62°, пройденное поле 0.32, мягкий
    передний край 10°. **Только яркость** (rAF пишет `opacity` точкам).
  - **Правка надёжности:** переход интро → постоянная теперь всегда чистит inline-стили
    (`clearInline()` перед `idleStart()`), поэтому кадр дизайна восстанавливается, даже
    если финальный rAF-кадр не успел (в headless так иногда бывало).
  - **Checks:** без ошибок консоли; A6 — 1228 точек, после интро `inlineLeft = 0`
    (дизайн восстановлен) и `transform` не появляется; A5 corr 0.998; строки A4 у step-1
    по-прежнему ровно 78 мс; заморозка — «трансформированные» элементы только статические
    подписи (≤1 на плитку, не меняется между вариантами).
- **Open question #15** in `open-questions.md` is the long form; the integrator
  folds this log there on merge.
- **Next:** user reviews the locked pairs and `A6 · циферблат` on `demo/tiles.html`
  (port **5174**); open — **step-3…step-5** and **adv-3's idle**; roll-out to `main.js`
  (with `prefers-reduced-motion`) only after approval. Still open: the **650** default
  on the scoring demo.

_(This log is S2's own; the integrator moves relevant bits into `state.md` on merge.)_
