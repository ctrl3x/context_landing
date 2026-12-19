# 0002. AI-ready docs & project memory

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Elizaveta Konopyova

## Context

The project should be "AI-ready from the start": any agent (or new human
contributor) should be able to understand the goal, conventions, and current
state without re-deriving them. Context that lives only in chat history is lost
between sessions.

## Decision

Maintain a small, explicit knowledge base in the repo:

- **`AGENTS.md`** — the entry point: what the project is, the golden rules
  (notably *never commit without instruction*), layout, workflows, and DoD.
- **`docs/decisions/`** — immutable records of non-obvious decisions (ADRs)
  with an index and a template.
- **`docs/memory/`** — living notes updated as part of each change:
  `state.md` (status/next), `design-notes.md` (tokens & sections from Figma),
  `open-questions.md` (assumptions to confirm).

## Consequences

- **Positive:** durable context across sessions; decisions are traceable;
  onboarding is a read of three files.
- **Negative / trade-offs:** docs must be kept current — staleness is a real risk.
- **Follow-ups:** treat memory updates as part of the definition of done.

## Alternatives considered

- **AGENTS.md only** — lighter, but loses decision history and token reference.
- **No docs** — fastest to start, but context evaporates between sessions.
