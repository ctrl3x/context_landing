# State

_Last updated: 2026-12-20_

Detailed per-item logs live in
[`archive/state-done-2026-12.md`](archive/state-done-2026-12.md) — read them only
when you need the *why* behind a change. This file stays a **digest** (ADR 0007).

## Current status

✅ The landing is **complete and corrected against the design** (Figma «СП_»):
all sections render at desktop (1280) and mobile (414/390), brand/labels/ratings
and the wordmark match, and the page is **dependency-free** (opens via `file://`).

Shipped on `main`, newest last:

| Area | Commit |
|---|---|
| static landing (base version) | `2e581e6` |
| design correction pass (rails, section heights, footer) | `8cf4e0d` |
| smooth anchor landing (ADR 0005) | `8564fa9` |
| card text aligned to the design | `a02e2d0` |
| no layout jump on `03/ → 04/` | `34ffc86` |
| footer rebuilt from the design | `465f730` |
| testimonial rails ×3, pause on the hovered line only | `ae8201c` |
| hero slogan typed with a caret | `fa1b360` |
| hero CTA per design (white disc, cut-out arrow) | `d93ba29` |
| hero CTA swipe «сдвинь, чтобы начать» | `c1bc000` |
| background dot grid restored (CSS, reconstructed) | `edf8ed9` |
| **all 9 tiles animated** (dot-matrix engine, ADR 0006) | `e0f1b55`, `6c3a8ac` |
| mobile navigation (burger + panel) | `0200984` |
| memory registry roll-up | `0589074` |

**Scrollytelling** (ADR 0003): «Преимущества» / «Как работает» advance their step
with the scroll while pinned; progressive — off without JS, under
`prefers-reduced-motion`, below 900px, or when the pinned panel doesn't fit.

**Process (2026-12-20):** the project was re-scoped for **cost** — worktrees and
the session ritual are now conditional on real parallelism, the memory files were
split into digests + `archive/`, and AGENTS.md carries a **Cost discipline**
section (ADR 0007). Counted spend to date: **773.84 ₽** over 16 sessions;
cache-read was 54 % of it.

## Next (suggested)

1. **Tiles closed** — all 9 animated. Leftovers: unify `demo/*` onto the
   production engine, confirm adv-3 resting value (650) and step-5 idle (`B4`).
2. Tune the scrollytelling feel on real hardware (`--scrolly-step` default
   `80svh`, enable thresholds); consider a visible `01/04` progress hint.
3. Confirm the open questions (FAQ Q2–Q5, testimonial grid on mobile,
   low-contrast label/nav text, form target).
4. Optional: self-host webfonts; per-section padding fine-tuning.
5. Commit — on user instruction only.

## Notes / constraints

- **Do not commit** until the user explicitly says so.
- **Every session names the preview port** when it finishes a task — for agents
  *and* the integrator. Read the port from `sessions.md`, not memory. See AGENTS.md
  → «Port reminder (mandatory)».
- **Cost discipline (ADR 0007):** one task = one session; stop and split after two
  compactions; never pull heavy artifacts into context (`*.svg` dumps, PNGs, whole
  Figma JSON). No build step; opens as a static file.
- **Figma limits:** the decorative dots are hidden in the file and the page
  **reconstructs** the grid in CSS. `get_document` and `get_node({nodeId: <page>})`
  **kill the bridge** (>16 MiB); `Desktop` frame is ~11.6 MB. Keep to individual
  `TV - …` frames and `save_screenshots` (targeted `get_node` only).
- The **footer is `TV - footer` = `2579:81803`**, nested inside
  **`TV - вопросы` (`2579:68357`)** — *not* a child of the desktop frame
  `2579:4658`. Socials/bloom: `2579:87389` / `2579:87387` / `2579:87384` and
  `2579:81804`.
- `.figma-cache/` holds design/build screenshots during development; git-ignored.
