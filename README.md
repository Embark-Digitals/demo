# Insight 360 — Intelligence Decision Studio

**Understand the conversation. Test the message. Decide with confidence.**

Insight 360 is an interactive product demonstration of an intelligence decision studio for
public-sector and civic communication teams. It shows one continuous loop —
**LISTEN → TEST → DECIDE → LEARN** — connecting listening intelligence, synthetic-audience
message testing, human-governed approval and a continuous learning comparison.

> **Demo data disclaimer**
> Everything in this application is illustrative. All listening data is hand-authored mock
> data, all scores come from transparent deterministic demo rules, and every persona is a
> synthetic research persona — not a real individual. Nothing is scraped, measured or
> published. See [SECURITY_AND_DATA_BOUNDARIES.md](SECURITY_AND_DATA_BOUNDARIES.md).

## Screenshots

_Screenshot placeholders — capture from the running app:_

| Screen | Placeholder |
| --- | --- |
| Intelligence Pulse (Overview) | `docs/screenshots/overview.png` |
| Message Lab | `docs/screenshots/message-lab.png` |
| Decision Brief | `docs/screenshots/decision-brief.png` |
| Persona Panel | `docs/screenshots/personas.png` |
| Monitoring & learning loop | `docs/screenshots/monitoring.png` |
| Governance | `docs/screenshots/governance.png` |

## Features

- **Intelligence Pulse** — executive dashboard: sentiment donut, sentiment trend, mention
  volume, share of voice, engagement, audience growth, top topics, geographic distribution,
  alerts, communication-confidence score and a weekly intelligence brief.
- **Message Lab** — draft a communication, choose objective, audiences, channels, region,
  language and risk tolerance; run a staged, deterministic analysis; three scenario presets.
- **Decision Brief** — predicted reception score, context-adjusted score, confidence,
  recommendation status, seven score dimensions, executive summary, quick wins, trade-offs,
  risks, audience breakdowns, recommended channels/timing, a recommended rewrite, and
  one-click **Apply Recommendation** + **Retest** (the score visibly improves).
- **Synthetic Persona Panel** — eight fictional stakeholder personas with reactions,
  objections and improvement suggestions; filters for segment, province, language, reaction
  and risk level.
- **Monitoring** — live-intelligence simulation with a **Simulate next day** action,
  emerging topics, channel mix, geography, and a predicted-versus-illustrative-observed
  comparison feeding the learning loop.
- **Governance** — five-stage human approval workflow, three review lanes, timestamped
  audit trail, and explicit safety controls (no autonomous publishing, ever).
- **Guided demo mode** — a nine-step tour that walks the full loop in about five minutes.
- **Evidence & Assumptions drawer** — explains exactly where every number comes from.
- **Reset Demo** — restores the entire demo to its initial state.

## Technology

React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · React Router (HashRouter) · Recharts ·
Lucide icons · Vitest + React Testing Library · ESLint + Prettier. No backend, no API keys,
no external data — the build is fully static.

## Local setup

```bash
npm install
npm run dev        # development server
```

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and produce the production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint (zero warnings allowed) |
| `npm run test` | Vitest suite (engine, store, governance, routes, accessibility labels) |
| `npm run format` | Prettier |

## Deployment

The primary deployment is **GitHub Pages** via GitHub Actions
([.github/workflows/deploy.yml](.github/workflows/deploy.yml)): every push to `main` runs
lint → test → build and deploys `dist/`.

- Expected address: **https://embark-digitals.github.io/demo/**
- Vite `base: './'` and HashRouter keep the same build working on Vercel or any static host.

See [DEPLOYMENT.md](DEPLOYMENT.md).

## Repository structure

```
src/
  app/          App shell wiring and the demo state store (reducer + localStorage)
  components/
    charts/     Recharts wrappers with accessible summaries
    layout/     AppShell, Sidebar, MobileNavigation, TopBar
    ui/         Design-system pieces (GlassPanel, ScoreRing, badges, stepper, …)
  data/         Hand-authored mock datasets (scenarios, personas, intelligence)
  features/     guidedDemo (tour steps + overlay)
  pages/        One component per route
  services/
    contracts/  Service interfaces (Intelligence, Persona, Recommendation, Governance)
    mock/       Mock implementations used by the demo
  test/         Vitest suites
  types/        Typed domain models
  utils/        Deterministic heuristic analysis engine
```

## Future production roadmap

Documented, not implemented (see [ARCHITECTURE.md](ARCHITECTURE.md)): real social-listening
providers, stakeholder taxonomy, calibration datasets, retrieval-grounded persona reactions,
POPIA/GDPR-compliant processing, tenant management, authentication and roles, server-side
audit storage, an LLM gateway, human research validation, multilingual South African language
support, API embedding and production observability.
