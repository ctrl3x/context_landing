# 0003. Scrollytelling for «Преимущества продукта» and «Как работает сервис»

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Elizaveta Konopyova

## Context

Both sections were built as click/keyboard **tab cards**: one illustration +
description, switched by the numbered items (`01/ … 04/` and `01/05 … 05/05`).
The Figma design only defines the four/five static variants — there is no motion
in the source, so any behaviour beyond "click to switch" is our own choice.

The user asked to add **скроллителлинг** to these two screens: the step should
advance with the scroll position while the card stays on screen, instead of
requiring a click. The landing must stay dependency-free and openable as a static
file, and the design must not drift.

## Decision

Add a lightweight, dependency-free scrollytelling layer, scoped to these two
sections only:

- The section becomes a tall **runway** (CSS `.is-scrolly`, height =
  `100svh + (steps − 1) × 80svh`); its content is wrapped in `.scrolly__panel`,
  which is pinned with `position: sticky`.
- `main.js` maps scroll progress within the runway to the active step and calls
  the same `activate(index)` used by the tabs. The pinned frame reproduces the
  design 1:1 — the panel carries the section's own gradient
  (`--section-bg`), so each screen still reads as a full frame.
- Clicking/keying a step (or an anchor link) **scrolls** the page onto that step,
  keeping the highlight and the scroll position in agreement. A step click
  switches the visible step **immediately** (image, text, highlight and the
  progress ticks) and then slides the page; the scroll-driven switching is muted
  during that slide, so jumping `01/ → 04/` never flashes `02/` and `03/`.
- While a link- or step-triggered slide is in flight, step switching is **muted**
  and the settled position is applied once the page lands; otherwise a jump
  across the page would "play" the runway it passes through. The slide is a
  short, distance-bounded tween of our own (≈0.35 s per 1000 px, capped to
  260–650 ms) instead of the browser's smooth scroll, which runs for up to
  ~1.6 s on a full-page hop — long enough that the pinned panel just looks
  frozen. Because the tween advances with one instant `scrollTo` per frame, each
  frame counts as a finished scroll and fires `scrollend`; the guard therefore
  has **no** `scrollend` listener and is released by the tween itself when it
  arrives (its rAF loop, which the browser pauses in a background tab, so a
  merely throttled tab can never drop the guard early) or immediately on a real
  wheel / touch gesture.
- A link that points at the runway **already on screen** is a **no-op**: it does
  not scroll and does not reset the step (so clicking «Преимущества» while reading
  `04/` leaves you on `04/`). From anywhere else the ordinary anchor scroll runs
  and lands on the runway start = `01/`. "Already on screen" is measured with the
  same `scroll-padding-top` the anchors use, so it also holds right after an
  anchor has landed.
- The feature is **progressive**: it is switched on by JS only when motion is
  welcome (`prefers-reduced-motion: no-preference`), the viewport is ≥ 900px
  wide, and **both** panels fit the viewport height once pinned. Otherwise the
  original tab behaviour is kept. Without JS the sections render as before.
- The pinned panel uses a smaller vertical padding (`clamp(20px, 4vh, 116px)`)
  than the section, measured with that padding applied. It has no visual effect
  while the content still fits (the panel is centred), but it keeps the panel one
  screen tall on short laptop viewports — the first cut required the design
  padding and so disabled the effect on most real windows (e.g. 1440×694).

## Consequences

- **Positive:** the two "process" screens read as a narrative; the step list
  doubles as a progress indicator for «Как работает сервис». Keyboard access,
  ARIA tab semantics and the static file:// build are all preserved.
- **Negative / trade-offs:** each section is ~3–4 viewports tall instead of one,
  so total page scroll grows a lot; a `position: sticky` descendant required
  dropping `overflow: hidden` from these two sections (their decoration is
  gradients on the section itself, so nothing overflows). Enabling is all-or-
  nothing for the pair to avoid one section animating and the next not.
- **Follow-ups:** confirm the 80svh step length and the 900px / fit thresholds
  on real hardware; consider a small "01/04" progress affordance if the pinned
  state feels static.

## Alternatives considered

- **No pinning — activate a step when it scrolls into view** (a "soft" variant).
  Simpler, but the card would move with the page, so the change is far less
  legible; rejected in favour of pinning.
- **Scroll-driven CSS animations (`animation-timeline: view()`)** — no JS, but
  they drive styles, not which tab is active, and support across the target
  browsers is not guaranteed. Rejected for now; could replace the JS later.
- **A library** (GSAP ScrollTrigger, Lenis…) — violates the no-dependency rule.
