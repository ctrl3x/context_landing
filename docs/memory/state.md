# State

_Last updated: 2026-12-19_

## Current status

✅ Initial **full version** of the landing is in place and has been **corrected
against the design** — all sections of the Figma file «СП_» render correctly at
desktop (1280) and mobile (414), with the brand, labels, ratings and wordmark
matching the design.

Nothing has been committed yet — everything is staged (`git add` only).
**Awaiting the user's go-ahead to commit.**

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

## Next (suggested)

1. Confirm the open questions (FAQ answers Q2–Q5, testimonial-grid adaptation,
   low-contrast label/nav text, form target).
2. Optional: self-host webfonts; fine-tune spacing against per-section paddings.
3. Then commit (on user instruction).

## Notes / constraints

- **Do not commit** until the user explicitly says so.
- No build step; opens as a static file.
- The Figma **decorative dots are now hidden**, so per-section `get_node` reads
  come back small (hero ≈ 23 KB). Reading the **whole `Desktop` frame is still
  ~11.6 MB** and will trip the 16 MiB bridge limit — keep to individual
  `TV - …` frames and `save_screenshots`.
- `.figma-cache/` holds design/build screenshots during development; it is
  git-ignored.
