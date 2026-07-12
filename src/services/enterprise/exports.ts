/**
 * ExportService — real downloadable sample files, always reflecting the
 * records currently on screen. Implemented formats only: CSV, JSON and
 * a print-ready HTML document (browser "Save as PDF"). Formats that are
 * not implemented are never shown as enabled.
 */

export type ExportFormat = 'csv' | 'json' | 'print';

export const EXPORT_FORMAT_LABELS: Record<ExportFormat, string> = {
  csv: 'CSV (Excel-compatible)',
  json: 'JSON',
  print: 'Print / PDF',
};

function download(filename: string, mime: string, content: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function csvEscape(v: unknown): string {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportCsv(filename: string, rows: Record<string, unknown>[]): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(',')),
  ];
  download(`${filename}.csv`, 'text/csv;charset=utf-8', '﻿' + lines.join('\r\n'));
}

export function exportJson(filename: string, payload: unknown): void {
  download(
    `${filename}.json`,
    'application/json',
    JSON.stringify(
      { disclaimer: 'Illustrative demo data — not a live public-opinion measurement.', data: payload },
      null,
      2,
    ),
  );
}

/** Opens a print-ready window with the given HTML body (user prints to PDF). */
export function exportPrint(title: string, bodyHtml: string): void {
  const w = window.open('', '_blank', 'noopener,width=900,height=700');
  if (!w) return;
  w.document.write(`<!doctype html><html lang="en-ZA"><head><meta charset="utf-8"><title>${title}</title>
  <style>
    body{font-family:Inter,system-ui,sans-serif;color:#1c1917;margin:2.5rem;line-height:1.55}
    h1{font-size:1.4rem;margin-bottom:.25rem} h2{font-size:1.05rem;margin-top:1.5rem}
    .muted{color:#78716c;font-size:.85rem}
    table{border-collapse:collapse;width:100%;margin-top:.75rem;font-size:.85rem}
    th,td{border:1px solid #d6d3d1;padding:.4rem .6rem;text-align:left}
    .disclaimer{margin-top:2rem;padding:.75rem;border:1px solid #d6d3d1;border-radius:8px;font-size:.8rem;color:#57534e}
    @media print { .noprint{display:none} }
  </style></head><body>
  <h1>${title}</h1>
  <p class="muted">Insight 360 — Intelligence Decision Studio · Generated ${new Date().toLocaleString('en-ZA')}</p>
  ${bodyHtml}
  <div class="disclaimer">Illustrative demo data — not a live public-opinion measurement. All people, organisations and publications are fictional. Synthetic AI outputs are template-based demo content.</div>
  <p class="noprint muted" style="margin-top:1.5rem">Use your browser's Print dialog to save this document as PDF.</p>
  </body></html>`);
  w.document.close();
  w.focus();
}

export function tableHtml(headers: string[], rows: string[][]): string {
  return `<table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;
}
