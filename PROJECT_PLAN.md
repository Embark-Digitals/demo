# Project plan — Insight 360 demo

## Product interpretation

One coherent product, **Insight 360 — Intelligence Decision Studio**, presenting four
source concepts as connected modules of a single loop:

| Module | Role in the loop |
| --- | --- |
| Insight 360 | LISTEN — monitoring, reporting, intelligence pulse |
| SMAIT | DECIDE — recommendations, workflow, governance, brand safety |
| Radical Personas | TEST — synthetic-audience stress testing |
| Lefokisi | Example organisational workspace (“Lefokisi Demo Workspace”) |

Story: **LISTEN → TEST → DECIDE → LEARN.**

## Execution phases (all complete)

- **Phase 0 — Audit.** Inspected the working folder, reference material, git state and
  toolchain. Confidential PDFs and reference images protected by `.gitignore` before the
  first `git add`; verified untracked with `git status`.
- **Phase 1 — Foundation.** Vite + React + TypeScript + Tailwind scaffold; validated
  chart palette; design tokens; HashRouter shell with sidebar, top bar and mobile
  navigation; typed domain models; service contracts + mock implementations; GitHub
  Actions Pages workflow.
- **Phase 2 — Core product.** Overview dashboard, Message Lab with staged deterministic
  analysis, decision brief with apply/retest, synthetic persona panel with filters.
- **Phase 3 — Complete loop.** Monitoring simulation with predicted-versus-observed
  comparison, governance workflow with audit trail, nine-step guided demo, reset.
- **Phase 4 — Quality.** 23 tests across engine/store/routes; lint, type-check and
  production build green; end-to-end flow driven in a real headless browser with zero
  console errors; mobile (390px), tablet and desktop layouts verified by screenshot.
- **Phase 5 — Release.** Documentation set, incremental commits, push to
  `Embark-Digitals/demo`, Pages deployment.

## Key decisions

1. **Deterministic heuristic over fake API calls** — the demo never pretends to call a
   model; the Evidence & Assumptions drawer documents every rule.
2. **HashRouter + relative base** — one build works on Pages, Vercel and any static host.
3. **Service contracts** — mock/production swap is a one-file change per service.
4. **Honesty as a feature** — persistent disclaimers, synthetic-persona labels, simulated
   publication language, and no “verified” claims anywhere.
5. **Validated chart palette** — categorical series colours checked for CVD separation and
   contrast against the dark surface before any chart was written.

## Demo scenario

Primary: **Graduate Skills Access Programme** (fictional, non-partisan) with a weak draft
and an improved rewrite that adds eligibility, channel, documents and a call to action.
Optional presets: Community Safety Information Campaign; Public Service Access Update.
