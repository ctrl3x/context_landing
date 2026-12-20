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

> S2 migrated off the `main` tree on 2026-12-19 ~20:48 onto `agent/anim-demo`
> (worktree `…/T/opencode/wt-context5-anim-demo`, port 5174). Its earlier edits to
> `state.md` / `open-questions.md` have since been folded into those files.
>
> **Merge (2026-12-19 ~23:45).** The simple-tiles roll-out (`agent/anim-demo`,
> commits `6bdccf5` «плитки: точечные анимации — движок, данные и подключение» +
> `ed14d98` «демо: площадка для согласования анимаций плиток») is merged into
> `main` as **`e0f1b55`** — at the **user's explicit request** («коммить что есть и
> тяни в мейн»); normally the integrator performs this step. The branch was first
> rebased onto the then-current `main` (25 commits behind) and re-verified there.
> S2's worktree/branch are **kept** for the follow-up (adv-3 scout/counter and the
> step-3 planet), so port **5174** stays taken.

> **Передача S2 → S1 (интегратору), 2026-12-20.** Ветка `agent/anim-demo`
> (worktree `…/T/opencode/wt-context5-anim-demo`, порт **5174**) готова к мержу.
> Коммиты поверх `844c943`: `bcb27aa` «плитки: adv-3, step-3, правка интро
> «поиск» и step-4 (A7·B5)» + этот коммит с реестром. **Ветка отстала от `main`
> на 0 коммитов** (`git rev-list --left-right --count main...agent/anim-demo` =
> `0 1` на момент передачи) — конфликтов не ждём, но перепроверьте ребейз.
> Что вливается: `assets/js/tile-anim.js`, `assets/js/tiles-data.js`,
> `docs/decisions/0006-dot-matrix-tile-animations.md`, `demo/step4.html`
> (новая демо-страница), лог/реестр в этом файле. `index.html`, `styles.css`,
> `main.js` **не тронуты** — интеграционные правки, если нужны, за S1.
> Перед мержем: `node --check assets/js/tile-anim.js` и прогон по чек-листу из
> лога S2 (`verify-step4-full.mjs`: десктоп / 390 / `file://` /
> reduced-motion — 0 ошибок). После мержа — сложить лог S2 в `state.md`,
> добавить строку про ADR 0006 в `docs/decisions/README.md`, обновить таблицу
> пар `A·B` в `state.md` (step-4 → `A7·B5`, статичных больше нет) и решить
> судьбу ворктри/порта 5174 (S2 готов снять — отдельной задачи в ветке нет).
> Превью для проверки: **http://localhost:5174** (главная) и
> **http://localhost:5174/demo/step4.html** (выбор вариантов step-4).

## Retired / other

| Branch | Worktree | Port | Note |
|--------|----------|------|------|
| `fork/visual-fixes` @ `8cf4e0d` | `…/T/opencode/wt-context5` | 5189 | stale snapshot (19:01), already merged into `main`. **Worktree removed and branch deleted 2026-12-19** — port 5189 free again. |
| `agent/typewriter-hero` @ `5a1e53e` | `…/T/opencode/wt-context5-typewriter` | 5175 | hero-слоган: печать с кареткой. **Мерж в `main` — `fa1b360`** (2026-12-19), см. `state.md` → «Hero-слоган: печать с кареткой». Ветка влита и удалена, worktree снят — порт **5175** свободен. |
| `agent/hero-cta` @ `1983ef7` | `…/T/opencode/wt-context5-hero-cta` | 5176 | CTA «Проверить утверждение» по макету (узел `2579:169643`): белый диск с вырезанной стрелкой, обводка `#fff`, 18px. **Мерж в `main` — `d93ba29`** (2026-12-19), см. `state.md` → «Hero CTA по макету». Ветка влита и удалена, worktree снят — порт **5176** свободен. |
| `agent/dots-background` @ `c1bc000` | `…/T/opencode/wt-context5-dots` | 5175 | фоновая сетка точек: восстановлена как одна тайловая `radial-gradient` (шаг 14px, white 16 %/black 6 %) на hero / О нас / Преимущества / Как работает / Вопросы / футер — см. `state.md` → «Фоновая сетка точек вернулась». **Мерж в `main` — `edf8ed9`** (2026-12-19). Ветка влита и удалена, worktree снят — порт **5175** свободен. |
| `agent/anim-demo` @ `6dc6755` | `…/T/opencode/wt-context5-anim-demo` | 5174 | точечные анимации плиток: 7 «простых» влиты ранее (**`e0f1b55`**), спец-плитки **adv-3** `A1·B2`, **step-3** `A1·P4`, **step-4** `A7·B5` + ADR 0006 влиты **`6c3a8ac`** (2026-12-20); все 9 плиток анимированы. Ветка влита и удалена, worktree снят — порт **5174** свободен. |
| `agent/mobile-nav` @ `a71802b` | `…/T/opencode/wt-context5-mobile-nav` | 5175 | мобильная навигация: при ≤780px строка ссылок свёрнута под кнопку-«меню» (узел Figma `2579:202424`, `[ ] │ 2×3 точки`) + выпадающая панель; см. `state.md` → «Мобильная навигация». **Мерж в `main` — `0200984`** (2026-12-20). Ветка влита и удалена, worktree снят — порт **5175** свободен. |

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
- **Footer brought back to the design, 2026-12-19 ~22:15.** User: «футтер не
  соответствует разметке» → scope «всё сразу — прогнать футер по макету».
  - **Located the real node:** `TV - footer` = **`2579:81803`** inside `TV - вопросы`
    (`2579:68357`), 1280×350 — it is **not** one of the 13 children of the desktop
    frame `2579:4658` (that is why earlier passes missed it).
  - **Socials rebuilt from the exact Figma vectors** (`get_screenshot` SVG:
    Telegram `2579:87389`, VK monogram `2579:87387`, sparkle `2579:87384`) — white
    shapes whose glyph is a **cut-out**, replacing the old «white tile + `VK` text»
    placeholders; gap 18 → **30px**, right edge now 1198 (= design).
  - **Background = `Ellipse 269`** (`2579:81804`): 1153×709 ellipse centred at
    50 % / 110.6 %, vertical gradient `#7d818a` → `#fff` (33.17 %) → `#fd3d01`, 50 %
    opacity, **64.8px** layer blur. Now implemented faithfully as `.footer::before`
    (`border-radius: 50%` + `filter: blur()`), replacing the flat radial guess.
  - Content box narrowed to the footer's own **82px** inset
    (`clamp(20px, 6.4vw, 82px)`); `padding-top` 64 → ~50px; footer height 322 → **350**
    (= design). Tokens recorded in `design-notes.md`.
  - **Checks** (headless CDP, cache off): **0 console errors**, no horizontal
    overflow at 1280 / 1024 / 768 / 390 / 360; at 1280 social gap 30px, footer h=350,
    socials right edge 1198, `[` ink x=82; background column profiles match
    `.figma-cache/z-design-footer-real.png` within **1–2 levels** (`px.mjs`/`col.mjs`
    scans in the session tmp dir).
  - **Note:** the reference render carries a ~6-level darker band across the links
    row; the links frame `2579:87391` has **no fill**, so that band is an artifact of
    the render, not a design element — nothing was added for it.
  - **Files:** `index.html`, `assets/css/styles.css` (both mine). **Committed** as
    `465f730` («футер по макету…»), 2026-12-19 22:02 — this log entry was pending.
