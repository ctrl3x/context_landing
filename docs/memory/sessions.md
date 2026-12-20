# Sessions — live registry

Single source of truth for **who is working where**. Rules:
[ADR 0004](../decisions/0004-multi-agent-workflow.md); cost rules:
[ADR 0007](../decisions/0007-context-cost-discipline.md).

Read this before you start; **update it when you start and when you stop.**

**Integrator:** the session working in the `main` checkout (currently S1). Any
session that has not been told it is the integrator is an **agent**.

> **Keep this file small.** It is read at the start of *every* session, so its
> size is a per-session cost. Only the tables, the rules and the **current**
> session live here; per-session detail goes to
> [`archive/sessions-logs-2026-12.md`](archive/sessions-logs-2026-12.md)
> (read it only when you need the *why* behind an old change). Target: **≤ 150
> lines**.

## Active

| Session | Role | Branch | Worktree | Port | Owns | Since | Status |
|---------|------|--------|----------|------|------|-------|--------|
| S1 | integrator | `main` | `…/html/context_landing5` | 5173 | integration; shared memory; `index.html` + `assets/css/styles.css` + `assets/js/main.js` | 20:33 | active |

## Retired / other

| Branch | Port | Note |
|--------|------|------|
| `agent/typewriter-hero` @ `5a1e53e` | — | hero-слоган: печать с кареткой → влито `fa1b360`. |
| `agent/hero-cta` @ `1983ef7` | — | hero CTA по макету → влито `d93ba29`. |
| `agent/dots-background` @ `c1bc000` | — | фоновая сетка точек → влито `edf8ed9`. |
| `agent/anim-demo` @ `6dc6755` | — | точечные анимации плиток (7 простых `e0f1b55` + спец adv-3/step-3/step-4 `6c3a8ac`, ADR 0006) → все 9 плиток анимированы. |
| `agent/mobile-nav` @ `a71802b` | — | мобильное меню (бургер + панель) → влито `0200984`. |
| `fork/visual-fixes` @ `8cf4e0d` | — | устаревший снимок, влит ранее; worktree и ветка сняты. |

Ports **54621** (`context_landing4`) and **8760** (`synth2`) belong to other
projects — not this repo.

## How to register

**Right-size the process first** (ADR 0007). Create a worktree + branch + port
**only when another session is actually running in parallel** and you will touch
a hot file. For solo/sequential work stay in `main` — a worktree, an extra port,
a separate integrator session and a re-verification round each cost real money
for no benefit.

1. **If you need isolation:** `git worktree add <path> -b agent/<name>-<topic> main`
   (or the `opencode worktree_create` tool), then work from that directory.
2. **Port** (only if you opened a worktree): take the first free one from `5173`
   up and serve the tree there —
   ```sh
   for p in $(seq 5173 5190); do lsof -i :$p >/dev/null 2>&1 || { echo $p; break; }; done
   ```
