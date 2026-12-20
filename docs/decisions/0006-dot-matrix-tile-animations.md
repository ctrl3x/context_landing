# 0006. Dot-matrix tile animations (engine, variants, fallbacks)

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Elizaveta Konopyova

## Context

The nine illustrations of «Преимущества продукта» (`adv-1…adv-4`) and «Как
работает сервис» (`step-1…step-5`) are dot matrices in Figma, shipped as flat
2× PNGs (`assets/img/*.png`). The user asked to **animate** them: an *intro* when
a tile enters the viewport and a *permanent* (idle) motion while it is on screen.

Constraints:

- No dependencies, no build step, works from `file://` and on plain static
  hosting; respect `prefers-reduced-motion`.
- The design must not drift: at rest a tile has to match Figma pixel-for-pixel in
  structure (position, count and size of every dot).
- The user's ground rule: motion is **brightness-only**. Moving geometry is the
  exception, allowed only where explicitly approved.
- A PNG cannot be separated into dots, so the matrices had to come from the
  design source, not from the shipped raster.

## Decision

Add a small, self-contained animation engine and derive the tiles from Figma:

- **Data, not pictures.** The dots of every tile are exported from Figma as SVG
  (`demo/_figsvg/*.svg`) and stored as a compact string — `cx,cy,r[,fill-opacity]`
  joined by `;` — in `assets/js/tiles-data.js` (`CONTEXT_TILES`, 9 keys). Verified
  byte-identical to the SVG export (0/1136 mismatches on `step-4`).
- **One engine.** `assets/js/tile-anim.js` renders each tile as an SVG of
  `<circle>`s and drives it. A single `CONFIG` table selects **one intro (A) and
  one idle (B) per tile**; `main.js` only asks the engine to `show()` /
  `restore()` a tile. The engine is off when JS is missing or
  `prefers-reduced-motion: reduce` — then the PNG stays exactly as before.
- **The PNG is the fallback, never removed.** Tiles that are not in `CONFIG`
  keep the PNG even with JS on; `CONFIG` is what flips a tile from PNG to SVG.
- **Variant catalogue.** Brightness-only building blocks — intros `A0` (none),
  `A1` assembly, `A2` wave, `A3` fade, `A4` impulse, `A5` left→right, `A6`
  radar/comet dial; idles `B0` (freeze), `B1` breathing, `B2` flicker, `B3`
  sheen, `B4` core pulse — reviewed by the user on `demo/tiles.html` and
  `demo/animations.html`, one demo page per contentious tile.
- **Approved pairs** (`CONFIG`): `adv-1 A1·B4`, `adv-2 A1·B4`, `adv-3 A1·B2`,
  `adv-4 A5·B4`, `step-1 A1·B4`, `step-2 A6·B4`, `step-3 A1·P4`,
  `step-4 A7·B5`, `step-5 A5·B4`. No tile is left static (`A0·B0`).
- **Approved geometry exceptions** (all still dot-aligned, never a moving sprite):
  - `adv-3` «скоринг»: intro `A1` counts `0→650` while the gauge arc fills
    proportionally, idle `B2`; the number is drawn in the tile's own 5×7 dot font.
    The production tile shows **650**; the shipped PNG shows the vector «200» —
    an accepted, user-approved deviation.
  - `step-3` «данные»: idle `P4` rotates the tile's **own** dots inside the disc
    as a sphere (lat/lon + a hidden antipodal twin per dot), gentle ±10° swing,
    period 10 s, fixed «средние» dot size (0.65×). Non-disc dots stay static.
  - `step-4` «скоринг результата»: tile-specific intro `A7` «заливка кольца»
    (ring scale fills clockwise from the top gap, soft front, hub and grid
    after) and idle `B5` «бег по кольцу» (a light sector runs around the ring;
    hub and grid stand). Brightness-only; ring vs hub vs grid is derived from
    distance to the ring's own centre (`RING_R = 42`).

## Consequences

- **Positive:** tiles animate with no dependency and no build step; the PNG
  fallback covers no-JS and reduced motion; the data is the same Figma source as
  the design, so rest frames match the mockups; each preference is a one-line
  `CONFIG` edit.
- **Negative / trade-offs:** a tile in `CONFIG` now ships as ~1000–1800 SVG
  circles instead of one image (fine in practice; the engine freezes and hides
  off-screen tiles). The PNG and the SVG can drift apart — `adv-3` already does
  (number `200` vs `650` by design). Figma↔data sync is manual.
- **Follow-ups:** unify the demo pages (`demo/tiles.html`, `animations.html`,
  `step3.html`, `step4.html` carry inline engine copies, and the catalogue page
  still marks `step-4` as `A0·B0`) onto the production engine; consider
  regenerating the shipped PNGs from the animated rest frame.

## Alternatives considered

- **Animate the PNG** (APNG/GIF/video) — no control over variants, heavy, and it
  cannot respect reduced motion or theme; rejected.
- **CSS-only animation** (`<img>` + filters/masks) — cannot address individual
  dots, which is exactly what the approved variants need; rejected.
- **Canvas rendering** — faster at large counts, but it loses the free SVG
  fallback/scaling, the accessibility label, and the easy pixel-diff against the
  design; rejected for this page size.
- **A library** (GSAP, anime.js, Lottie) — violates the no-dependency rule.