- **«03 → 04 прыжок по вёрстке», 2026-12-19 ~22:40.** User: «03-04 прыжок по верстке».
  - **Причина (измерено: CDP, кэш off).** В `#advantages` блок `.card__body`
    (список + описание) центрируется по 200px иллюстрации, а его высота зависела
    от активного шага: на `04/` описание становится длиннее списка, поэтому весь
    блок — и список, и текст — поднимался на **~9px**. Усугублял `line-height: 1.5`
    у описания, тогда как в макете **125.4 %** (`styles.lineHeight` узла
    `2579:122001`), т.е. текст шага 04/ занимал 7 строк / 189px.
  - **Правки** (`assets/css/styles.css`, мои): `1.` `.card__text { line-height: 1.25 }`
    — как в макете; `2.` `@media (min-width: 1025px) .card--adv .card__body >
    .card__text { height: 0 }` — высоту блока всегда задаёт список (в макете
    карточку держит иллюстрация, а описание лежит сверху вровень со списком);
    `3.` в стопке ≤1024, пока секция закреплена (`.is-scrolly`), описанию
    зарезервирована высота самого длинного шага (`5em` = adv 04/, `6em` = how 05/),
    иначе карточка росла и вместе с заголовком уезжал весь экран на ~20px.
  - **Проверка** (headless CDP, кэш off, **0 ошибок консоли**): дорожка секции
    стабильна (`textTop` не меняется ни на одном шаге) в `#advantages` и `#how` на
    ширинах **900 / 1000 / 1024 / 1025 / 1080 / 1200 / 1280 / 1440 / 1512**;
    совпадение с макетом не пострадало (колонки в пределах +4px от макета, шаг
    строк описания 21–24px как в кадре `d-adv1.png`); мобильные 390 / 360 —
    стопка как была, горизонтального переполнения нет.
  - **Файл:** `assets/css/styles.css`. **Закоммичено** — `34ffc86`.
- **Бег отзывов ×1.5, 2026-12-19 ~22:10.** User: «ускорь в полтора раза скорость
  бега комментариев на «для кого»».
  - **Правка** (`assets/css/styles.css`, мой): длительность петли вынесена в
    `--rail-duration: 42.6667s` (**64s / 1.5**) — было `64s`; фаза обеих дорожек
    сохранена долей цикла (`calc(var(--rail-duration) * -0.28125)` = −12s и
    `* -0.4375` = −18.7s вместо −18s / −28s), поэтому взаимный сдвиг рядов
    остался тем же — ускорился только бег, а не раскладка.
  - **Проверка** (headless CDP, кэш off, **0 ошибок консоли**), 1280×800:
    измеренный по `matrix` бег **33.15 px/s** против 22.1 px/s при 64s ⇒ **1.499×**,
    длина петли из движения **42.72s** (заявлено 42.6667s), дорожки ±совпадают;
    `prefers-reduced-motion` (`.rail { animation: none }`) не тронут.
  - **Закоммичено** — `ae8201c`.
- **Пауза только у наведённой линии, 2026-12-19 ~22:20.** User: «наведение пусть
  останавливает только одну линию».
  - **Правка** (`assets/css/styles.css`, мой): вместо
    `.who__rails:hover .rail { animation-play-state: paused }` (замирали оба ряда) —
    `.rail:hover, .rail:focus-within` ⇒ встаёт только та дорожка, на которой курсор.
  - **Проверка** (headless CDP, `Input.dispatchMouseEvent`, кэш off, **0 ошибок
    консоли**), 1280×800: без наведения `running/running`; курсор на верхнем ряду —
    `rail--a` paused (сдвиг 0 за 1.5s), `rail--b` едет (−49.8px); курсор на нижнем —
    зеркально (`rail--a` +49.8px, `rail--b` 0); в 20px зазоре между рядами обе снова
    едут. `:focus-within` оставлен про запас — фокусируемых элементов в карточках нет,
    клавиатурной паузы не было и раньше. **Закоммичено** — `ae8201c`.
- **Ещё ×2 (итого ×3), 2026-12-19 ~22:30.** User: «ускорь ещё в 2 раза».
  - **Правка** (`assets/css/styles.css`, мой): `--rail-duration` 42.6667s →
    **21.3333s** (= 64s / 3). Фазы-доли цикла не менялись, поэтому сдвиг рядов и
    кадр те же.
  - **Проверка** (headless CDP, кэш off, **0 ошибок консоли**), 1280×800: бег
    **66.32 px/s** (было 33.15 при 42.6667s, 22.1 при 64s) ⇒ **×2 к прошлому шагу,
    ×3 к исходному**; петля из движения **21.35s**; пауза на hover — по-прежнему
    ровно на наведённой линии (0 px за 1.5s против 99.6 px у второй). **Закоммичено** — `ae8201c`.
- **Передача роли интегратора + hero CTA, 2026-12-19 ~22:45 (новая сессия).**
  Интеграторскую роль в `main` приняла **новая** сессия (прошлая закрыла мерж
  слогана `fa1b360`, строку S3 и ушла). По команде пользователя («стань
  интегратором, возьми MR у сессии „Проверить утверждение“») влита ветка
  **`agent/hero-cta`** (`1983ef7`, S4) — мерж-коммит **`d93ba29`**.
  - **Конфликт** был только в `sessions.md` (реестр) — разрешён вручную: сохранены
    обе секции логов (S3 и S4); код (`index.html`, `styles.css`) слился сам —
    участки CTA и слогана не пересекаются.
  - **Перепроверено до коммита** (headless CDP, кэш off, **0 ошибок консоли**):
    10 ширин 360→1512 (CTA всегда 46px, кегль 14→18px, горизонтального переполнения
    нет); на 1280 обводка `#fff`, диск `#fff`, **прорезь стрелки = фон секции**
    `(125,129,138)`; «Отправить» `137×38`, кегль 14 — не тронут; слоган-печатник
    `0→43`, `fieldH/fieldY` постоянны. Скриншот `cta-merged-1280.png`.
  - **Уборка:** worktree `wt-context5-hero-cta` снят, ветка `agent/hero-cta`
    удалена, порт **5176** освобождён. Строка S4 закрыта; токены CTA — в
    `design-notes.md`, раздел — в `state.md`.
  - **Примечание:** незакоммиченную правку лога S2 в `sessions.md` (прошлый
    интегратор оставил её как чужую) вернул через `git stash` — на месте, в
    коммиты не вошла.
