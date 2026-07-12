# Design Preview Status

## Status

**PARTIAL SECOND-PASS IMPLEMENTATION — AVAILABLE FOR HUMAN VISUAL REVIEW**

- **Design branch**: `design/reference-ui-alignment`
- **Preview URL**: https://embark-digitals.github.io/demo/preview/
- **Current design commit**: `053efb8` preview workflow setup commit on `design/reference-ui-alignment`
- **Production root URL**: https://embark-digitals.github.io/demo/
- **Production source branch**: `main`
- **Human visual approval**: Not granted
- **Merge status**: Not merged into `main`
- **Known limitations**: The preview workflow republishes the full GitHub Pages
  artifact with `main` at the root and the design branch under `/preview/`. A future
  root-only Pages deployment from `main` can replace the artifact; rerun the preview
  workflow when a fresh isolated design preview is needed.
