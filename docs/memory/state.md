# State

_Last updated: 2026-12-19_

## Current status

✅ Initial **full version** of the landing is in place and has been **corrected
against the design** — all sections of the Figma file «СП_» render correctly at
desktop (1280) and mobile (414), with the brand, labels, ratings and wordmark
matching the design.

Nothing has been committed for this correction pass — the first commit
(`2e581e6`) is in place; the new work is uncommitted. **Awaiting the user's
go-ahead to commit.**

## Done

- Git repository initialized (`main`), commit identity set locally to
  `Elizaveta Konopyova <konoplyova.liza18@yandex.ru>`.
- AI-ready docs: `AGENTS.md`, `README.md`, `docs/decisions/` (ADRs 0001–0002 +
  template + index), `docs/memory/` (state, design notes, open questions).
- Repo hygiene: `.gitignore`, `.editorconfig`, `.gitattributes`.
- Read the Figma design via `figma-bridge`; extracted copy, type system, tokens
  and the recurring visual rules (see `design-notes.md`).
- Exported 9 illustration PNGs into `assets/img/`.
- Built `index.html` + `assets/css/styles.css` + `assets/js/main.js`:
  - Hero (search field + CTA + full-width wordmark), About, Advantages
    (interactive), Testimonials, How-it-works (interactive), FAQ + contact form,
    footer.
  - Responsive down to ~414px; dotted textures and gradient blobs per section.
  - A11y: semantic landmarks, skip-link, keyboard-operable tabs, `<details>` FAQ.
- **Correction pass (this session)** — fixed the visual mismatches found by
  re-reading the design once the decorative dots were hidden in Figma:
  - `[КОНТЕКСТ]`: brackets now orange Roboto Mono with the word taking the
    surrounding colour (was all-orange).
  - Section labels: white brackets over small mono text, no border; boxed only on
    light sections; casing follows the source verbatim.
  - Hero/footer wordmark now spans ~95 % / ~93 % of the width with the design
    tracking; brackets 0.88em.
  - Testimonials: rating is **5 dots** (filled vs ring) per card; card radius 15,
    translucent `#303030`; names no longer wrap.
  - FAQ heading: second sentence muted; card radii 20; contact card restructured.
  - Advantages heading downsized to 32; steps show numbers/check only for the
    active item.
  - Buttons use the light circle + dark arrow icon; nav pill radius 15 and turns
    lighter while over a light section (scroll-driven).
  - Section bases are flat fills + blobs (were vertical gradients).
- Verified with headless Chrome (CDP): desktop 1280 & mobile 414, no console
  errors, tabs/FAQ/form interactions work, nav tone switches per section.
- **Second correction pass (this session)** — worked through the user's 7-point
  bug list:
  1. **О нас is now a full viewport** (`min-height: 100svh`, content vertically
     centred, text block bottom-right at ~x650 / 571px wide) — was a short band.
  2. **Backgrounds rebuilt** from the design's blurred-blob map: replaced the
     earlier over-saturated orange radials with subtle white/warm glows; colours
     tuned by pixel-sampling the design screenshots (see `design-notes.md`).
  3. **Testimonial avatars** now use the design's `GRADIENT_DIAMOND` circle
     (`assets/img/avatar.png`, exported from Figma) instead of a placeholder.
  4. **Testimonials slide** — two marquee tracks (row 1 offset +60px, row 2 +0),
     452px cards copied ×3 for a seamless loop; pauses on hover/focus and is
     disabled under `prefers-reduced-motion`.
  5. **«Как работает сервис» has its gradients** — grey wash over the top and the
     warm bloom under the card (was hidden by the card before).
  6. **Contact card rebuilt** to the design: white outer card + black inner card,
     uppercase lead, note, pill fields, outlined «Отправить».
  7. **Footer gradient fixed** — white glow rising from the lower-centre plus a
     warm band along the very bottom; link chips + bullet separators + socials.
  Re-verified at 1280 & 414 (no console errors). `.figma-cache/` holds the
  design/build comparison shots.
