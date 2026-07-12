# Enterprise Simulation Architecture

How the Enterprise Simulation Layer integrates with the baseline Insight 360
application. Companion documents: DEMO_DATA_ENGINE.md, SEARCH_ARCHITECTURE.md,
SIMULATION_ENGINE.md, REPORTING_AND_EXPORTS.md, AI_SIMULATION_MODEL.md,
PERFORMANCE_STRATEGY.md and FUNCTIONAL_MODULE_MAP.md.

## Layered view

```
Pages (7 baseline + 11 enterprise, enterprise routes lazy-loaded)
  │ shared primitives: PageHeader · RecordRow/RecordDrawer · ExportMenu
  │                    AIInsightCard · SimulationControls · pagination
Demo state store — ONE reducer (src/app/store.tsx)
  ├─ baseline slice: draft, analysis, governance stage, audit, tour
  └─ enterprise slice: clock, saved searches, alert workflow states,
     watchlists, user campaigns/reports, dashboard widgets, settings
Services
  ├─ baseline contracts + mocks (src/services/{contracts,mock})
  └─ enterprise engine (src/services/enterprise):
     seed · universe · demoDataEngine · searchIndex · aggregates ·
     aiInsight · exports
```

## Integration principles

1. **One store, one baseline.** The enterprise slice lives inside the existing
   `DemoState`. `reset` restores the entire application — baseline and
   enterprise — to the exact seeded baseline (tested).
2. **One clock.** A single interval in `DemoStateProvider` ticks
   `enterprise.clock.simMinutes`. Widgets *derive* live values from that
   number; no component owns a data timer. (The broadcast player's local
   playback position is UI state, not data.)
3. **One record universe.** Every simulated record — post, article, broadcast,
   stakeholder, influencer, journalist, campaign, alert, report — is produced
   by the Demo Data Engine from `(kind, index)`. Any module holding a record
   id can resolve it via `resolveRecord`, which is how alert evidence, report
   supporting records and drill-downs stay coherent.
4. **One search.** All search UIs call `searchIndex.search()`.
5. **One design system.** Enterprise UI reuses the recovered warm glass
   system: `surface-*` levels via `GlassPanel`, existing buttons, badges,
   chart theme and motion tokens. No parallel component set exists.

## Cross-module relationships

- Posts/articles/broadcasts reference topics, campaigns, journalists,
  publications and stations by id; arithmetic index mapping keeps references
  valid without lookup tables.
- Alerts carry `evidenceIds` pointing at the exact records that triggered
  them; the Alerts page resolves and opens them in the shared drawer.
- Saved searches double as **custom watch rules** on the Alerts page with
  live extrapolated match counts, and reopen in the Search Centre via router
  state.
- Reports carry `supportingIds`; the print preview resolves them into the
  supporting-records table.
- Campaigns appear in listening/media/broadcast records (`campaignId`), in
  stakeholder profiles, in report metadata, and link to the Message Lab.
- The synthetic focus group displays its active scenario context and reacts
  to the current draft through the baseline deterministic engine.

## Route map

Baseline (eager): `/overview`, `/message-lab`, `/decision-brief`, `/personas`,
`/monitoring`, `/governance`, `/about`.
Enterprise (lazy): `/search`, `/listening`, `/media`, `/broadcast`, `/alerts`,
`/stakeholders`, `/influencers`, `/campaigns`, `/reports`, `/executive`,
`/settings`.

## Production replacement points

Each enterprise service is a module with a stable surface. In production:
`demoDataEngine` → real ingestion APIs; `searchIndex` → a server-side index
(OpenSearch/Elastic-class); `aggregates` → a warehouse/OLAP layer;
`aiInsight` → a governed LLM gateway with retrieval grounding; `exports` →
server-rendered documents; the store's persisted slices → per-user backend
state with authentication. The UI contracts do not change.
