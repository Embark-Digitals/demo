# Performance Strategy

How the demo simulates enterprise scale while staying fast and stable in a
browser.

## Logical scale vs active data

| Layer | Size |
| --- | --- |
| Declared logical universe | ~190 000 records + 10 years of history |
| Search hot windows | ~5 600–6 600 records, generated on demand |
| Feed/list windows | 120–400 records per module |
| Mounted DOM rows | ≤ 60 per list (pagination caps page size at 9–12) |
| Chart points | ≤ 120 per series (ten-year view = monthly points) |

## Techniques in use

- **Seeded on-demand generation** — records exist only when a view asks;
  bounded FIFO memo caches (≤ 4 000/kind) keep hot lists cheap and eviction
  safe because regeneration is deterministic.
- **Aggregates as functions of time** — `mentionsByDay(30)` computes 30
  points; it never scans records. Ten years of reputation history costs 120
  points.
- **Pagination everywhere** — feeds, coverage, alerts, stakeholders,
  influencers, campaigns and reports mount one page of rows; drill-downs cap
  at 24 records. (True windowed virtualisation is a documented roadmap
  optimisation; with ≤ 60 mounted rows it is not currently needed.)
- **Cached search** — memoised per query+filters, 60-hit result cap,
  scanned-window size surfaced honestly in the UI.
- **Lazy route loading** — all 11 enterprise routes are `React.lazy` chunks;
  the baseline bundle keeps its original profile (enterprise adds ~6 kB gzip
  to the shared chunk; each module chunk is 3–15 kB).
- **One timer** — a single clock interval app-wide; the broadcast player's
  playback interval is scoped to that page and cleaned up on unmount/change.
  No per-widget intervals, no `Math.random` re-renders.
- **Chart animation disabled** (`isAnimationActive={false}`) so simulation
  ticks re-render marks without animation storms; motion elsewhere respects
  `prefers-reduced-motion`.
- **localStorage persistence** is a single serialised store write per state
  change — no IndexedDB needed at current state size (a few kilobytes).

## Measured behaviour

- Production build: main bundle ~201 kB gzip (dominated by Recharts), CSS
  ~7 kB gzip; module chunks load on first navigation.
- Search over the full default window: tens of milliseconds (displayed
  per-query in the Search Centre).
- No browser-console errors on any route at 390 px or 1440 px (verified via
  headless-browser probes on both the local build and the deployed preview).

## Deliberate non-goals

Web Workers and IndexedDB were evaluated and skipped: current workloads run
well under one frame, and adding them would complicate Reset Demo's exact
baseline guarantee for no measurable gain at demo scale.
