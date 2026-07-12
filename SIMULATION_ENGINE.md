# Simulation Engine

How Insight 360 simulates a live enterprise without a backend.

## The clock

One `ClockState` lives in the store: `{ running, speed, simMinutes }`.
A single interval inside `DemoStateProvider` dispatches `clock-tick` once per
real second; the tick size follows the speed:

| Speed | Simulated minutes / real second |
| --- | --- |
| Paused | 0 |
| Realistic | 1 |
| 5× | 5 |
| 20× | 20 |
| Presentation | 60 |

Controls sit in the TopBar (play/pause, speed, simulated time readout) and
Presentation Mode in Settings locks `presentation` speed with the clock
running. The clock never resumes automatically on page load, and Reset Demo
returns it to the paused baseline.

## How "live" behaviour is derived

Widgets never own timers; they compute from `simMinutes`:

- **Social Listening feed** — `getLivePost(k, simMinutes)` prepends up to 40
  deterministic live posts (one per ~6 simulated minutes) from a dedicated
  seed namespace.
- **Aggregates** — `mentionsByDay`/`sentimentByDay` nudge only the latest
  point as time advances (tested: earlier points are byte-stable).
- **Executive KPIs** — small bounded increments derived from `simMinutes`.
- **Trending hashtags** — counts scale gently with elapsed time.
- **AI insights** — context keys include the simulated hour, so briefings
  refresh coherently rather than randomly.

Because everything derives from one number, pausing pauses *everything*,
speeds are globally consistent, and the same elapsed simulated time always
produces the same state.

## Relationship to the baseline monitoring simulation

The baseline Monitoring page keeps its own explicit "Simulate next day"
step counter (`simulatedDays`, max 4) — a deliberate, presenter-controlled
narrative device from the original demo. The enterprise clock does not modify
it; both are restored by the same Reset Demo action.

## Scenarios

Ten seeded scenario presets (`src/data/scenarios.ts`) provide the narrative
contexts — including reputation crisis, broadcast misinformation, stakeholder
opposition and influencer-spike events. Each pairs a weak draft with a
rewrite that deterministically reaches approve-and-proceed, and carries a
listening-context modifier that the analysis engine applies to its scores.

## Reduced motion

`prefers-reduced-motion` collapses all animation via CSS; the clock's data
ticks are unaffected (they change values, not motion), and the staged
Message-Lab analysis runs instantly under reduced motion.