3. **Register:** add a row to **Active** above.
4. **Finish:** move your row to **Retired**, keep one or two lines here, and push
   the rest into `archive/`. **End by naming the preview port** from `Active`
   (e.g. «Превью: http://localhost:5173»).

## Claiming files

`index.html`, `assets/css/styles.css`, `assets/js/main.js` — **one owner at a
time**: put the file names in your row's *Owns* cell before you edit them.

The shared memory files — `state.md`, `design-notes.md`, `open-questions.md` and
`../decisions/README.md` — are **integrator-only**. Until they are merged, an
agent's findings live in its own log (below, or in `archive/`).

## Current session log

### S1 — integrator (`main`, port 5173)

- **Юридические страницы, 2026-12-20.** Запрос: «добавь типовые лигалы политики
  конфиденциальности и пользовательского соглашения в форму связи — на каждую
  простенькую страницу в юридическом стиле». Подписи чекбоксов сверены с макетом
  (`faq.png`) — оставлены как есть. Добавлены `privacy.html` и `terms.html`
  (общий `assets/css/legal.css`: токены бренда, читаемая колонка, шапка с
  «← Назад к форме»), текст — типовая форма с плейсхолдерами `[наименование]`/
  ИНН/адрес. Подписи чекбоксов стали ссылками: «Обработка персональных данных» →
  `terms.html`, «Политика конфиденциальности» → `privacy.html`. Разметку
  чекбокса разделил на `label.consent__toggle` + `<a>`, чтобы клик по ссылке не
  переключал галочку; CSS `.consent__link`. Проверено: все локальные ссылки
  разрешаются, HTML парсится, форма проходит `checkValidity`. HTML+CSS, без JS.
  **Не коммичено.** Превью: http://localhost:5173

- **Фон/градиенты, 2026-12-20.** Запрос: «фон отличается от макета — немного другие
  градиенты, а на белых экранах вообще нет градиента». Причина: серые экраны были
  подобраны на глаз, а светлые построены **плоско-белыми** (в `design-notes.md` они
  значились «essentially flat»). На деле мягкие пятна есть на **всех** экранах.
  Извлёк каждый фрейм макета с принудительно скрытым контентом
  (`set_node_visibility`), снял чистые фоны и подогнал сборку по сетке 8×8
  (`assets/css/styles.css`, только градиенты):
  - **Hero / О нас** — пятна по центрам эллипсов Figma; у «О нас» правый тёплый
    край ослаблен, левое свечение усилено.
  - **Преимущества** — серая полоса **сверху** (две доли) + доля **снизу-в-центре** +
    слабый низ-справа; середина белая.
  - **Как работает** — широкое серое поле по центру, сильнее сверху-справа и
    снизу-справа, тёплое пятно слева внизу.
  - **Вопросы** — слабое серое слева-сверху + тёплый намёк слева внизу.
  Численно (средний |Δ| из 255): hero 4.1 · about 2.2 · adv 4.2 · how 5.5. HTML/JS
  не тронуты. **Не коммичено** (коммит — только по команде).
- **Мобильный герой, 2026-12-20.** Запрос: «не соответствует мобилка макету».
  Сверил сборку на 414px со всеми экранами макета (`m-0…m-6`) — расхождения:
  (а) навигация (в макете строка ссылок, в сборке бургер) — **по решению
  пользователя бургер оставлен**; (б) герой: зазор поле→CTA и позиция
  вордмарка. В сборке весь свободный запас уходил над полем
  (`margin-top:auto` только у `.hero__wrap`), из-за чего кластер стоял ниже
  макета, а `[КОНТЕКСТ]` висел ~на 50px выше низа экрана. Поправил в
  `@media (max-width:780px)`: `.hero{padding-bottom:12px}`,
  `.hero__wrap{gap:clamp(32px,6vh,58px)}`, `.hero__bottom{margin-top:auto;
  padding-top:18px}` — свободное место делится между полем и низом, вордмарк
  прижат к краю. Проверка по DOM (414×896): поле 349..476, CTA 529..575,
  вордмарк 835..884 (`m-0`: поле ~349, CTA ~534, вордмарк ~842). Без overflow
  на 320–1280; десктоп (≥781px) не затронут. **Не коммичено** (коммит — только
  по команде).
- **Доработка макета, 2026-12-20.** Макет «СП_» доработан: пиксельный диф
  текущих кадров `Desktop`/`Phone` против вчерашних слепков выявил **две правки**
  («О нас» и контактная карточка). Внесено: заголовок «О нас» — два блока
  (`[контекст]` + `—быстрый способ…`), блок контактов оранжевый `#fc6030` с
  сеткой точек, заголовок «Связаться с сервисом [контекст]», поле «Имя» убрано,
  два чекбокса согласия, `.faq__grid` 354→368px, `.contact__title` ≤26px (2 строки).
  Проверено на 1280/390/360 (без overflow). **Не коммичено.**
- **Cost discipline, 2026-12-20.** User asked why the landing cost ≈800 ₽ at the
  tariff and whether to fix the process. Measured the real spend from the local
  OpenCode DB (`~/.local/share/opencode/opencode.db`, `session_v2`): **773.84 ₽**
  over 16 sessions in 3 trees — `context_landing5` 437.32 ₽, `wt-context5-anim-demo`
  308.94 ₽, `wt-context5` 27.58 ₽. Fitted the tariff (max error ≤1 ₽):
  cache-read **1.45 ₽/1M**, input 19.2, output 90.8, reasoning 92.7.
  - **Where the money went:** **cache-read 54 %** (288.5 M tokens for 3700 turns ≈
    78 k context per turn) · reasoning 24 % · output 14 % · input 8.5 %.
    **Agent worktrees = 43 %** of the bill, incl. 32 ₽ on a pure "integrator MR"
    session. The Russian docs and the worktree/registry ritual were the two
    structural drivers.
  - **What changed:** AGENTS.md gained a **Cost discipline** section (session
    length, context budget, token hygiene, memory caps, right-sized process);
    worktrees/branches/ports are now **conditional on real parallelism**;
    `sessions.md` (77 KB) and `state.md` (54 KB) were split — detail to
    `archive/`, digests kept live. New [ADR 0007](../decisions/0007-context-cost-discipline.md).
  - **Files:** `AGENTS.md`, `docs/decisions/0007-context-cost-discipline.md`,
    `docs/decisions/README.md`, `docs/memory/sessions.md`, `docs/memory/state.md`,
    new `docs/memory/archive/*`.
  - **Checks:** all pre-1.0 work is verbatim in `archive/` (70 KB + 49 KB), nothing
    dropped; live files ≈ 150 lines each; no code touched.
  - **Not committed** (commits only when the user asks).
