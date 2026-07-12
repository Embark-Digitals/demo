# Demo Data Engine

`src/services/enterprise/demoDataEngine.ts` — the single deterministic source
of every simulated enterprise record.

## The logical universe

Declared in `universe.ts` (`LOGICAL_COUNTS`):

| Entity | Logical count | Generator |
| --- | --- | --- |
| Social posts | 124 800 | `getPost(i)` |
| Comments | 58 400 (as counts on posts) | derived |
| News articles | 26 300 | `getArticle(i)` |
| Broadcast mentions | 11 200 | `getBroadcast(i)` |
| Stakeholders | 20 500 | `getStakeholder(i)` |
| Influencers | 5 200 | `getInfluencer(i)` |
| Journalists | 2 150 | `getJournalist(i)` |
| Campaigns | 520 | `getCampaign(i)` |
| Alerts | 4 800 | `getAlert(i)` |
| Reports | 340 | `getReport(i)` |
| History depth | 10 years | timestamp spread |

The universe is **declared, never materialised**: no record exists until a
view asks for it, and nothing resembling the full dataset is shipped, stored
or loaded into memory.

## Determinism

- `seed.ts` provides FNV-1a hashing + mulberry32. `rngFor(kind, index)` yields
  a reproducible RNG per record; there is **no `Math.random`** anywhere in the
  data path.
- The same `(kind, index)` produces byte-identical records on every machine
  and visit — verified by tests including regeneration after cache eviction.
- Baseline time is pinned (`BASELINE_ISO = 2026-07-12T08:00Z`). Timestamps use
  a recency-biased curve: index 0 ≈ now, the last index ≈ ten years ago.
- "Live" records created while the clock runs come from a separate seeded
  namespace (`live-post`), so the baseline never shifts and Reset Demo is
  exact.

## Relationships

References are index arithmetic, so they never dangle: an article's
journalist is `i % journalistCount`, a post's campaign is `i % campaignCount`
(probabilistically attached), broadcast stations rotate through the station
pool. `resolveRecord(id)` maps any record id back to its record, powering
alert evidence, report supporting-records and cross-module drawers.

## Content

Name, organisation, publication, station, topic, hashtag and phrase pools are
fictional and South-African flavoured (`universe.ts`). Profile records carry
explicit fictional labelling in their copy. No real person, outlet or
organisation is referenced.

## Caching

Each generator is memoised with a bounded FIFO cache (≤ 4 000 entries per
kind). Eviction is safe because regeneration is deterministic.
