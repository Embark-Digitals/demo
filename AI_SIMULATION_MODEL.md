# AI Simulation Model

`src/services/enterprise/aiInsight.ts` — how "AI" works in this demo, stated
plainly: **no model is called anywhere.**

## Mechanism

`generateInsight(context)` builds a briefing from deterministic templates
selected by module (executive, listening, media, broadcast, stakeholder,
influencer, campaign, report, alert), interpolated with the current topic,
campaign and record name, plus seeded variation keyed to
`hash(module|topic|campaign|record|simHour)`. Outputs therefore:

- vary logically with the selected context,
- refresh as simulated time advances (hour granularity),
- and are perfectly reproducible (tested).

## Labelling contract

Every synthetic output renders through `AIInsightCard`, which always shows:

- the badge **"Synthetic AI output"**,
- a confidence level (low / moderate / high),
- evidence coverage (thin / partial / good),
- a human-review status (low confidence ⇒ **required**),
- an expandable assumptions-and-provenance section stating the output is
  template-based demo content, not a model inference.

Hidden chain-of-thought is never exposed — there is none to expose.

## Relationship to the message-analysis engine

The baseline Message Lab scoring (`src/utils/analysis.ts`) is a separate,
fully documented deterministic heuristic (signals → dimensions → scores) and
remains the only "analysis" applied to user-authored text. The AI simulation
never scores messages; it narrates context.

## Production path

Replace `generateInsight` with a governed LLM gateway: retrieval-grounded
context from real records, calibrated confidence, policy filters, human
review queues and full audit of prompts/outputs. The `AIInsight` type and
card contract (confidence, evidence coverage, assumptions, review status)
are designed to survive that swap unchanged.
