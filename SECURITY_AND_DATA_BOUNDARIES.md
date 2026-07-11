# Security and data boundaries

This document states what the Insight 360 demo does **not** do, and the boundaries any
production successor must keep.

## What ships in this repository

- Application source code, authored mock datasets and documentation. Nothing else.
- **No confidential source documents are shipped.** The concept documents and reference
  images that informed this demo are excluded by `.gitignore` (all PDFs and reference
  imagery) and were never committed. All product copy in the repository is sanitised,
  fictional and illustrative.

## Data boundaries

- **No real personal data.** No names, contact details or identifiers of real people
  appear anywhere. Every persona is fictional and labelled
  “Synthetic research persona — not a real individual.”
- **No real social-media scraping or surveillance.** The “listening” data is hand-authored
  mock data. The application makes no network calls to any platform.
- **No live measurement.** Every screen carries the notice
  “Illustrative demo data — not a live public-opinion measurement.”

## Behavioural boundaries

- **No autonomous publication.** The application has no publish capability. The final
  governance stage is explicitly “Approved for Simulated Publication”.
- **No public synthetic personas.** Personas exist only as internal test readers. They
  never post, comment, amplify or interact anywhere.
- **No fake engagement.** No simulated likes, comments, grassroots support or
  impersonation of real people or organisations.
- **No political microtargeting or autonomous persuasion.** Scenarios are deliberately
  non-partisan public-information campaigns.

## Claims discipline

- **No production accuracy claims.** Scores are produced by transparent deterministic
  demo rules. Nothing is labelled “verified”; the vocabulary is *predicted reception
  score*, *context-adjusted score*, *confidence level* and *illustrative observed
  response*. The Evidence & Assumptions drawer on analysis screens explains the origin of
  every number and what real calibration would require.

## Human oversight

- **Human review is mandatory.** The governance workflow requires analyst, communications
  manager and policy review before simulated approval, with a timestamped audit trail.
  Any production version must keep a human decision between recommendation and
  publication, and an escalation rule for high-risk or misinformation-adjacent content.

## Application security posture

- Fully static build; no backend, no API keys, no secrets in the repository (`.env*` is
  gitignored as a precaution).
- The only persisted state is the demo's own progress in the visitor's `localStorage`.
- Dependencies are locked via `package-lock.json` and exercised by CI on every push.
