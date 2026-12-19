# Project memory

Living notes that an agent should read before working on the project. Unlike
`docs/decisions/` (immutable history), these files are **updated as part of every
change**.

| File | Purpose |
|------|---------|
| [`state.md`](./state.md) | Where the project is right now: done, in progress, next. |
| [`design-notes.md`](./design-notes.md) | Design tokens, sections, and copy extracted from Figma. |
| [`open-questions.md`](./open-questions.md) | Unresolved items, assumptions, things to confirm with the user. |
| [`sessions.md`](./sessions.md) | **Live registry of parallel sessions**: branch, worktree, port, owned files (ADR 0004). |

Keep them short, factual, and current. If something here disagrees with the
design or the code, fix it in the same change.

> **Parallel sessions (ADR 0004):** `state.md`, `design-notes.md` and
> `open-questions.md` are written **only by the integrator**. An agent session
> keeps its own notes in `sessions.md` and the integrator folds them in on merge.
