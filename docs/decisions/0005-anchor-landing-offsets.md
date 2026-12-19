# 0005. Anchor landing: a design section fills the screen, other targets clear the nav

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Elizaveta Konopyova

## Context

Every in-page jump (the nav pill, the hero CTA, the step items, the footer column)
is driven by `main.js`, which scrolls the page so that the target stops
`--anchor-offset` below the viewport top. That token was **96px** — the nav pill's
bottom edge (20px inset + 43px pill = 63px) plus ~33px of "breathing room" — and it
was applied uniformly to **every** `[id]` target. (It was introduced to fix an
earlier complaint: the contact card `<aside id="contacts">` is not a `<section>`, so
it had no offset at all and slid under the nav.)

Two rounds of user feedback followed, both beginning with «страница останавливается
выше, чем сам блок»:

1. The 33px of clearance left a slice of the **previous section** visible above the
   block, and for the two pinned scrollytelling sections (ADR 0003) the offset is
   simply wrong — their sticky panel is pinned at `top: 0`, so landing the *section*
   96px down puts the pinned frame 96px lower than its final state, and it jumps up
   on the first scroll.
2. After the offset was trimmed to 64px (just under the pill), the user came back
   about «Вопросы» specifically: «сильно вылазит на экран предыдущий блок, пусть
   экран = экран». The remaining 64px still showed the tail of the previous block
   (measured: the `#how` panel's gradient, `howBottom = 64`), because «Вопросы»
   follows a **full-screen** pinned section — any gap at all lands on its frame.

## Decision

- A **design section** (`.section--dark`, `.section--light`, `.section--black`)
  lands **flush with the top of the viewport**: `scroll-margin-top: 0`. It is a
  screen in its own right, and its own top padding —
  `clamp(64px, 9vw, 116px)`, always ≥ the nav pill's 63px — already keeps its
  label/heading clear of the nav, which then floats over the section's padding.
  Nothing of the previous section is left above the block. The pinned
  scrollytelling sections are `section--light` too, so they are covered by the same
  rule and line up exactly with their sticky panel.
- `--anchor-offset` survives for targets that are **not** a padded section — the
  contact card `<aside id="contacts">`, whose own 30px top padding would otherwise
  let the nav sit on its heading. It is derived from the nav geometry instead of a
  magic number: `calc(var(--nav-top) + var(--nav-h) + 1px)` (a new `--nav-top`
  token holds the pill's inset; it becomes 14px below 780px, so the offset follows
  to 58px).
- `main.js` no longer computes the landing spot from the token. It reads the
  resolved `scroll-margin-top` **off the target itself** and subtracts that, so the
  tween and the stylesheet (and native fragment navigation) can never drift apart.
  The pinned "already here" test compares `r.top` against 0 instead of the offset.
- This amends ADR 0003's statement that the "already on screen" test uses "the same
  `scroll-padding-top` the anchors use": anchors no longer share one offset.

## Consequences

- **Positive:** the nav "arrives at the block" — for sections the block *is* the
  screen, top edge at 0, with nothing of the previous section above; the two
  scrollytelling sections land exactly on their pinned frame. The offset tracks the
  nav automatically if its height or inset changes, and a `calc()` token is no
  longer hand-parsed in JS (parsing it gave `NaN` ⇒ a 0px landing, observed while
  implementing this).
- **Negative / trade-offs:** the section's own top padding is what keeps the label
  clear of the nav, so the margin is modest and it is the *label*, not the block,
  that the nav sits close to: measured across 360→1920px the gap between the pill's
  bottom edge and the section label is 7px (mobile / narrow) to 53px (≥1280px).
  If a section ever loses that top padding, the nav will overlap its content.
- **Follow-ups:** keep the ≥64px assumption in mind when adding sections; the
  contact card is the only target still landing below the nav — if it should also
  be flush, give it its own top padding first.

## Alternatives considered

- **Alternative A — keep one uniform offset (96px, then 64px).** Both values left a
  strip of the previous block visible; on a full-screen pinned section that strip is
  the previous frame, which is what the user rejected twice.
- **Alternative B — scroll *inside* the section so its heading sits under the nav.**
  Loses the section's designed top padding and makes the landing look unrelated to
  the block's edge; deferred.
- **Alternative C — `scroll-padding-top` on `html` only.** Obsolete: `body {
  overflow-x: hidden }` can make `body` the scroller, and the offset must also apply
  to non-`<section>` targets such as the contact card.
- **Alternative D — keep reading `--anchor-offset` in JS and parse the `calc()`
  token.** Fragile: `getPropertyValue` on a custom property returns the symbolic
  token (`calc(20px + 43px + 1px)`), so `parseFloat` yields `NaN` and the jump
  silently lands at 0 (observed while implementing this).
