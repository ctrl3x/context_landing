# Project memory

Living notes that an agent should read before working on the project. Unlike
`docs/decisions/` (immutable history), these files are **updated as part of every
change** — but kept **small**: they are read at the start of every session, so
their size is a recurring cost (ADR 0007). Answers to *"what is true now"* live
here; *"how did we get here"* lives in [`archive/`](./archive/).

| File | Purpose |
|------|---------|
| [`state.md`](./state.md) | Where the project is right now: status, digest of what's done + commits, next. |
| [`design-notes.md`](./design-notes.md) | Design tokens, sections, and copy extracted from Figma. |
| [`open-questions.md`](./open-questions.md) | Unresolved items, assumptions, things to confirm with the user. |
| [`sessions.md`](./sessions.md) | **Live registry of sessions**: branch, worktree, port, owned files (ADR 0004) — tables + the current log only. |
| [`archive/`](./archive/) | Verbatim history (per-session logs, detailed `Done` entries); read on demand only. |

Keep them short, factual, and current. If something here disagrees with the
design or the code, fix it in the same change. When a live file would outgrow its
cap (≈150 lines for `sessions.md`), move the detail to `archive/` instead of
letting it grow.

> **Parallel sessions (ADR 0004):** `state.md`, `design-notes.md` and
> `open-questions.md` are written **only by the integrator**. An agent session
> keeps its own notes in `sessions.md` and the integrator folds them in on merge.
> A worktree/branch/port is only for genuinely parallel work on hot files — for
> solo changes work directly in `main` (ADR 0007).
