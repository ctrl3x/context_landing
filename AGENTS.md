# AGENTS.md

Guidance for AI agents (and humans) working in this repository. Read this first.

## What this project is

`context_landing5` — a single-page marketing **landing** built from the Figma
design file **«СП_»**. The goal is a pixel-faithful, responsive, dependency-free
static page that can be opened directly in a browser or dropped onto any static
host.

- **Design source (Figma):** file `СП_` — https://www.figma.com/design/y2IF2MxYCIyuSLp0dO9M6V/ (`node-id=2579-4658`)
- **Stack:** plain **HTML + CSS + vanilla JS** (no framework, no build step).
- **Language of UI copy:** Russian (match the design exactly).

## Golden rules

1. **Never commit unless the user explicitly asks.** Commits are made only on
   direct instruction. Work can be staged, but do not `git commit` on your own.
2. **No build tooling / no dependencies** unless the user asks. Keep it openable
   via `file://` and hostable as plain static files.
3. **Match the design.** Colors, spacing, typography, and copy come from Figma.
   When a value is unclear, check `docs/memory/design-notes.md` before inventing one.
4. **Keep it accessible & responsive.** Semantic HTML, alt text, focus states,
   and behaviour down to ~360px width are expected, not optional.
5. **Record significant decisions** as ADRs in `docs/decisions/` and keep
   `docs/memory/` current (see below).

## Working in parallel — session rules

Several agent sessions may run on this repo at once (**typically 2–3**). The
full rationale is in
[`docs/decisions/0004-multi-agent-workflow.md`](./docs/decisions/0004-multi-agent-workflow.md);
the live assignment table is
[`docs/memory/sessions.md`](./docs/memory/sessions.md). The short version:

**Starting a new session** — if you were not told otherwise you are an **agent**
(not the integrator). Before you touch any file:

1. Read [`docs/memory/sessions.md`](./docs/memory/sessions.md): it lists the
   current **integrator**, every active branch/worktree/port, and which files are
   already claimed.
2. Create your own worktree + branch off `main`:
   `git worktree add ../wt-<name> -b agent/<name>-<topic> main`, or the
   `opencode worktree_create` tool; work from that directory.
3. Take the first free port from `5173` up, serve the tree there, and **add your
   row** to `sessions.md`.
4. Do the work; keep your running notes in **your own** log section of
   `sessions.md`.
5. Finish by telling the user the branch is ready — **do not merge**, the
   integrator does that.

You should not need the user to re-explain these rules; ask only for the **task**.

**One of each per session** — one **worktree** (never share a working
directory), one **branch**, one **preview port**.

**Roles** — exactly one **integrator** session owns `main` (named in
`sessions.md`): it creates worktrees/branches, verifies what comes back, merges
into `main`, retires worktrees, and is the only writer of the shared memory
files. Every other session is an **agent**: it works on its own branch and never
commits to `main` or merges its own work.

**Branches** — agents branch off `main` as `agent/<name>-<topic>` (short and
specific, e.g. `agent/anim-nav-offset`).

**Ports** — serve each tree on the first free port from `5173` up and record it in
`sessions.md`. A port always means one tree. (`54621` / `8760` are other
projects.)

**Register first** — add your row to `docs/memory/sessions.md` before you start
and mark it done when you stop. That file is the single source of truth for "who
is where".

**Hot files — one writer at a time**

- `index.html`, `assets/css/styles.css`, `assets/js/main.js`: **one** owner at a
  time — claim the files in your registry row before editing them.
- `docs/memory/state.md`, `design-notes.md`, `open-questions.md` and
  `docs/decisions/README.md` are **integrator-only**. An agent keeps its running
  notes in its own subsection of `docs/memory/sessions.md`; the integrator folds
  them into `state.md` on merge.
- Before editing any file, check its mtime (`stat -f "%Sm %N" <file>`). A file
  written seconds ago is probably being edited right now — wait or pick another.

**Handoff** — an agent finishes by updating its log and telling the
user/integrator the branch is ready. The integrator re-runs the checks, merges,
updates `state.md`, and closes the row.

**Port reminder (mandatory)** — **every** session, agent or integrator, closes a
finished task by naming the **preview port** for the user, taken from
`sessions.md` and not from memory — one line such as
«Превью: http://localhost:5173». The user should never have to ask where to look.

**Commits** — unchanged: only when the user asks. On a branch an agent may commit
when asked; only the integrator commits to `main`.

**Preview hygiene** — open the port from `sessions.md`, not a remembered one, and
hard-reload (**⌘⇧R**): Chrome reuses cached `styles.css` / `main.js`. Headless CDP
checks must disable the cache explicitly.

## Repository layout

```
.
├── AGENTS.md              # this file
├── README.md              # human-facing overview + how to run
├── index.html             # the landing page
├── assets/
│   ├── css/               # stylesheets
│   ├── js/                # scripts
│   └── img/               # images, icons, fonts
└── docs/
    ├── decisions/         # Architecture/Design Decision Records (ADRs)
    └── memory/            # project memory: context, design tokens, open questions
```

## How to work here

### Running / previewing
Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 5173     # then visit http://localhost:5173
```

### Making design changes
1. Re-read the relevant Figma node via the `figma-bridge` MCP (use **targeted**
   `get_node` calls — never pull the whole document, it can exceed the 16 MiB
   bridge limit and disconnect the server).
2. Extract exact colors/sizes into `docs/memory/design-notes.md` (tokens).
3. Implement in HTML/CSS, reusing CSS custom properties for tokens.
4. Verify visually against the design; check mobile widths.

### Definition of done for a change
- [ ] Matches the Figma design at desktop **and** mobile widths.
- [ ] No console errors; works when opened as a static file.
- [ ] Semantic, accessible markup; interactive elements are keyboard-reachable.
- [ ] New tokens/decisions recorded in `docs/memory/` / `docs/decisions/`.
- [ ] `docs/memory/state.md` updated (what changed, what's next).

## Memory & decisions workflow

- **`docs/decisions/`** — one Markdown file per meaningful decision, named
  `NNNN-short-title.md` (see `docs/decisions/template.md`). Immutable once
  accepted; supersede with a new record instead of rewriting history.
- **`docs/memory/`** — living notes:
  - `state.md` — current status, what's done, what's next.
  - `design-notes.md` — extracted tokens, sections, and copy from Figma.
  - `open-questions.md` — unresolved items / assumptions to confirm.

Update these as part of the change, not afterwards.

## Conventions

- 2-space indentation; UTF-8; LF line endings (see `.editorconfig`).
- CSS custom properties (design tokens) declared on `:root`.
- BEM-ish class names, lowercase, hyphenated (e.g. `hero__title`).
- Vanilla JS in `assets/js/`, no globals leaking — use an IIFE or `defer` module.
- Prefer system font stack unless the design specifies a webfont; if a webfont is
  required, self-host it in `assets/img/` (or `assets/fonts/`).

## Git identity for this repo

Commits must be authored as:

```
Elizaveta Konopyova <konoplyova.liza18@yandex.ru>
```

This is configured locally in `.git/config` — don't change it.
