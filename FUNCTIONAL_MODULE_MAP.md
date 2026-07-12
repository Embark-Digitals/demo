# Functional module map — Enterprise Simulation Layer

How the enterprise expansion integrates with the existing Insight 360 application.
Nothing existing is replaced: the baseline routes, store, mock services, heuristic
engine, guided demo, governance and safety logic all remain, and new modules plug
into the same store, design system and audit trail.

## Integration principles

1. **One store.** The enterprise slice lives inside the existing `DemoState`
   (`src/app/store.tsx`), so Reset Demo restores one baseline for everything.
2. **One clock.** A single ticker in `DemoStateProvider` advances
   `enterprise.clock.simMinutes`; every "live" widget derives from that value.
   No per-widget intervals.
3. **One data source.** `src/services/enterprise/demoDataEngine.ts` generates every
   simulated record deterministically from (kind, index). The logical universe
   (124 800 posts, 26 300 articles, 11 200 broadcasts, 20 500 stakeholders,
   5 200 influencers, 2 150 journalists, 520 campaigns, 4 800 alerts, 340 reports,
   10 years of history) is *declared*, never materialised.
4. **One search.** `searchIndex.ts` scans deterministic hot windows per category
   and extrapolates totals honestly.
5. **One design system.** All new UI uses the existing surfaces (`GlassPanel`
   levels), buttons, badges, chart theme and motion tokens.

## Module → foundation mapping

| Module (route) | Data source | Store slice | Shared components |
| --- | --- | --- | --- |
| Search Centre `/search` | searchIndex over all categories | savedSearches, searchHistory | DataToolbar, ResultList, RecordDrawer |
| Social Listening `/listening` | getPost + getLivePost + aggregates | clock | FeedList, charts, AIInsightCard |
| Media Monitoring `/media` | getArticle, journalists, publications | clock | FeedList, charts, RecordDrawer |
| Broadcast Monitoring `/broadcast` | getBroadcast + getTranscript | clock | TranscriptPlayer, AIInsightCard |
| Alerts (rail + `/search` facet) | getAlert + evidence resolveRecord | alertStates | AlertRow, RecordDrawer |
| Stakeholders `/stakeholders` | getStakeholder + organisations | watchlist | ProfileDrawer, DataToolbar |
| Influencers `/influencers` | getInfluencer | watchlist | ProfileDrawer, DataToolbar |
| Campaign Centre `/campaigns` | getCampaign + userCampaigns | userCampaigns, archivedCampaignIds | CampaignCard, RecordDrawer |
| Reports Centre `/reports` | getReport + userReports | userReports, reportOverrides | ReportRow, ExportMenu |
| Executive Centre `/executive` | aggregates.executiveKpis + drill via engine | dashboardWidgets | KpiTile, charts, AIInsightCard |
| Settings `/settings` | — | settings | forms |

## Existing modules that gain connections (unchanged behaviour)

- **Message Lab / Decision Brief / Personas / Governance** — untouched flows; the
  campaign detail view links into Message Lab, and governance audit records the
  new enterprise actions (searches saved, alerts acknowledged, reports generated,
  simulation speed changes) in the same trail.
- **Monitoring** — keeps its existing simulate-day loop; enterprise live feeds use
  the new clock without altering it.
- **Guided demo** — preserved verbatim; Presentation Mode reuses it plus the
  presentation clock speed.

## Performance strategy (summary)

On-demand seeded generation with a bounded memo cache (≤4 000 records/kind);
aggregates are O(points) functions of time, not record scans; feeds render
paginated/windowed slices (≤60 rows mounted); search results capped at 60 hits
with cached query results; new routes are lazy-loaded so the baseline bundle
stays lean. Full details in PERFORMANCE_STRATEGY.md.
