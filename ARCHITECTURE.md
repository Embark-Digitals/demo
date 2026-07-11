# Architecture

## Overview

Insight 360 is a fully static single-page application. There is no backend: every
capability is delivered by typed mock services and a deterministic heuristic engine so the
demonstration is reliable, repeatable and honest about its own machinery.

```
UI (pages, components)
        │  props / hooks
Demo state store (React context + reducer, persisted to localStorage)
        │  service calls
Service contracts (services/contracts)
        │  implemented by
Mock services (services/mock)  ──  data/ (authored datasets)  ──  utils/analysis.ts (engine)
```

## Mock service layer and future API replacement

Four contracts in `src/services/contracts` isolate the UI from data provenance:

| Contract | Demo implementation | Production replacement |
| --- | --- | --- |
| `IntelligenceService` | Authored series + deterministic day extension | Listening providers, aggregation API |
| `PersonaService` | Eight authored synthetic personas | Governed persona registry, research-validated segments |
| `RecommendationService` | `analyseMessage` heuristic | Calibrated models behind an LLM gateway with rules |
| `GovernanceService` | In-memory stage machine | Server-side workflow with authentication and RBAC |

The UI only imports the contract types plus the mock singleton, so swapping in an
API-backed implementation is a one-file change per service.

## The heuristic analysis engine

`src/utils/analysis.ts` is a pure function: `MessageDraft → MessageAnalysis`. It checks
ten transparent signals (concrete date, eligibility detail, call to action, named channel,
document checklist, inclusive wording, clarity, length, pressure wording, blame language),
derives seven score dimensions from them, averages the six positive dimensions into a
predicted reception score, and applies the scenario's mock listening-context modifier for
the context-adjusted score. Persona reactions are computed from each persona's declared
sensitivities against the same signal report, then rendered with authored copy.

Deterministic by design: the same draft always yields the same analysis, which is what
makes the guided demo reliable. The engine is deliberately simple and documented as a
demo heuristic — it is the module a production system would replace first.

## Domain models

All models live in `src/types/domain.ts`: `IntelligenceMetric`, `SentimentPoint`, `Topic`,
`Alert`, `MessageDraft`, `MessageAnalysis`, `ScoreDimension`, `Recommendation`, `Persona`,
`PersonaReaction`, `ApprovalRecord`, `AuditEvent`, `CalibrationComparison`, `Scenario`.

## State management

A single `useReducer` store (`src/app/store.tsx`) holds the draft, the latest analysis,
the previous score (for improvement deltas), the governance stage, the append-only audit
trail, the monitoring simulation counter and the guided-tour step. Actions are validated
in the reducer (for example, governance transitions are checked against
`GovernanceService.nextStages`). The store persists to `localStorage`
(`insight360-demo-state-v1`) and `reset` restores the initial state exactly — covered by
tests.

## Routing

`HashRouter` with seven routes (`#/overview`, `#/message-lab`, `#/decision-brief`,
`#/personas`, `#/monitoring`, `#/governance`, `#/about`), an index redirect and a
catch-all redirect. Hash routing plus Vite `base: './'` means the static build works on
GitHub Pages under `/demo/`, on Vercel at the root, or from any static file server with
no rewrite rules.

## Design system

Tokens are defined in `tailwind.config.js` (surfaces, brand colours, validated chart
palette, text tokens, panel radius/shadows) and `src/index.css` (atmospheric background,
glass panels, focus states, motion discipline with `prefers-reduced-motion` support).
Charts follow fixed mark specs: 2px lines, ringed markers, thin rounded bars, one-hue
nominal bars, status colours reserved for sentiment polarity, legends plus accessible
`role="img"` summaries on every figure. The categorical chart palette was validated for
colour-vision-deficiency separation and contrast against the dark surface.

## Deployment design

GitHub Actions (`.github/workflows/deploy.yml`): push to `main` → `npm ci` → lint → test →
build → upload `dist/` as a Pages artifact → `actions/deploy-pages`. Quality gates fail
the deployment, so `main` is always demonstrably green.

## Extension points (documented, not implemented)

Real listening providers; stakeholder taxonomy; calibration datasets; retrieval-grounded
persona reactions; POPIA/GDPR-compliant data processing; organisation and tenant
management; authentication and role permissions; server-side audit storage; an LLM
gateway; human research validation; multilingual South African language support; API
embedding; production observability.
