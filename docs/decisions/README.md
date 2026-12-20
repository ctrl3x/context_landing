# Decision Records (ADRs)

One file per meaningful decision about architecture, tooling, or design.

**Naming:** `NNNN-short-title.md` (zero-padded, e.g. `0001-static-html-css-js.md`).

**Lifecycle:** a record is *Proposed* → *Accepted* → maybe *Superseded*.
Records are **immutable** once accepted — to change a decision, add a new record
and mark the old one `Superseded by NNNN`. Never rewrite history.

Copy [`template.md`](./template.md) to start a new record.

## Index

| # | Title | Status |
|---|-------|--------|
| [0001](./0001-static-html-css-js.md) | Static HTML/CSS/JS, no framework | Accepted |
| [0002](./0002-ai-ready-docs-and-memory.md) | AI-ready docs & project memory | Accepted |
| [0003](./0003-scrollytelling-sections.md) | Scrollytelling for advantages / how-it-works | Accepted |
| [0004](./0004-multi-agent-workflow.md) | Parallel agent sessions: one worktree, one branch, one port | Accepted |
| [0005](./0005-anchor-landing-offsets.md) | Anchor landing: pinned sections fill the screen | Accepted |
| [0006](./0006-dot-matrix-tile-animations.md) | Dot-matrix tile animations (engine, variants, fallbacks) | Accepted |
| [0007](./0007-context-cost-discipline.md) | Context-cost discipline (right-sized process, lean context) | Accepted |
