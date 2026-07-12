# Insight 360 Partner Handover

Checkpoint created: 2026-07-12. Development is deliberately paused at a stable,
verified state so a project partner can clone and continue.

## Repository

https://github.com/Embark-Digitals/demo

## Required branch

`design/reference-ui-alignment`

## Branch purpose

The canonical shared development branch. It contains the premium visual
recovery and the Enterprise Simulation Layer, and it automatically deploys to
the shared preview at **https://embark-digitals.github.io/demo/preview/**.

Do not work directly on `main` (stable production baseline, deployed at the
Pages root). Do not create additional long-lived branches — integrate here.

## Setup

```bash
git clone --branch design/reference-ui-alignment --single-branch https://github.com/Embark-Digitals/demo.git
cd demo
npm ci
npm run dev
```

Quality gates (all green at this checkpoint):

```bash
npm run lint   # ESLint, zero warnings allowed
npm run test   # Vitest — 56 tests in 5 files
npm run build  # tsc -b && vite build
```

## Current status

### Complete and verified

**Baseline product (untouched behaviour, restyled visuals)**
- Overview, Message Lab (deterministic analysis), Decision Brief
  (apply/retest, score improves 42 → 80 context-adjusted), Personas /
  synthetic focus group, Monitoring (simulate-day), Governance (5-stage
  workflow + audit trail), About, Guided Demo, Reset Demo.

**Enterprise Simulation Layer (new, all functional)**
- `src/services/enterprise/` — deterministic Demo Data Engine (declared
  logical universe: 124 800 posts, 26 300 articles, 11 200 broadcasts,
  20 500 stakeholders, 5 200 influencers, 2 150 journalists, 520 campaigns,
  4 800 alerts, 340 reports, 10 years of history; generated on demand by
  (kind, index), never materialised), hot-window boolean search with honest
  extrapolated totals, aggregate series as functions of time, synthetic AI
  insight templates, export service (CSV / JSON / print-to-PDF), single
  simulation clock (paused / realistic / 5× / 20× / presentation).
- Routes: `/search` (boolean search, facets, saved searches, history,
  suggestions), `/listening` (live feed driven by the clock, trends,
  platform/geo mix), `/media` (coverage feed, journalists, publications),
  `/broadcast` (simulated live player: play/pause/seek, rolling transcript,
  transcript search, keyword jump, mark-moment → report), `/alerts`
  (acknowledge/escalate/snooze/resolve with evidence links), `/stakeholders`
  (meters, watchlist, compare), `/influencers`, `/campaigns`
  (create/duplicate/archive/restore + performance series), `/reports`
  (generate/preview/duplicate/schedule/favourite/archive + print), 
  `/executive` (drillable KPIs, widget customisation persisted locally),
  `/settings` (appearance/notifications/users/integrations — all simulated,
  presentation mode, confirmed reset).
- Store: one enterprise slice inside the existing reducer; one app-wide
  clock ticker; Reset Demo restores the exact baseline (tested).
- Mobile: new fixed bottom tab bar (fixes a pre-existing design-branch bug
  where the inline mobile nav squeezed page content); TopBar wraps cleanly
  at 390 px; zero horizontal document overflow; zero console errors.

### Completed since the original checkpoint (2026-07-12, second session)

- Full documentation set: ENTERPRISE_SIMULATION_ARCHITECTURE.md,
  DEMO_DATA_ENGINE.md, SEARCH_ARCHITECTURE.md, SIMULATION_ENGINE.md,
  REPORTING_AND_EXPORTS.md, AI_SIMULATION_MODEL.md, PERFORMANCE_STRATEGY.md,
  ENTERPRISE_DEMO_SCRIPT.md, RESEARCH_LIMITATIONS.md, CHANGELOG 1.1.0.
- Scenario library completed: ten presets including reputation crisis,
  broadcast misinformation, stakeholder opposition and influencer spike —
  every rewrite deterministically reaches approve-and-proceed (tested).
- Cross-module linking: saved searches surface as custom watch rules on the
  Alerts page with live match counts and reopen in Search via router state;
  executive KPI drill-downs expand to 24 records; the focus group displays
  its active scenario context.

### Remaining (future work)

- Virtualised long lists (current pagination caps mounted rows ≤ 60, which is
  performant; true virtualisation is an optimisation, not a fix).
- Professional light theme (preference is recorded in Settings; theme CSS not
  built — the surface system is deliberately dark-first).
- Focus-group session builder with campaign/session history (reactions are
  already scenario- and draft-connected).
- Browser-driven E2E automation in CI (headless probes were run manually;
  unit + route coverage is in Vitest).

### Known warnings / limitations

- Vitest prints benign Recharts "width(0)/height(0)" warnings in jsdom.
- GitHub Actions notes `deploy-pages@v4` targets Node 20 (deprecation notice
  only; runs succeed). Do not upgrade workflow actions unless a run fails.
- Exports implement CSV, JSON and print-to-PDF only — by design, no format is
  shown that does not work.

## Architecture orientation (10 minutes)

1. `src/types/enterprise.ts` — all enterprise domain models.
2. `src/services/enterprise/demoDataEngine.ts` — read the header comment first.
3. `src/app/store.tsx` — enterprise slice + single clock ticker.
4. `src/components/enterprise/` — shared primitives every module uses
   (PageHeader, RecordDrawer, RecordRow, ExportMenu, AIInsightCard,
   SimulationControls, pagination, NoResults).
5. FUNCTIONAL_MODULE_MAP.md — module-to-foundation mapping.

## Rules that must hold

- All data is illustrative; every screen keeps the demo disclaimer and every
  synthetic profile keeps its fictional labelling.
- No autonomous publishing, no real scraping, no real personal data, no real
  API keys; human review stays mandatory in Governance.
- Confidential reference material (UI.jpeg, PDFs in the parent folder) is
  gitignored and must never be committed.
- Push only `design/reference-ui-alignment`; never force-push; never merge to
  `main` without the owner's decision.
- Rollback points: tag `pre-enterprise-simulation-v1` (= `3a045b1`, visual
  recovery before the enterprise layer) and `functional-baseline-v1`
  (= `c4340b7`, production baseline).

## Deployment

Push to `design/reference-ui-alignment` → `.github/workflows/deploy-preview.yml`
builds (lint → test → build) and publishes `main` to the Pages root and this
branch under `/preview/`. Verify with `gh run list` / `gh run watch <id>`, then
hard-refresh `https://embark-digitals.github.io/demo/preview/?v=<short-sha>#/overview`.
