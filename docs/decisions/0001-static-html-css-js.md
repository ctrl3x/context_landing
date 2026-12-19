# 0001. Static HTML/CSS/JS, no framework

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Elizaveta Konopyova

## Context

The landing comes from a Figma design («СП_») and lives under an `html/` folder.
The team is small, the page is a single screen-flow, and it must be trivially
hostable (any static host / opening the file directly). Introducing a framework
or build step would add tooling, a dependency tree, and a CI story that the
project does not need.

## Decision

Build the landing with **plain HTML, CSS, and vanilla JavaScript**. No framework,
no bundler, no npm dependency required to ship. Design tokens are expressed as
CSS custom properties on `:root`.

## Consequences

- **Positive:** zero-dependency; opens via `file://`; easy to review and hand off;
  no build/deploy complexity.
- **Negative / trade-offs:** no component system — repeated markup must be kept
  in sync manually; more verbose JS for interactivity.
- **Follow-ups:** if the page later grows into a multi-page app with shared
  components, revisit with a build tool (Vite) via a new ADR.

## Alternatives considered

- **Vite + React + Tailwind** — better for complex state/components, but heavy
  for a single static landing page.
- **Vite + vanilla + Tailwind** — useful tooling, but still a build step and
  dependency tree for little gain here.