- **Hero CTA: свайп «сдвинь, чтобы начать», 2026-12-19 ~22:50 (эта сессия, `main`).**
  User: «пусть стрелочку на "проверить утверждение" можно будет свайпнуть» →
  выбран режим «слайдер сдвинь, чтобы начать».
  - **Что сделано:** белый диск со стрелкой стал **thumb** — тянется вправо до
    правого капа, при дотягивании срабатывает тот же переход к «Преимуществам»
    (штатный in-page glide), иначе пружиной возвращается. Подпись `.hero__cta-label`
    обрезается `clip-path` по правому краю диска, поэтому текст не просвечивает
    сквозь вырез стрелки. Кадр покоя не изменился (диск 4px, подпись 54px, правый
    отступ 18px, CTA 298.8×46). Мышь + палец (pointer events + capture;
    `touch-action: pan-y` на пилюле). Порог 4px — обычный клик не задет.
  - **Файлы:** `index.html`, `assets/css/styles.css`, `assets/js/main.js` (все мои).
  - **Проверка** (headless CDP, кэш off, **0 ошибок консоли**): покой @1280 совпал
    с макетом; неполный свайп (+70) → `translateX(70)`/`clip inset 58px`, откат в 0,
    hash пуст; полный свайп → hash `#advantages`, `scrollY 1626`, откат диска;
    обычный клик без движения → тоже `#advantages`/`scrollY 1626`; **360/390** —
    CTA 248.4×46, диск 4px, подпись 54px, без переполнения, 0 ошибок. Скриншоты
    `rest.png` / `middrag.png`. Полное описание — `state.md` → «Hero CTA: свайп…».
  - **Не закоммичено** (коммит — только по прямой просьбе).
- **Влита `agent/anim-demo` (спец-плитки), 2026-12-20 (эта сессия интегратора).**
  По команде пользователя («влей ветку») влита ветка S2 **`agent/anim-demo`**
  (`6dc6755`: `bcb27aa` — adv-3 + step-3 + правка интро «поиск» + step-4 `A7·B5`,
  плюс коммит реестра) — мерж-коммит **`6c3a8ac`**, **конфликтов нет** (ветка
  отстала от `main` на 0 коммитов).
  - **Перепроверено на объединённом дереве** (headless CDP, кэш off): `node --check`
    всех JS; своим компактным чеком (`tiles-merged-check.mjs` + `tiles-op.mjs`;
    полный скрипт S2 `verify-step4-full.mjs` не переиспользован — он целился в уже
    снятый ворктри и зависал на своей мобильной секции) — движок включён, **9
    плиток**; вкладки adv/how отдают SVG с ожидаемым числом точек; **step-4/B5
    реально бежит** (77 точек меняют яркость за 700 мс, Δ до 0.448), **step-3/P4**
    качает геометрию, «простые» плитки — на WAAPI; step-4 замирает ровно вне кадра;
    `prefers-reduced-motion` → движок выключен, показан PNG `step-4.png`; `file://`
    — движок включён, 9 плиток, **0 ошибок консоли**. Пиксельные совпадения с
    макетом — по логу S2 (adv-3 vs демо **0.478/255**, step-3 vs `step-3.png`
    **0.33/255**, качание точки **36.46 px** против `2·R·sin10° = 36.47`).
  - **Память:** лог S2 сложен в `state.md` → «Точечные анимации плиток — спец-плитки»,
    в `docs/decisions/README.md` добавлен **ADR 0006**, таблица пар обновлена
    (step-4 `A7·B5`, статичных больше нет), «Next» поправлен.
  - **Уборка:** ветка `agent/anim-demo` удалена, worktree снят, порт **5174** освобождён.
- **Влита `agent/mobile-nav` (мобильное меню), 2026-12-20 (эта сессия интегратора).**
  По команде пользователя («притяни в мейн новую версию навигашки на мобилке») работа
  S6 лежала в её ворктри **незакоммиченной**; интегратор закоммитил её на ветке
  (**`a71802b`**) и влил: **`agent/mobile-nav` → `main`, мерж-коммит `0200984`**.
  - **Конфликт** ровно один — `docs/memory/sessions.md` (в `main` строка S2 уже снята,
    ветка добавляла S2+S6): разрешён — строку S2 не возвращаем, строку S6 переносим
    в *Retired*. Код (`index.html`, `styles.css`, `main.js`) слился сам.
  - **Перепроверено на объединённом дереве** (headless CDP, кэш off, **0 ошибок
    консоли**): `nav-sweep.mjs` на **12 ширинах 320→1512** — 0 переполнения, бургер
    `flex` ≤780 / `none` ≥781; `nav-verify.mjs` — панель 190px внутри вьюпорта,
    закрытие по ссылке / Escape (фокус назад) / клику вне, тон `rgba(125,129,138,.6)`
    на светлом; десктоп 1280 не изменился.
  - **Память:** лог S6 сложен в `state.md` → «Мобильная навигация», токены — в
    `design-notes.md` → «Mobile nav menu»; правило «Nav pill» дополнено.
  - **Уборка:** ветка `agent/mobile-nav` удалена, worktree снят, порт **5175** освобождён.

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
- **step-3 · вращение планеты (user, 2026-12-19 ~22:05).** User: idle for step-3 must
  be *special* — «крутиться как 3-d модель планеты», asked for a few variants.
  New standalone page **`demo/step3.html`** (+ the shared `demo/tiles-data.js`),
  intro = the approved **A1**. The disc (centre ≈ (138, 135), **R ≈ 105**) is read as
  a sphere.
  - **P1 · меридианы / P2 · континенты / P3 · газовый гигант** — **brightness only**:
    each dot keeps its position, its opacity samples a rotating texture at
    `(lat, lon − phase)` with limb darkening. Seamless loop.
  - **P4 · 3D-планета** — *the chosen direction* (user picked P4 and asked to
    «добавь континенты на планету»). The design's own dots turned out to form a
    **ring**, not a disc, so rotating them as-is smears into arcs — therefore P4
    generates its **own dense globe**: a lat/lon dot lattice (~2400 dots) on the
    sphere, with back-side dots hidden, limb darkening + left side light, and
    **bright continents** (soft gaussian blobs in sphere coords, radius/opacity ∝
    landmass). The tile's ring/feature dots hide during P4; the tile's grey rect +
    fine background grid stay.
  - **Motion = swing, not spin (user, ~22:40):** «пусть крутится не на 360 градусов
    а 10 в одну плавно и 10 обратно плавно». So the longitude offset is
    `θ = 10°·sin(2π·t / period)` — a gentle ±10° oscillation (period selectable
    6/10/16 s), no full revolution; the loop is inherently seamless.
  - **No overlapping dots (user, ~22:55):** «пусть большие точки не накладываются
    друг на друга» / «давай ещё глобус при вращении чтобы не накладывались». The
    globe lattice uses **equal-area bands** (uniform in `sin φ`, 30 rows → uniform
    7-unit row spacing, no pole crowding) and each dot's radius is capped at
    `r ≤ 0.42·GRID·|cos λ|` (half the local projected neighbour spacing), so big
    continent dots can't touch their neighbours. A pairwise probe over **14 phases**
    of the swing reports **0 overlaps**. Follow-up «большие кружки ... не такими
    большими» → continent growth reduced (`r = 0.95 + 0.70·c·(0.5+0.5·depth)`,
    max ≈1.65 vs spacing 7) so the big landmass dots are smaller and clearly
    separate; continents still read via brightness. Follow-up «всё равно слишком
    большие» → added a **size control** «Точки» (0.35–1.0×, default 0.5×).
    Follow-up «ничего не меняется при переключении» → turned out the control only
    touched the globe, but the user was on **P4 without the globe** (tile rotation),
    so it now scales the **P4 tile dots** as well (`d.r0 · state.dotScale`) — the
    control works in both P4 modes. Follow-up «ставь „средние“ и убирай
    переключатель» → the size switcher removed; `dotScale` fixed at **0.65**
    («средние»), applied to both globe and P4 tile dots.
  - **Expressive horizon (user, «сделай горизонт глобуса чуть выразительнее»):**
    in the lattice the outermost (depth→0) dots collapse to zero radius (they crowd
    horizontally), so a bright rim can't come from the dot field. Added a **separate
    silhouette ring** for P4 — two thin ellipses at `R` (`stroke: url(#rimGrad)`,
    a left→right white gradient so the rim is brighter on the lit side, plus a
    faint inner glow). It's a *stroke*, not dots, so it doesn't affect the
    no-overlap guarantee (probe still 0 overlaps / worst gap +0.04). Latticed
    limb-darkening is now tunable via `TUNE` (`limbFloor 0.16`, `limbPow 0.60`).
    The ring is shown only while the globe is on (`paintGlobe`), hidden in
    P0–P3 and in P4-without-globe (`hideLattice`).
  - **Toggle «Глобус (P4)» kept, OFF by default (user, ~23:05):** the user asked to
    drop the toggle but chose «Глобус, но по умолчанию выключен», so it stays and
    starts **unchecked** — on load P4 rotates the tile's own ring (falls apart into
    arcs); ticking it switches to the generated globe. (Superseded the earlier
    "uncheck to see arcs" wording.)
  - **Checks (headless CDP, cache off):** no console errors; P0–P3 leave dot
    positions untouched (`cx` shift = 0), P4 shifts ~664 (tile dots) / ~1170 (globe);
    a globe dot's `cx` swings **36.4 px**, matching `2·R·sin 10° = 36.5`; brightness
    spread 0→1; overlap probe over 14 phases: **0 overlaps**, worst gap +0.04.
  - **Open:** P1–P3 kept only as alternative texture idles (they read weakly);
    the recommended answer is **P4**. Confirmed with the user that step-3 **may**
    move geometry (exception to the brightness-only rule).