- **Scrollytelling (this session)** — «Преимущества продукта» and «Как работает
  сервис» now advance their step with the scroll (ADR 0003):
  - Section = tall runway (`.is-scrolly`); content wrapped in `.scrolly__panel`,
    pinned via `position: sticky`; the panel carries the screen gradient so the
    pinned frame stays identical to the design (verified: element geometry is
    unchanged).
  - `main.js` maps scroll progress → `activate(step)`; the step list doubles as a
    progress indicator on «Как работает». Click / arrow-key / anchor links scroll
    onto the chosen step.
  - Progressive: switched on only without `prefers-reduced-motion`, at ≥ 1000px
    wide, and when **both** cards fit the viewport height; otherwise (mobile,
    short windows, reduced motion, no JS) the original tab behaviour is kept.
  - `overflow: hidden` dropped from these two sections (sticky needs a
    non-clipping ancestor); their decoration is gradients on the section itself,
    so nothing overflows.
  - Verified end-to-end in headless Chrome (CDP) at 1280×900, 1920×1080,
    1024×800/900, 940×1200, 1280×560 and 414×812: step mapping, pinning,
    click/keyboard jump, anchor landings, live resize, reduced motion, no
    horizontal overflow, no console errors.
- **Hero layout pass (this session)** — the search field + CTA were centred in a
  flexible area while the wordmark was pinned to the bottom, leaving a large empty
  gap and pushing «Проверить утверждение» away from the divider, and the vh-based
  spacing could overflow shorter windows (MacBook Air). Rebuilt the hero as one
  flowing column: the field/CTA group is pushed up with `margin-top: auto`, the
  divider + wordmark follow with the design's gaps (CTA→divider ≈ 3.4vh,
  divider→wordmark ≈ 7vh) and a bottom margin so the wordmark never touches the
  edge. Field padding reduced to match the design height (≈132 vs 120). Verified
  at 1280×720, 1440×780/900, 1470×860, 1512×820 and 414 — hero exactly fills the
  viewport, no horizontal overflow, no console errors.
- **Nav anchor landing fix (this session)** — the header offset was written as
  `section[id] { scroll-margin-top: 96px }`, so it only applied to `<section>`
  targets. The «Контакты» link points at the contact card, which is an `<aside>`,
  so it had no offset and the card slid up under the fixed nav (landed at ~0–73px
  instead of 96px) — i.e. the nav «navigated a bit higher than it should».
  Replaced it with `scroll-padding-top: var(--anchor-offset)` on `html`, which
  applies to **every** anchor target (sections, the contact card, `#main`,
  `#top`, footer links). New token `--anchor-offset: 96px` = nav bottom (≈63px)
  + 33px clearance. Verified all four nav links land at exactly 96px below the
  viewport top at 1280×800, 1440×900 (scrollytelling on) and 414×896; no
  horizontal overflow, no console errors.

## Next (suggested)

1. Tune the scrollytelling feel on real hardware: the per-step scroll length
   (`--scrolly-step`, default `80svh`) and the enable thresholds (width ≥ 1000px
   + both cards fitting the viewport). Consider a visible "01/04" progress hint.
2. Confirm the open questions (FAQ answers Q2–Q5, testimonial-grid adaptation,
   low-contrast label/nav text, form target).
3. Optional: self-host webfonts; fine-tune spacing against per-section paddings.
4. Then commit (on user instruction).

## Notes / constraints

- **Do not commit** until the user explicitly says so.
- No build step; opens as a static file.
- The Figma **decorative dots are now hidden**, so per-section `get_node` reads
  come back small (hero ≈ 23 KB). Reading the **whole `Desktop` frame is still
  ~11.6 MB** and will trip the 16 MiB bridge limit — keep to individual
  `TV - …` frames and `save_screenshots`.
- `.figma-cache/` holds design/build screenshots during development; it is
  git-ignored.
