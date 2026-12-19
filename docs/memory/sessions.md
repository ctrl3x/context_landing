# Sessions — live registry

Single source of truth for **who is working where**. Rules:
[ADR 0004](../decisions/0004-multi-agent-workflow.md).

Read this before you start; **update it when you start and when you stop.**

**Integrator:** the session working in the `main` checkout (currently S1). Any
session that has not been told it is the integrator is an **agent**.

## Active

| Session | Role | Branch | Worktree | Port | Owns | Since | Status |
|---------|------|--------|----------|------|------|-------|--------|
| S1 | integrator | `main` | `…/html/context_landing5` | 5173 | integration; shared memory | 20:33 | active |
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
   log into `state.md` and merges the branch.

## Claiming files

`index.html`, `assets/css/styles.css`, `assets/js/main.js` — **one owner at a
time**: put the file names in your row's *Owns* cell before you edit them.

The shared memory files — `state.md`, `design-notes.md`, `open-questions.md` and
`../decisions/README.md` — are **integrator-only**. Until they are merged, an
agent's findings live in its own log below.

## Session logs

Each session appends to **its own** subsection; never edit another session's.

### S1 — integrator

- _(nothing yet)_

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
  - **Idle B** to be chosen later (default stays B5 «шкала 0 ⇄ 600»).
  - Gauge order starts at the arc's **bottom-left corner** (`orderAlongArc`).
- **Checks (headless Chrome, CDP, cache disabled):** no console errors; all phase
  variants run; `dotMoved = 0` everywhere (freeze probe); **A1 now counts 0 → 650,
  fills proportionally and settles at the full arc (62/62)**; QA harness 19/19.
- **Open question #15** in `open-questions.md` is the long form; the integrator
  folds this log there on merge.
- **Next:** confirm 650 reads well on the demo; then per-code approval of the
  idle; roll-out to `main.js` (with `prefers-reduced-motion`) only after approval.

_(This log is S2's own; the integrator moves relevant bits into `state.md` on merge.)_