- **Последний раунд: все плитки зафиксированы (user, 2026-12-19).** Decisions:
  - **step-5 → `A5 · B4`** (интро «сборка слева направо», как у adv-4).
  - **step-4 → `A0 · B0`** — «пока пусть будет статичным»: без интро, стоп-кадр.
    New engine option **`A0 · без интро`** (INTRO.A0 returns 0 → сразу статичный
    кадр) added to `tiles.html` + legend.
  - **adv-3 (скоринг, `animations.html`) → интро `A1 · набор по шкале`, постоянная
    `B2 · мерцание точек`** (было B0).
  - **Аутро C — не нужно**: остаётся скрытым (row `[hidden]`).
  - Итого закреплено: adv-1/2 `A1·B4`, adv-3 `A1·B2` (своя страница),
    adv-4 `A5·B4`, step-1 `A1·B4`, step-2 `A6·B4`, step-3 `A1·P4` (своя
    страница), step-4 `A0·B0`, step-5 `A5·B4`.
  - **Checks (headless CDP):** no console errors on `tiles.html`/`animations.html`;
    дефолты `step-4 A0·B0`, `step-5 A5·B4`, `adv-1 A1·B4`; `animations.html`
    intro `A1` + idle `B2`, аутро-ряд скрыт.
- **Роллаут в основной код (user: «сначала 7 простых, спец потом»).** Переноска
  утверждённых анимаций в страницу; adv-3 (каунтер+шкала) и step-3 (планета) в этот
  заход **не** входят — у них своя логика, отдельный заход.
  - **`assets/js/tiles-data.js`** (новый, ~120 KB) — только данные: точки 7 плиток
    (`adv-1/2/4`, `step-1/2/4/5`) в `window.CONTEXT_TILES`, формат `cx,cy,r[,op]`,
    плюс `vb`, `bg` и векторные подписи (`extra`) из макета. Сгенерировано из
    `demo/tiles-data.js` (`gen-tiles-data.mjs`), править — в источнике Figma.
  - **`assets/js/tile-anim.js`** (новый) — самодостаточный движок: строит SVG-плитку,
    библиотека интро `A0–A6` и постоянных `B0–B4` (только яркость), **таблица
    `CONFIG`** = единственное место «какая плитка что играет» (сейчас полностью
    совпадает с закреплённым: adv-1/2 `A1·B4`, adv-4 `A5·B4`, step-1 `A1·B4`,
    step-2 `A6·B4`, step-4 `A0·B0`, step-5 `A5·B4`). Плитки вне `CONFIG` (adv-3,
    step-3) остаются PNG. API: `ContextTiles.show(media, name, alt)` /
    `.restore(media)` / `.enabled` / `.supports(name)`.
  - **`assets/js/main.js`** — правка минимальная: в `DATA` у плиток добавлено поле
    `tile` (имя дотматрицы), а в `activate()` вместо `media.src = item.img` идёт
    `ContextTiles.show(...)`; PNG остаётся фолбэком (нет JS / `prefers-reduced-motion`
    / плитка не перенесена).
  - **`index.html`** — два `<script defer>` перед `main.js`. Разметку плиток не
    трогали: `img.card__img[data-media]` остаётся в DOM как фолбэк, SVG строится
    лениво в `.card__media` и переиспользует класс `card__img` (тот же бокс).
  - **Поведение/производительность:** SVG строится лениво и кэшируется на контейнер;
    анимация идёт только когда плитка в кадре (`IntersectionObserver`, порог 0.25),
    вне кадра — стоп; перезапуск интро только на реальной смене видимости (иначе
    дрожание порога мигало бы интро) или на явную смену плитки; при
    `prefers-reduced-motion: reduce` движок выключен и показывается PNG.
  - **Checks (headless CDP, кэш off, file://):**
    – **0 ошибок консоли** на десктопе (1440), в reduce-режиме и на мобиле (390).
    – плитка = SVG нужного размера (adv 200×200, step 256×258), число точек совпадает
      с данными (adv-1 416, step-1 1000, step-4 1136…); подпись step-1 на месте;
      постоянная реально двигает яркость (`getComputedStyle` меняется между кадрами).
    – step-4: **0 анимаций, все точки в полной непрозрачности** — действительно
      статичен; adv-3: SVG нет, показан PNG.
    – смена таба: `adv-1 → adv-3` показывает PNG, `adv-3 → adv-1` заново играет
      интро и уходит в постоянную; скролл-свип по всей странице включал/выключал
      анимацию по появлению карточек.
    – **Пиксельный диф SVG-кадра против PNG** (`demo/rollout-check.html`): средняя
      разница ≤ **0.94/255** на плитку, расхождение >24 — ≤1.1% пикселей (канты
      точек и штрихи подписей, субпиксельное AA). То есть картинка не «поехала».
    – скриншоты: `tileshots/prod-adv-card.png`, `prod-how-card.png`,
      `prod-mobile-adv-viewport.png`, `tileshots/rollout-diff-overlay.png`.
  - **Открыто/на подтверждение:** постоянная для **step-5** взята `B4` (как у adv-4);
    **adv-3** остаётся на `animations.html` (`A1·B2`, дефолт значения **650**);
    **step-3** (планета `P4`) — отдельный заход вместе с adv-3.
  - **Upstream-note:** `tile-anim.js` — отдельная копия логики демо-страниц
    (`tiles.html` знает ещё `A0–A6/B0–B4` и переключатель вариантов; `step3.html`
    и `animations.html` — спец-плитки). Если захочется единый источник, демо можно
    перевести на продакшн-движок, но это отдельная задача.
- **Open question #15** in `open-questions.md` is the long form; the integrator
  folds this log there on merge.
- **Влито в `main` — `e0f1b55` (2026-12-19 ~23:45), по прямой просьбе пользователя.**
  Перед мержем ветка перенесена на актуальный `main` (rebase на 25 коммитов вперёд),
  конфликтов не было (мои правки в `main.js`/`index.html` легли поверх CTA-свайпа,
  слогана, якорей и сетки точек); собранная страница перепроверена headless CDP —
  **0 ошибок консоли и 0 провалившихся запросов**, чужие фичи на месте, карточки
  анимируются (adv-1 416 точек/99 анимаций, step-1 1000/100), step-4 статичен,
  step-3 отдаёт PNG, горизонтального переполнения нет. Проверено и в ворктри
  (5174), и в основном дереве на 5173.
- **Перенос спец-плиток в движок: adv-3 + step-3 (2026-12-20 ~00:40).**
  Второй заход роллаута — обе «особые» плитки теперь живут в продакшн-движке,
  все **9 плиток страницы** анимируются (PNG остаётся фолбэком).
  - **adv-3 «скоринг» → `A1 · B2`.** В `tiles-data.js` добавлена запись
    `type:"score"`, `value:650`, 416 точек. В `tile-anim.js` — свой набор
    `SCORE_INTRO`/`SCORE_IDLE`: интро A1 набирает счётчик **0 → 650** и
    заливает дугу-шкалу пропорционально (мягкий фронт `GAUGE_W 0.12`), покой B2
    мерцает только фоновыми точками, дуга и число держатся. Число рисует
    **точечный шрифт 5×7** (в макете «200» — вектор; утверждённое отклонение:
    на покое прода показывает «650» — конец интро, полная дуга). Точки делятся
    по радиусу: `grid ≤0.5`, `texture`, `gauge ≥2`; порядок дуги — `orderAlongArc`
    (вписанная окружность, метод Каса).
  - **step-3 «данные» → интро `A1` + покой `P4` (вращение узора).** В `tiles-data.js` —
    запись `type:"planet"`, 1137 точек. В `tile-anim.js` — блок `PLANET` +
    `buildPlanet`/`emitSphereDot`/`paintRotation`/`restorePlanet` + `PLANET_IDLE.P4`:
    диск трактуется как сфера (центр ≈ (138, 135), R ≈ 105), и по ней **честно
    вращаются собственные точки узора плитки** — у каждой считается `lat/lon`,
    позиция пересчитывается как `x = R·cosφ·sin(λ+θ)`, у лимба точка гаснет и
    уходит за край (на обратной стороне — её «двойник»); качание **±10°** синусом
    (период 10 с), поверх плывут светлые континенты. `dotScale` = **0.65**
    («средние»). **Глобуса нет** — это ровно тот `P4` из демо, где галка «Глобус»
    снята (дефолт): узор-кольцо рассыпается в дуги. Это единственная плитка, где
    **двигается геометрия** (утверждённое исключение) — кадр рисуется rAF; вне
    кадра движок его останавливает, `resetTile` возвращает кадр дизайна
    (позиции/радиусы точек — как в данных, «двойники» спрятаны). Вариант «с
    глобусом» в прод не пошёл (первый проход был ошибочно с ним — поправлено).
  - **`main.js` не менялся** — у обеих плиток уже стояло поле `tile`. Точка
    переключения PNG→SVG — одна строка `CONFIG` (её наличие включает плитку).
  - **Проверка (headless CDP, кэш off; скрипты `verify-step3-*`, `verify-adv3-*`,
    `cmp-adv3.mjs`; скриншоты в `tileshots/`):**
    – **0 ошибок консоли**, **0 провалившихся запросов** на десктопе 1440, мобиле
      390 и в `file://`, и на http.
    – **adv-3**: 556 кругов (416 узор + 140 точек числа), 354 анимации; кадр покоя
      совпал с утверждённым демо — пиксельный диф `cmp-adv3.mjs` по плитке
      **mean 0.478/255, >24 — 0.84 %** (только канты).
    – **step-3**: 1802 круга = 1137 узор + 665 «двойников» (видны у лимба при
      качании). Подбор фазы по снимку против формулы демо `step3.html`
      (P4 **без** глобуса): максимальное расхождение по всем точкам узора
      **0.02 px** (cx/cy/r/opacity), фаза легла в диапазон ±10°. Качание: точка
      с максимальным размахом ходит на **36.46 px** при теоретических
      `2·R·sin10° = 36.47`, синус. Кадр дизайна против `step-3.png`:
      **mean 0.33/255, >24 — 0.068 %**. `restore()`/вне кадра — точки на своих
      местах и «двойники» спрятаны (0 видимых), движение замирает. Мобильный
      390 — то же, переполнения нет.
    – все прочие плитки не тронуты (adv-1 416/99, step-1 1000/100, step-4
      статичен и т.д.); `prefers-reduced-motion: reduce` → движок выключен,
      отдаётся PNG.
  - **Открыто:** коммит — только по прямой просьбе; мерж в `main` — за
    интегратором (S1). Далее при желании — унификация `demo/*` на продакшн-движок
    (отдельная задача).
  - Превью: **http://localhost:5174** (ворктри), прод-дерево — 5173.

- **Правка интро «поиск» (step-2 / `A6`) — 2026-12-20 днём.** В начале интро
  «поиск» (радар `A6`) сначала рисовалась статичная яркая стрелка на 6 часах
  (указатель, как в макете) — примерно первые полсекунды она выглядела лишней.
  Убрал её: фаза `REVEAL` (проявление стрелки) и весь «handler»
  (`inHand`/`HAND`/`HAND_FADE`) удалены — узор теперь проявляет только
  луч-комета (`SWEEP 1900 → BLOOM 440`, `total 2340 мс`, было 2620). Плюс узор
  гасится **синхронно** при старте интро, чтобы до первого кадра rAF не мигнул
  кадр дизайна. Тронут только `tile-anim.js` (функция `A6`); прочие интро и
  плитки — без изменений. Проверка (headless CDP, кэш off): сразу после `show()`
  все 1228 точек имеют inline-opacity `0` (кадра дизайна нет); после интро —
  `resetTile` + покой `B4` (328 анимаций); кадры 0–0,5 с — чистый разбег кометы
  без стрелки; кругов по-прежнему 1228; десктоп/мобайл/`file://`/reduced-motion —
  0 ошибок консоли, переполнения нет. Кадры: `tileshots/s2j-*.png`.

- **Демо для последней «статичной» плитки — step-4 «скоринг результата»
  (2026-12-20).** step-4 в проде был тогда `A0·B0` (без анимации), поэтому ему и
  собрана
  отдельная страница **`demo/step4.html`** (по образцу `step3.html`/`tiles.html`,
  самодостаточная, открывается и как `file://`). Плитка 1136 точек = 900 сетки +
  236 узора; узор делится на **кольцо** (крупные точки дальше ≈42 от центра, 216)
  и **ядро** (крупные точки в центре). Кроме обычного набора `A0–A6` / `B0–B4`
  добавлены два «кольцевых» варианта: интро **`A7` «заливка кольца»** (шкала
  заполняется по часовой от верхнего разрыва, мягкий фронт; параллельно ядро,
  под конец сетка; `total 1800 мс`) и постоянная **`B5` «бег по кольцу»**
  (по кольцу бежит световой сектор, кольцо чуть притушено, ядро/сетка стоят;
  цикл 4,2 с). Демо стартует с `A7·B5`; в нём же ползунки скорости/масштаба и
  PNG-оверлей для сверки. Проверка (headless CDP, кэш off): 1136 кругов,
  216 точек кольца в движении, статичный `B0` — 0 inline-стилей (кадр дизайна),
  **0 ошибок консоли, 0 провалившихся запросов**, работает и по http, и по
  `file://`. Кадры: `tileshots/s4-*.png`, сетка `s4-grid.png`.

- **step-4 «скоринг» раскатан в прод — `A7 · B5` (2026-12-20).** Пользователь
  выбрал пару: «заливка кольца и бег по кругу — норм, круто». В
  `assets/js/tile-anim.js`: `CONFIG["step-4"] = { intro:"A7", idle:"B5" }`,
  добавлены общая функция `ringParts(t)` (кольцо / ядро / сетка, кольцо
  сортируется по углу от верха по часовой) и реализации `INTRO.A7` (гасит точки
  синхронно, шкала заполняется от верха по часовой с мягким фронтом `FW=0.12`,
  `DUR 1500`; ядро `260`, сетка `1120→1740`, `total 1800 мс`) и `IDLE.B5`
  (световой сектор бежит по кольцу, `per 4200 мс`, `TAIL 0.18`, кольцо
  притушено `0.55→1.0`; ядро и сетка стоят). Шапка движка (список вариантов)
  дополнена. Данные не менялись.

  **Проверка (headless CDP, кэш off, `verify-step4-full.mjs`).**
  - Кадр дизайна (снят с прода, без inline-стилей) vs `step-4.png`: mean
    **0,736/255**, точек круга 1136; расхождения — только **тонкие обводки
    краёв** крупных точек: 99,25 % пикселей <24, в диапазоне 24–80 — 2059 px,
    80–150 — **15 px**, >150 — 0. Поточечно: отношение площади точек (прод/PNG)
    avg **1,016**, отношение «массы» avg **0,999**, общая масса кадра
    **0,987** — то есть размер/положение/число точек совпадают, разница чисто
    сглаживающая (растеризация Figma). Данные прод **побитово равны** экспорту
    Figma `demo/_figsvg/step-4.svg` (0 расхождений на 1136 точках).
  - Все табы: adv 416/416/556/416, how 1000/1228/1802/**1136**/1259 кругов —
    как раньше; step-4 подписан «скоринг», `aria-label` «Скоринг результата».
  - Вне кадра: `visible:false`, 1136/1136 точек заморожены (B5-rAF остановлен,
    последние значения остаются — 216 инлайн-стилей кольца).
  - Мобильный 390: переполнения нет (`scrollW===innerW===390`), 0 ошибок.
    `prefers-reduced-motion`: движок выключен, показывается PNG `step-4.png`.
    `file://`: работает, 0 ошибок, 0 провалившихся запросов.
  - Кадры: `tileshots/s4p-*.png`, сетка `s4p-grid.png`; карта расхождений
    `s4-diff.png` (тонкие обводки), кроп-крупно `s4-amp-crops.png`.
  - **Осталось на потом:** `demo/tiles.html` (каталог) всё ещё держит у step-4
    `A0·B0` и не знает `A7/B5` — унификация демо-страниц на прод-движок
    отдельной задачей.

- **Передача интегратору (2026-12-20, ~21:10).** По слову пользователя
  «отдавай интегратору» работа закоммичена на ветке (не в `main`): `bcb27aa`
  — движок, данные, `demo/step4.html`, ADR 0006, лог; плюс следом коммит с
  реестром (этот абзац). Ветка на момент передачи **не отстаёт от `main`**
  (`844c943`), расхождение ровно 1 коммит вперёд → мерж быстрый. Сводка и
  чек-лист для S1 — в блоке «Передача S2 → S1» над таблицей. Ворктри и порт
  5174 оставлены, чтобы S1/пользователь могли проверить превью; отдельной
  задачи в ветке нет, так что после мержа ворктри можно снимать.

_(This log is S2's own; the integrator moves relevant bits into `state.md` on merge.)_

### S3 — hero tagline typewriter

**Branch:** `agent/typewriter-hero` · **Worktree:** `…/T/opencode/wt-context5-typewriter` · **Port:** 5175

- **Task (user, 2026-12-19 ~22:10).** «на "Проверяйте утверждения. Изучайте источники." сделай
  эффект печати с движением каретки». Scope: the hero tagline only.
- **Why not pure CSS.** The classic `width: 0 → Nch` + `steps(N)` trick needs one
  line and a mono metric. Measured (headless CDP, 5175): at **390 px the slogan
  already wraps to two lines** (`tagLines = 2`), so a width-in-`ch` version would
  clip on mobile. Went with JS instead.
- **Implementation.** `index.html`: the slogan wrapped in `.hero__type` holding a
  hidden `.hero__type-ghost` (identical text + caret, `visibility: hidden`) and an
  absolutely-positioned `.hero__type-live` that is typed into. The ghost stays in
  flow, so the paragraph always keeps its **final** size and the field never
  reflows while characters appear — the caret is a sibling of the typed text, so
  it rides the growing line and wraps with it. `assets/css/styles.css`: the three
  `.hero__type*` rules. `assets/js/main.js`: **loop** — types one char per 48 ms
  after a 320 ms beat, **holds the finished line ~3 s, then erases at the same
  48 ms**, an empty ~0.9 s beat, and starts again; skipped under
  `prefers-reduced-motion` (the full slogan is what the HTML already ships, so
  **script-less / reduced-motion sees the finished line** — no layout work needed).
- **Checks** (headless CDP, cache off, `tverify.mjs` / `tcycle.mjs` / `treduce.mjs`
  / `tshot.mjs` in the session tmp dir): **0 console errors**; typing runs `0 → 43`
  chars, the live caret walks `211 → 739.9 px` (= the static end, `739.9`); the
  length series over a full cycle is `0→43 → hold ≈3 s → 43→0 → beat → 0→43` (erase
  ~5 chars / 250 ms = the typing rate); `fieldH`/`fieldY` **constant the whole cycle**
  (`131.8`/`260.5` @1280, `127`/`401.6` @390) — **no reflow**; 390/360 render **two
  lines** with the caret wrapping to line 2; `bodyScrollW == clientWidth` (no
  horizontal overflow); reduced-motion shows the full slogan at once. Screenshots
  `tw-1280-*.png`, `tw-390-*.png`.
- **Files:** `index.html`, `assets/css/styles.css`, `assets/js/main.js` — all
  **hero-tagline only**. **Committed** on the branch as `5a1e53e` (author preset,
  «герой: слоган печатается посимвольно…»). **Not merged** — left for S1.
- **Handoff (user: «коммит и го в мейн»).** Merge was **not** performed by S3:
  `main` had S1's **uncommitted** hero-CTA work in `index.html` / `styles.css`
  (node `2579:169643`), so `git merge` refuses and forcing it would clobber
  in-flight edits. Branch is based on `d394058`, i.e. **one commit behind `main`**
  (`016bf88`, the `.rail` speed) — a plain merge is clean content-wise (different
  regions), but run it from a clean `main`. User chose «отдать интегратору».
- **Ports/registry:** port 5175 stays while the branch is unmerged.

_(This log is S3's own; the integrator moves relevant bits into `state.md` on merge.)_

### S4 — hero CTA «Проверить утверждение»

**Branch:** `agent/hero-cta` · **Worktree:** `…/T/opencode/wt-context5-hero-cta` · **Port:** 5176

Scope: the hero CTA only. Contact submit (`.btn--outline`) untouched.

- **Task (user):** «"Проверить утверждение" — не соответствует макету».
- **Эталон:** десктопный узел **`2579:169643`** («ЦА» внутри `TV - ГЭ` =
  `2579:158166`), **299×46**, центр 640; пиксельный кроп `d-hero.png` совпал с
  `get_node`.
- **Расхождения (было → стало):**
  - **Иконка.** Серая плашка `#d9d9d9` 38px с **нарисованной** тёмной стрелкой
    (`#1a1a1a`, 14px, stroke 1.8) → **белый диск `#ffffff`** со **вырезанной**
    стрелкой: в Figma это boolean `Exclude` (диск минус «Arrow 22»), т.е. сквозь
    стрелку виден фон секции. Реализовано inline-SVG 38×38 — белый `<circle>` +
    `<mask>` с чёрной стрелкой (шейка `M9 19h19`, «галочка» `21.5 12.5 → 28 19 →
    21.5 25.5`, stroke 2, round caps).
  - **Обводка.** `rgba(255,255,255,.55)` → **`#fff`** (в макете `stroke:#ffffff`,
    opacity 100 %, выравнивание inside).
  - **Кегль.** Базовый `.btn` `clamp(14px,1.3vw,18px)` давал на дизайн-ширине 1280
    **16.64px** → `.btn--pill` `clamp(14px, 1.40625vw, 18px)` = **18px @1280**,
    **14px @≤996** (телефонный кадр тоже 14px).
  - **Отступы.** Правый 24→**17px**, левый 4→**3px** (в макете padding 4 / 18 от
    внешнего края, а обводка в Figma `inside` — в CSS border-box вычитаем 1px, тогда
    иконка встаёт ровно в 4px, как в макете).
  - Итог: ширина **298.8px** против макета **299** (Δ 0.2px).
- **Правки:** `index.html` (hero-SVG иконки), `assets/css/styles.css` (новый
  `.btn--pill` + прозрачная подложка `.btn--pill .btn__icon`). Спорные иконка/
  обводка — общие для `.btn__icon`/`.btn`, так что варианты заданы только для
  `.btn--pill`, чтобы не задеть «Отправить».
- **Проверка** (headless CDP, кэш off, **0 ошибок консоли**) на **360 / 390 / 414 /
  768 / 1024 / 1100 / 1240 / 1280 / 1440 / 1512**: CTA всегда высотой **46px**, кегль
  **14→18px**, горизонтального переполнения нет; на 1280 обводка `#fff`, диск `#fff`,
  а стрелка = пиксели фона секции (значит дырка, а не заливка); «Отправить»
  (`137×38`, кегль 14, белая иконка) не изменилась.
- **Handoff (user: «отдай mr в main интегратору»).** Ветка **`agent/hero-cta`** от
  `main` `818653a`, **один коммит**. Пересекается с `agent/typewriter-hero` (S3) и
  `agent/anim-demo` (S2) только по файлам `index.html`/`styles.css`, но **разные
  участки** (CTA vs слоган-печатник) → обычный merge должен пройти чисто.
  `main` на момент передачи снова **чистый** по коду (CTA-правки сняты с `main`), так
  что merge можно запускать сразу.
- **Tokens для `design-notes.md` (свернуть интегратору):** Hero CTA — 299×46, radius
  200, gap 12, padding 4/18/4/4, обводка 1px `#ffffff` (inside), ярлык IBM Plex Mono
  400 **18px**, иконка — **38px белый диск `#ffffff`, стрелка вырезана** (шейка 20px,
  stroke 2, «галочка» ±6.5px). Десктоп `TV - ГЭ` — авторитетен; телефонный кадр
  (`m-0.png`) всё ещё показывает старый вариант: серый диск `#d9d9d9` и обводку
  ~0.55.

### S5 — background dot grid (returned to the page)

**Branch:** `agent/dots-background` · **Worktree:** `…/T/opencode/wt-context5-dots` · **Port:** 5175

Scope: `assets/css/styles.css` only (`index.html` / `main.js` untouched).

- **Task (user, 2026-12-19 ~22:55):** «на фоне раньше были тысячи точек, которые на
  фигме были скрыты, чтобы не ddos-ить плагин, можешь вернуть на саму заверстанную
  страницу?» — bring the decorative dot grid back onto the page.
- **Why Figma can't just hand them over (measured).** The dots layer is still hidden
  in the file, so every screenshot omits it, and reading it back is exactly the
  «DDoS» the user means: `get_document` on the current page and `get_node` on a page
  both **killed the bridge** («wrote more than 16 MiB … without a message boundary»,
  catalog dropped the `figma-bridge` namespace twice). The individual `TV - …`
  frames are small and **carry no dot layer** (checked `TV - ГЭ` `2579:158166` and
  `TV - о нас` `2579:87512` node-by-node — 6 and 5 children, none hidden, none
  dot-like). So the grid is **reconstructed**, not read.
- **Спека (reconstruction).** Single tiled `radial-gradient` — one paint for the
  whole screen instead of thousands of dot nodes: pitch **14px**, dot radius **1px**
  (`rgba(…) 1px → transparent 1.3px`), **white @16 %** on the grey/dark screens and
  **black @6 %** on the light ones. Values = the ones the page shipped with before
  the correction pass removed them (`8cf4e0d`, «dotted texture shared by the tinted
  sections»); now expressed as two tokens `--dots-on-dark` / `--dots-on-light`, each
  a **full `background` layer** (image + `0 0 / 14px 14px`), so it drops into any
  layer list.
- **Where they land:** `.hero` (dark), `.section--dark` (О нас, dark), and the light
  screens — `.adv` / `.how` go through their `--section-bg` token, so the dots are on
  **both** the section and its pinned `.scrolly__panel` (otherwise the sticky panel
  would hide them while the step is pinned), and `.faq`. Footer gets them via a new
  `.footer::after` (`::before` is the Ellipse-269 bloom) — dots sit **above** the
  bloom and below the content (`z-index: 1` children), matching the old stacking.
  The pure-black «Для кого» screen stays flat (that is how the page shipped before;
  easy to add if wanted).
- **Checks (headless CDP, cache off, 0 console errors, screenshots in the session tmp
  dir):** dots visible on hero / О нас / Преимущества (incl. the pinned panel) /
  Как работает / Вопросы / footer, **not** on «Для кого»; **no horizontal overflow**
  (`scrollWidth == clientWidth`) at 1512 / 1280 / 1024 / 900 / 768 / 414 / 390 / 360;
  mobile 390 renders the same grid.
- **Note for the integrator:** the values are a reconstruction (the real Figma layer
  is unreachable without overflowing the bridge). If exact numbers matter, the pitch
  (`14px`) and opacities are the two knobs — both are single tokens now. The footer's
  dot layer also changes its column profile vs the no-dot design render on purpose.
- **Закоммичено/влито** по команде пользователя («го в main») — мерж-коммит
  `edf8ed9` (2026-12-19 ~23:1x); worktree `wt-context5-dots` снят, ветка
  `agent/dots-background` удалена, порт **5175** освобождён.

_(This log is S5's own; the integrator moves relevant bits into `state.md` on merge.)_

### S6 — mobile navigation (burger)

**Branch:** `agent/mobile-nav` · **Worktree:** `…/T/opencode/wt-context5-mobile-nav` · **Port:** 5175

Scope: the fixed nav only (`index.html`, `assets/css/styles.css`, `assets/js/main.js`).

- **Задача (user, 2026-12-20):** «на мобилке навигацию нужно прибрать» + узел Figma
  **`2579:202424`** («menu» в телефонном фрейме `2579:169658`).
- **Эталон — узел `2579:202424`.** Свёрнутая пилюля **114×43**, radius **15**,
  заливка `#7d818a` **60 %**; внутри **`[ ]`** (Roboto Mono 18), вертикальный
  разделитель (27px, `#fff`) и справа значок-«сетка»: **2×3 круглые точки**
  (диаметр **4**, шаг по x 9, по y 7.5) — это **не** гамбургер, а шесть точек;
  сгенерирован из `get_screenshot` узла (SVG) — путь из нулевых сегментов со
  `stroke-width 4` и `stroke-linecap: round`. Открытого состояния в макете нет,
  поэтому панель меню спроектирована в языке пилюли (тот же фон/бордер/blur/radius).
- **Что сделано.**
  - **HTML:** в пилюлю добавлена кнопка **`.nav__burger`** (`[ ]` + разделитель —
    как было, ссылки остаются в `ul.nav__links`), `aria-expanded`/`aria-controls`
    (`#nav-links`), `aria-label="Меню"`; иконка — inline-SVG 13×19 (6 точек r=2).
  - **CSS:** кнопка скрыта на десктопе (`display: none`). В `@media (max-width: 780px)`
    (там уже сидели мобильные правила навигации) пилюля получает `gap: 21px`,
    `padding: 0 20px` (по макету), а **`.nav__links`** вместо строки становится
    выпадающей панелью под пилюлей: `position: absolute; top: calc(100% + 10px);
    right: 0; min-width: 190px`, столбик ссылок, тот же фон, `radius 15`, blur;
    скрыта через `opacity/visibility/pointer-events` и открывается классом
    **`.nav.is-open`**; тон панели повторяет пилюлю (`.nav.is-on-light`).
    `overflow-x: auto` у ссылок убран. `prefers-reduced-motion` — без transition.
  - **JS** (`main.js`, секция «Mobile nav: burger menu (≤780px)»): клик по кнопке
    тоглит `is-open` + `aria-expanded`; клик по ссылке закрывает панель (переход по
    якорю идёт штатным glide-ом); **Escape** закрывает и возвращает фокус на кнопку;
    клик вне пилюли закрывает; при возврате к десктопной ширине
    (`matchMedia ≥781px`) панель сбрасывается.
- **Проверка** (headless CDP, кэш off, скрипты `nav-verify.mjs` / `nav-sweep.mjs` в
  tmp; скриншоты `nav-mobile-closed.png`, `nav-mobile-open.png`, `nav-mobile-open-light.png`,
  `nav-desktop-1280.png`):
  – **0 ошибок консоли**, **0 горизонтального переполнения** на **320 / 360 / 390 /
    414 / 600 / 767 / 780 / 781 / 900 / 1024 / 1280 / 1512**.
  – **≤780:** кнопка `display: flex`, ссылки закрыты (`visibility: hidden`,
    `pointer-events: none` — вне таб-порядка); открытая панель **190px** и всегда
    внутри вьюпорта (390 → x 66…256); закрытие по ссылке (`hash → #faq`,
    `scrollY 4383.5`), по **Escape** (фокус вернулся на `BUTTON`) и по клику вне.
  – **≥781:** кнопка `display: none`, ссылки как раньше (1280 — пилюля 458.2×43,
    строка ссылок 352px) — **десктоп не изменился**.
  – Тон: на светлой секции и пилюля, и панель `rgba(125,129,138,.6)` (`is-on-light`),
    на тёмной — `rgba(0,0,0,.2)`.
  – Свёрнутая пилюля сверена с рендером узла: `[ ] | ⣿` (2×3 точки) — совпадает.
- **Токены для `design-notes.md` (свернуть интегратору):** мобильное меню
  `2579:202424` — 114×43, radius 15, `#7d818a` 60 %, padding 20, gap 21, разделитель
  27px `#fff`, иконка — **2×3 точки** (d=4, шаг 9/7.5). Открытое состояние —
  наша проекция (в Figma её нет).
- **Открыто:** коммит — только по прямой просьбе; мерж — за интегратором (S1).
  **Закрыто интегратором:** закоммичено на ветке (**`a71802b`**), влито в `main`
  (**`0200984`**), ветка/worktree сняты, порт **5175** освобождён. Клик по бургеру
  на ≥781px программно (`element.click()`) формально тоглит `is-open`, но CSS-правило
  панели живёт только в мобильном медиазапросе, так что визуально ничего не
  происходит; при ресайзе состояние сбрасывается.

_(This log is S6's own; the integrator moves relevant bits into `state.md` on merge.)_


