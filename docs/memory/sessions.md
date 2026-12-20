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
