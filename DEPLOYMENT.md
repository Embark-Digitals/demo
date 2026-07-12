# Deployment

## Primary: GitHub Pages via GitHub Actions

Workflow: [.github/workflows/deploy.yml](.github/workflows/deploy.yml)

- Triggers on every push to `main`, plus manual `workflow_dispatch`.
- Job 1 (quality gates & build): `npm ci` → `npm run lint` → `npm run test` →
  `npm run build`, then uploads `dist/` with `actions/upload-pages-artifact`.
- Job 2 (deploy): `actions/deploy-pages` publishes to the `github-pages` environment.
- Any failing quality gate fails the run — nothing broken deploys.

Expected address: **https://embark-digitals.github.io/demo/**

## Design Preview Deployment

Workflow: [.github/workflows/deploy-preview.yml](.github/workflows/deploy-preview.yml)

- Triggers on every push to `design/reference-ui-alignment`, plus manual
  `workflow_dispatch`.
- The production root at **https://embark-digitals.github.io/demo/** is rebuilt from
  `main`.
- The design preview at **https://embark-digitals.github.io/demo/preview/** is rebuilt
  from `design/reference-ui-alignment`.
- The preview workflow checks out both branches separately, runs `npm ci`,
  `npm run lint`, `npm run test` and `npm run build` for each branch, then publishes
  one combined GitHub Pages artifact.
- The preview deployment uses the `github-pages-preview` environment so repository
  branch protection on the normal `github-pages` environment can continue protecting
  the root deployment workflow.
- Artifact layout:

```text
pages-artifact/
  index.html
  assets/
  preview/
    index.html
    assets/
```

GitHub Pages has one active artifact per repository, so every design-preview
deployment must include a fresh `main` build at the root and the design build under
`preview/`. The preview does not mean the design is final or approved. Merging the
design branch into `main` remains a separate human-approved step.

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
