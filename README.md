# context_landing5

Static landing page built from the Figma design «СП_».

- **Stack:** plain HTML / CSS / vanilla JS — no build step, no dependencies.
- **Design:** https://www.figma.com/design/y2IF2MxYCIyuSLp0dO9M6V/ (node `2579-4658`)

## Run locally

Just open `index.html`, or serve the folder:

```sh
python3 -m http.server 5173
# http://localhost:5173
```

## Structure

```
index.html          # the page
assets/css/         # stylesheets
assets/js/          # scripts
assets/img/         # images & icons
docs/decisions/     # decision records (ADRs)
docs/memory/        # living project notes
AGENTS.md           # guide for AI agents & contributors
```

## Contributing

See [`AGENTS.md`](./AGENTS.md). In short: match the design, keep it dependency-free,
and record decisions/memory as you go.
