# Changelog

All notable changes to the Insight 360 demo.

## [1.2.0] — 2026-07-13 (Conversational Intelligence)

### Added

- **Intelligence Assistant** (`/assistant`) — a chat-first surface over the same
  simulated universe. Ask in plain language ("What are people saying about us
  this week?", "Give me an executive reputation brief"); a deterministic intent
  router maps the question to the right capability and answers with a synthetic
  briefing, an inline tool-card (sentiment trend, executive KPIs or topic mix)
  and a deep link to the full module.
- Answers reuse the existing engines (`generateInsight`, aggregates, topic mix)
  so nothing new is fabricated: every answer carries a "Synthetic AI output"
  label, a confidence badge and a provenance note, consistent with the rest of
  the demo. No model is called.
- Conversation lives in the one `DemoState` store (`enterprise.assistant`),
  persists across reloads, is recorded in the governance audit trail, and clears
  on Reset Demo. Suggestion chips on the empty state and after each answer.
- New `Assistant` nav entry (second, after Overview) and a lazy-loaded route.
- 5 new tests (68 total): intent routing, grounded card/deep-link per intent,
  determinism, empty state and an end-to-end answer with its module link.

## [1.1.0] — 2026-07-12 (design branch — Enterprise Simulation Layer)

### Added

- Deterministic Demo Data Engine declaring a ~190 000-record logical universe
  (posts, articles, broadcasts, stakeholders, influencers, journalists,
  campaigns, alerts, reports; ten years of history) generated on demand by
  seed — never materialised or shipped.
- Central simulation clock (paused / realistic / 5× / 20× / presentation)
  with top-bar controls; all live behaviour derives from one ticker.
- Enterprise Search Centre: boolean queries, phrase search, facets, filters,
  sorting, saved searches, history, suggestions and honest extrapolated
  totals over deterministic hot windows.
- Social Listening, Media Monitoring and a simulated live Broadcast Monitor
  (play/pause/seek, rolling transcripts, transcript search, keyword jump,
  mark-moment-to-report).
- Alerts workspace with acknowledge/escalate/snooze/resolve workflow,
  evidence drill-through, and saved-search-driven custom watch rules with
  live match counts.
- Stakeholder and Influencer intelligence with meters, watchlists,
  comparison and fictional-profile labelling.
- Campaign Centre (create/duplicate/archive/restore, performance series,
  Message Lab linkage), Reports Centre (generate/preview/duplicate/schedule/
  favourite/archive with print-to-PDF) and a drillable, customisable
  Executive Centre.
- Export engine producing real files (CSV, JSON, print/PDF) from the
  currently filtered on-screen data.
- Synthetic AI briefings with confidence, evidence coverage, assumptions and
  human-review status — template-based and labelled as such.
- Functional Settings (appearance preference, notifications, simulated
  integrations, fictional users, presentation mode, confirmed reset).
- Scenario library expanded to ten presets, including reputation crisis,
  broadcast misinformation, stakeholder opposition and influencer-spike
  events — every rewrite deterministically reaches approve-and-proceed.
- Rebuilt mobile navigation as a fixed bottom tab bar (fixes squeezed
  mobile layout) and wrap-safe top bar.
- 40 new tests (63 total): engine determinism, boolean search, clock, alert
  workflow, campaign/report lifecycle, exact baseline reset, route coverage
  and scenario scoring.
- Documentation set: enterprise architecture, data engine, search,
  simulation, reporting/exports, AI model, performance strategy, enterprise
  demo script, research limitations and partner handover.

## [1.0.0] — 2026-07-12

### Added

- Initial public demo release: Insight 360 — Intelligence Decision Studio.
- Intelligence Pulse overview dashboard (sentiment, trends, topics, geography, alerts,
  confidence score, weekly brief).
- Message Lab with scenario presets, audience/channel/objective configuration and a
  staged deterministic analysis pipeline.
- Decision Brief with predicted and context-adjusted scores, seven score dimensions,
  recommendations, recommended rewrite, apply/retest flow and Evidence & Assumptions
  drawer.
- Synthetic persona panel (eight fictional personas) with reaction, objection and
  improvement copy plus segment/province/language/reaction/risk filters.
- Monitoring simulation with “Simulate next day”, emerging topics, channel mix and a
  predicted-versus-illustrative-observed learning comparison.
- Governance: five-stage approval workflow, review lanes, timestamped audit trail and
  safety controls.
- Nine-step guided demo tour and one-click demo reset.
- About / How It Works page describing the LISTEN → TEST → DECIDE → LEARN loop.
- Test suite (23 tests): heuristic engine, store, governance transitions, routes and
  accessibility labels.
- GitHub Actions workflow deploying to GitHub Pages with lint/test/build gates.
- Documentation: README, PROJECT_PLAN, DEMO_SCRIPT, ARCHITECTURE, DEPLOYMENT,
  SECURITY_AND_DATA_BOUNDARIES.
