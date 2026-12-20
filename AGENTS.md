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
6. **Spend context deliberately.** One task = one session; never drag heavy
   artifacts (SVG dumps, PNGs, whole Figma JSON) into context. See
   [`docs/decisions/0007-context-cost-discipline.md`](./docs/decisions/0007-context-cost-discipline.md)
   and the **Cost discipline** section below.

## Working in parallel — session rules

Several agent sessions may run on this repo at once (**typically 2–3**). The
full rationale is in
[`docs/decisions/0004-multi-agent-workflow.md`](./docs/decisions/0004-multi-agent-workflow.md);
the live assignment table is
[`docs/memory/sessions.md`](./docs/memory/sessions.md). The short version:

**Right-size the process first** (ADR 0007). A worktree + branch + port is **not
free** — isolation, extra ports, a registry row and a separate integrator pass all
cost real money. Create them **only when a second session is actually running in
parallel** and you will touch a hot file (`index.html`, `styles.css`, `main.js`).
For solo/sequential work — and for any change under ~20 lines — **stay in `main`**.

**Starting a new session** — if you were not told otherwise you are an **agent**
(not the integrator). Before you touch any file:

1. Read [`docs/memory/sessions.md`](./docs/memory/sessions.md): it lists the
   current **integrator**, every active branch/worktree/port, and which files are
   already claimed.
2. **If isolation is genuinely needed** (real parallelism): create a worktree +
   branch off `main` —
   `git worktree add ../wt-<name> -b agent/<name>-<topic> main`, or the
   `opencode worktree_create` tool — take the first free port from `5173` up, and
   **add your row** to `sessions.md`. Otherwise work directly in `main`.
3. Do the work; keep your running notes in **your own** log section of
   `sessions.md` (the live file is a digest — detail goes to
   `docs/memory/archive/`).
4. Finish by telling the user the branch is ready — **do not merge**, the
   integrator does that.

You should not need the user to re-explain these rules; ask only for the **task**.

**One of each per session** — one **worktree** (never share a working
directory), one **branch**, one **preview port**.

**Roles** — exactly one **integrator** session owns `main` (named in
`sessions.md`): it creates worktrees/branches, verifies what comes back, merges
into `main`, retires worktrees, and is the only writer of the shared memory
files. Every other session is an **agent**: it works on its own branch and never
commits to `main` or merges its own work. (When nothing is running in parallel,
there is no split — one session is both.)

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
updates `state.md`, and closes the row. For a **small diff** one verification
command in the integrator's session is enough — don't stand up a whole session
just to re-check it (that was 32 ₽ on the last build).

**Port reminder (mandatory)** — **every** session, agent or integrator, closes a
finished task by naming the **preview port** for the user, taken from
`sessions.md` and not from memory — one line such as
«Превью: http://localhost:5173». The user should never have to ask where to look.

**Commits** — unchanged: only when the user asks. On a branch an agent may commit
when asked; only the integrator commits to `main`.

**Preview hygiene** — open the port from `sessions.md`, not a remembered one, and
hard-reload (**⌘⇧R**): Chrome reuses cached `styles.css` / `main.js`. Headless CDP
checks must disable the cache explicitly.

## Cost discipline

Context is billed. On this landing the 2026-12 build cost **≈800 ₽**, and the
measurements (ADR 0007) were blunt: **54 % was re-reading the context**
(cache-read), **24 % was reasoning**, and **43 % of the bill went to agent
worktrees** — process, not product. Keep these rules:

- **One task = one session.** Finish the task and stop; don't stack unrelated
  requests in a long-lived session. If a session reaches a **third context
  compaction**, stop and split the work instead of continuing.
- **Right-sized process.** Worktree/branch/port/integrator only for *real*
  parallelism on hot files. A change under ~20 lines: edit `main` directly, no
  worktree, no ADR, no separate integrator session. When nothing runs in parallel,
  one session is both agent and integrator.
- **Token hygiene — do not read heavy artifacts into context.** Never load
  `demo/_figsvg/*.svg` (raw path data), PNG/screenshot files, or whole Figma JSON.
  Use targeted `get_node`, `grep`, or `read` with `offset`/`limit` and slices.
- **Look values up, don't re-derive them.** Design numbers live in
  `docs/memory/design-notes.md`; read them there instead of inferring from a
  screenshot (reasoning tokens are the second-biggest line item).
- **Keep memory small.** `docs/memory/sessions.md` ≤ ~150 lines and `state.md` a
  digest; push detail to `docs/memory/archive/`.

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
├── demo/                  # standalone playgrounds for animation variants
└── docs/
    ├── decisions/         # Architecture/Design Decision Records (ADRs)
    └── memory/            # project memory: digest + registry
        └── archive/       # verbatim history, read on demand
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
- **`docs/memory/`** — living notes, kept **small** (they are read every session):
  - `state.md` — **digest**: current status, one line per shipped item + commit,
    what's next.
  - `design-notes.md` — extracted tokens, sections, and copy from Figma.
  - `open-questions.md` — unresolved items / assumptions to confirm.
  - `sessions.md` — the live registry (tables + the current log only).
  - `archive/` — verbatim history (`sessions-logs-*.md`, `state-done-*.md`).
    Append when a live file would outgrow its cap; read on demand only.

Update these as part of the change, not afterwards. The live files answer *"what
is true now"*; `archive/` answers *"how did we get here"*. Caps (ADR 0007):
`sessions.md` ≤ ~150 lines, `state.md` a digest.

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
