# Sessions — live registry

Single source of truth for **who is working where**. Rules:
[ADR 0004](../decisions/0004-multi-agent-workflow.md).

Read this before you start; **update it when you start and when you stop.**

## Active

| Session | Role | Branch | Worktree | Port | Owns | Since | Status |
|---------|------|--------|----------|------|------|-------|--------|
| S1 | integrator | `main` | `…/html/context_landing5` | 5173 | integration; shared memory | 20:33 | active |
| S2 | agent | ⚠️ uncommitted on `main` → `agent/anim-demo` | `…/html/context_landing5` | 5177 | `demo/`, animations | 19:00 | active |

> S2 is currently editing the **main tree** (uncommitted `docs/memory/*` + `demo/*`).
> Under ADR 0004 it should move to its own branch and worktree; listed here so the
> move is visible. Confirm the session names/ports — this table was filled from
> what was observable at 20:33 on 2026-12-19.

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

- _(nothing yet — the current story is in `open-questions.md` #15; the integrator
  will move it here on merge)_
