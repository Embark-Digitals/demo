# Deployment

## Primary: GitHub Pages via GitHub Actions

Workflow: [.github/workflows/deploy.yml](.github/workflows/deploy.yml)

- Triggers on every push to `main`, plus manual `workflow_dispatch`.
- Job 1 (quality gates & build): `npm ci` → `npm run lint` → `npm run test` →
  `npm run build`, then uploads `dist/` with `actions/upload-pages-artifact`.
- Job 2 (deploy): `actions/deploy-pages` publishes to the `github-pages` environment.
- Any failing quality gate fails the run — nothing broken deploys.

Expected address: **https://embark-digitals.github.io/demo/**

### One-time repository activation

If Pages has never been enabled for the repository:

> Repository → Settings → Pages → Build and deployment → Source → **GitHub Actions**

After that, re-run the workflow (or push) and the site goes live.

## Why the build is host-agnostic

- `vite.config.ts` sets `base: './'` — all asset URLs are relative.
- `HashRouter` keeps routing client-side with no server rewrites.

The same `dist/` therefore works on GitHub Pages under `/demo/`, on Vercel at the root
(framework preset: Vite; build `npm run build`; output `dist`), or from any static file
server.

## Local verification

```bash
npm run build
npm run preview   # serves dist/ at http://localhost:4173
```

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| 404 on the Pages URL | Pages source not set to GitHub Actions (see activation above) |
| Workflow fails at lint/test/build | Reproduce locally with the same command; fix before pushing |
| Blank page on a static host | Ensure the host serves `index.html` and assets from the same directory; no rewrites are needed |
