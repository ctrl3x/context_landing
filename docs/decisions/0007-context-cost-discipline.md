# 0007. Context-cost discipline (right-sized process, lean context)

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Elizaveta Konopyova

## Context

Building this landing cost **≈800 ₽** at the model tariff. That is a lot for a
single dependency-free page, so the spend was measured from the local OpenCode
DB (`~/.local/share/opencode/opencode.db`, per-session `cost` / token columns),
not estimated.

**Measured: 773.84 ₽ over 16 sessions in 3 trees** (≈21 h wall-clock):

| Tree | Sessions | Cost |
|---|---|---|
| `context_landing5` (`main`) | 13 | 437.32 ₽ |
| `wt-context5-anim-demo` (`agent/anim-demo`) | 2 | 308.94 ₽ |
| `wt-context5` (`fork/visual-fixes`) | 1 | 27.58 ₽ |

The tariff was recovered by least squares over the 16 sessions (max error ≤1 ₽):
**cache-read 1.45 ₽/1M**, input 19.2, output 90.8, reasoning 92.7. That gives the
cost split:

| Component | Tokens | Cost | Share |
|---|---|---|---|
| cache-read (re-reading the context) | 288.5 M | 419 ₽ | **54 %** |
| reasoning | 1.97 M | 183 ₽ | 24 % |
| output | 1.18 M | 107 ₽ | 14 % |
| input | 3.44 M | 66 ₽ | 8.5 % |

Drivers:

- **Cache-read (54 %) is `context size × number of turns`.** 3700 assistant turns
  re-read an average **~78 k tokens** of context each; 32 context compactions.
  The tool is re-billed for everything it has already seen on every step.
- **The agent workflow itself cost 43 %** — worktrees, extra ports, registry
  rows, a dedicated "integrator MR" session (32 ₽) that only re-verified someone
  else's branch, and a rebase-and-re-verify round.
- **The memory files grew into the context.** `sessions.md` reached 77 KB and
  `state.md` 54 KB, read at the start of every session and rewritten 24 / 16
  times. Russian (≈2 bytes, ≈1 token per char) makes them heavier, but the
  *volume and repetition* matter more than the language.

## Decision

Treat **context and process as a budget**, not a free resource:

1. **One task = one session.** Close a session when the task is done instead of
   stacking unrelated requests. If a session needs a **third** compaction, stop
   and split the work.
2. **Right-size the process.** A worktree + branch + port + integrator round is
   **only** for genuinely parallel work that touches a hot file. Solo/sequential
   work goes straight into `main`; a change under ~20 lines gets no worktree, no
   ADR and no separate integrator session.
3. **Token hygiene.** Never pull heavy artifacts into context: `demo/_figsvg/*.svg`
   dumps (~541 KB of raw path data), PNGs/screenshots, whole Figma JSON. Use
   targeted `get_node`, `grep`, or `read` with `offset`/`limit` and slices.
4. **Memory is a digest, not a chronicle.** Live files answer *"what is true
   now"*; detail moves to `docs/memory/archive/` (ADR 0002 workflow kept, files
   capped: `sessions.md` ≤ ~150 lines, `state.md` a table/summary).
5. **Look values up, don't re-derive them.** Design numbers live in
   `design-notes.md`, so the model doesn't re-infer them from screenshots
   (reasoning was 24 % of the bill).

## Consequences

- **Positive:** the two biggest line items (cache-read, worktree overhead) are
  addressed directly; typical cost per change drops by roughly 2–3×; the repo
  stays understandable because nothing was deleted — `archive/` is verbatim.
- **Negative / trade-offs:** less isolation — solo edits can collide if a second
  session appears; digests need occasional curation. The archive must be
  consulted for the *why* behind old work.
- **Follow-ups:** keep `docs/memory/archive/` append-only; revisit the caps if a
  genuinely multi-session feature returns.

## Alternatives considered

- **Switch docs to English.** Rejected as the main fix: input is only 8.5 % of the
  bill, so it buys ~5–10 %, not 50 % — and it hurts readability for a solo owner.
- **Keep the current rules and just "be careful".** Rejected: the rules mandated
  the expensive path (a worktree for every session), so habits alone wouldn't
  hold.
- **Cheaper/smaller model.** Not addressed here; the cost is dominated by context
  volume, which a model swap does not remove.
