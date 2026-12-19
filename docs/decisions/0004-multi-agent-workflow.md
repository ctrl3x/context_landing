# 0004. Parallel agent sessions: one worktree, one branch, one port

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Elizaveta Konopyova

## Context

The landing is now being worked on by **2–3 AI agent sessions at once**. On
2026-12-19 that produced a concrete collision:

- two sessions edited the **same working directory** (the `main` checkout);
- `assets/js/main.js` was rewritten while another session was verifying a change,
  so the exact bytes that passed the checks no longer existed on disk a minute
  later — "commit what I tested" became impossible;
- a commit landed **while another session was mid-refactor**, freezing a
  temporarily broken navigation state into history;
- `docs/memory/state.md` and `open-questions.md` were written by both sessions,
  so each one kept losing the other's notes;
- "which code am I looking at?" became unanswerable: ports `5173` **and** `5177`
  served the live tree, `5189` served a **stale 19:01 snapshot** (`wt-context5`),
  and `54621` / `8760` served unrelated projects.

Git gives us exactly the tool for this — **worktrees** let several branches be
checked out at once, and each session can be served on its own port. What was
missing was a written agreement about who owns what.

## Decision

Adopt a **worktree-per-session** flow with a single integration point.

**Topology — one of each per session**

- one **worktree** (never two sessions in the same directory),
- one **branch**,
- one **preview port**.

**Roles**

- **Integrator** — exactly one session owns `main`. It creates worktrees and
  branches, verifies what comes back, merges into `main`, retires worktrees, and
  is the only writer of the shared memory files.
- **Agent** — every other session. It works on its own branch and **never**
  commits to `main` and never merges its own work.

**Branches**

- An agent branches off `main` as `agent/<name>-<topic>`
  (e.g. `agent/anim-nav-offset`). Short and specific.

**Ports**

- Serve each tree on the **first free port from `5173` upward** and record the
  assignment in `docs/memory/sessions.md`. A port always identifies one tree;
  never reuse a busy one. (`54621` / `8760` belong to other projects.)

**Registration**

- `docs/memory/sessions.md` is the **single source of truth** for "who is where":
  one row per session — name, role, branch, worktree, port, files owned, status.
  A session adds its row when it starts and marks it done when it stops.

**Hot files — one writer at a time**

- `index.html`, `assets/css/styles.css`, `assets/js/main.js` may have **one**
  owner at a time. A session claims the files in its registry row before editing.
- `docs/memory/state.md`, `design-notes.md`, `open-questions.md` and
  `docs/decisions/README.md` are **integrator-only**. An agent keeps its running
  notes in its own subsection of `docs/memory/sessions.md` and lets the
  integrator fold them into `state.md` on merge. This is what stops two sessions
  from clobbering each other's notes.
- Before editing any file, check its `mtime`. A file written seconds ago is
  probably being edited right now — wait or pick another file.

**Handoff**

- An agent finishes by updating its log and telling the user/integrator that the
  branch is ready. The integrator re-runs the checks (headless render, no console
  errors, nav landings, screenshots), merges, updates `state.md`, and closes the
  row.

**Commits** — the golden rule is unchanged: commit only when the user asks. On a
branch an agent may commit when asked; only the integrator commits to `main`.
Author identity stays `Elizaveta Konopyova <konoplyova.liza18@yandex.ru>`.

**Preview hygiene** — open the port from the registry, not a remembered one, and
hard-reload (**⌘⇧R**) because Chrome reuses cached `styles.css` / `main.js`;
headless CDP checks disable the cache explicitly.

## Consequences

- **Positive:** sessions stop overwriting each other; a verified revision stays
  on disk to be committed; every port maps to a known branch; the integration
  point (`main`) is only ever moved by one session.
- **Negative / trade-offs:** more branches and worktrees to manage, a merge step
  per feature, and `sessions.md` has to be kept current or it lies. Worktrees
  also need their own ports and servers.
- **Follow-ups:** retire the stale `wt-context5` worktree (its branch is already
  merged into `main`); rename / drop `fork/visual-fixes`; migrate the currently
  in-flight animation work out of the `main` tree onto `agent/anim-demo`.

## Alternatives considered

- **One shared tree with an advisory "in use" marker.** Simplest, but nothing
  enforces it and two agents still race the same bytes — exactly what failed.
- **A long-lived branch per agent, all in one checkout.** Impossible: git allows
  only one branch checked out per working directory.
- **Agents commit straight to `main`.** Fast, but lets a mid-refactor broken
  state into history (it already happened once).
- **A lock file committed alongside the code.** Adds ceremony and still can't
  stop a session that ignores it; the registry table is enough for 2–3 agents.
