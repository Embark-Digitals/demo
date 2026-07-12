import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download } from 'lucide-react';
import { Button } from '../ui/Button';
import {
  EXPORT_FORMAT_LABELS,
  exportCsv,
  exportJson,
  exportPrint,
  tableHtml,
  type ExportFormat,
} from '../../services/enterprise/exports';

interface ExportMenuProps {
  filename: string;
  title: string;
  /** Rows reflecting exactly what is currently displayed/filtered. */
  rows: Record<string, unknown>[];
  formats?: ExportFormat[];
}

/** Export the currently displayed dataset as a real downloadable file. */
export function ExportMenu({ filename, title, rows, formats = ['csv', 'json', 'print'] }: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const run = (format: ExportFormat) => {
    setOpen(false);
    if (rows.length === 0) return;
    if (format === 'csv') exportCsv(filename, rows);
    else if (format === 'json') exportJson(filename, rows);
    else {
      const headers = Object.keys(rows[0]);
      exportPrint(
        title,
        `<p class="muted">${rows.length} records — reflects the current on-screen filters.</p>` +
          tableHtml(
            headers,
            rows.slice(0, 60).map((r) => headers.map((h) => String(r[h] ?? ''))),
          ),
      );
    }
  };

  return (
    <div className="relative" ref={ref}>
      <Button
        variant="secondary"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        disabled={rows.length === 0}
        icon={<Download size={14} aria-hidden="true" />}
      >
        Export
        <ChevronDown size={13} aria-hidden="true" />
      </Button>
      {open && (
        <div
          role="menu"
          aria-label="Export formats"
          className="surface-solid absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-white/10 p-1.5 shadow-diffused rise-in"
        >
          {formats.map((f) => (
            <button
              key={f}
              role="menuitem"
              type="button"
              onClick={() => run(f)}
              className="transition-soft block w-full rounded-lg px-3 py-2 text-left text-[13px] text-text-secondary hover:bg-white/5 hover:text-text-primary"
            >
              {EXPORT_FORMAT_LABELS[f]}
            </button>
          ))}
          <p className="px-3 py-1.5 text-[10px] text-text-muted border-t border-white/5 mt-1">
            Exports contain the currently filtered demo data.
          </p>
        </div>
      )}
    </div>
  );
}
