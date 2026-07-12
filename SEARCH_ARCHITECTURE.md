# Search Architecture

`src/services/enterprise/searchIndex.ts` — one search service for every
module.

## Strategy: hot windows with honest extrapolation

A browser cannot scan 160 000+ logical records per keystroke, so search
operates over a **hot window** per category (`HOT_WINDOW`): the most recent
1 600 posts, 900 articles, 500 broadcasts, 900 stakeholders, 700 influencers,
450 journalists, all 520 campaigns, 700 alerts and 340 reports (~5 600–6 600
records depending on selected categories). Windows are generated on demand by
the Demo Data Engine and pass through its bounded cache.

Totals are **extrapolated from window density** to the logical universe and
labelled as estimates in the UI ("Matches (est.)"), alongside the exact
scanned-window size. The demo never pretends the whole universe was scanned.

## Query language

`parseQuery` supports: bare terms (AND semantics), explicit `AND` / `OR` /
`NOT` (or `-term`), and quoted `"exact phrases"`. Matching is scored: phrases
weigh 4, must-terms 2, should-terms 1; any failed must/phrase/NOT rejects the
record.

## Filters, sorting, facets

Structured filters run before text matching: category set, sentiment,
province, platform and date lookback (7/30/365 days or full history).
Sorting: relevance (score, then recency), newest, reach. Facets count hits by
record kind. Zero-result states are genuine and ship a complete recovery UI
(clear filters + suggested queries).

## Caching and performance

Results are memoised per `(query, filters, limit)` key (cache cleared past 40
entries and on demand). Result lists are capped at 60 hits; typical query
time is tens of milliseconds (displayed in the UI). Suggestions and history
come from a curated taxonomy pool plus the store's persisted search history.

## Integrations

- Saved searches persist in the store and surface as **custom watch rules**
  on the Alerts page, with live extrapolated match counts.
- Any module can open the Search Centre pre-filled via router state
  (`navigate('/search', { state: { query } })`).

## Production path

Replace the module with a server-side index (OpenSearch/Elastic-class),
keeping the same query grammar and result contract; the UI needs no changes.
