# legal

Central host for the app pipeline's privacy policies and terms of use.
One GitHub Pages site, stable URLs, shared templates.

- Per-app specifics: `apps/<slug>.json`
- Templates: `templates/{privacy,terms}.html` + `style.css`
- Build: `node scripts/build.mjs` → `<slug>/{privacy,terms}/index.html`
- Live: `https://jamalmulla.github.io/legal/<slug>/privacy/` and `/terms/`

New app: add `apps/<slug>.json`, run the build, commit. That's the pipeline step.
