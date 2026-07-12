# Reporting and Exports

## Reports Centre (`/reports`)

- **Sources.** 60 seeded reports (window of a 340-report logical universe)
  plus user-generated reports, merged with per-report overrides
  (favourite/schedule/archive) persisted in the store.
- **Actions.** Generate (by type, from the current simulated period and clock
  position), preview/print, duplicate, schedule (none/daily/weekly/monthly),
  favourite, archive/restore, search, filter by type, export the index.
- **Coherence.** Every report carries `supportingIds` resolved through the
  Demo Data Engine, so the records inside a report are the same records the
  rest of the workspace shows. Report previews embed the current sentiment
  and volume series, findings, risks, recommendations, a method note and the
  demo-data disclosure.
- Record drawers ("Add to report") and the broadcast player ("Mark moment")
  create evidence-pack reports linked to the originating record.

## Export Engine (`src/services/enterprise/exports.ts`)

Implemented formats only — no format is shown that does not work:

| Format | Mechanism |
| --- | --- |
| CSV | UTF-8 BOM, Excel-compatible escaping, Blob download |
| JSON | Pretty-printed with an embedded demo-data disclaimer |
| Print / PDF | Print-styled document window; the browser's dialog saves PDF |

Every `ExportMenu` receives the **currently displayed, currently filtered**
rows from its page — search results, listening feed, coverage list, alert
queue, stakeholder/influencer lists, campaign list, report index, executive
KPIs, broadcast transcripts. Exports are disabled when zero rows are shown.

Word, Excel-native, PowerPoint, PNG and SVG exports are production roadmap
items (server-side rendering); they are deliberately absent from the UI
rather than presented as broken buttons.
