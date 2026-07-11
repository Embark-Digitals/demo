interface ScoreRingProps {
  score: number; // 0–100
  label: string;
  size?: number;
  /** Meter semantics: fill colour follows the value band. */
  tone?: 'auto' | 'blue';
}

/** SVG donut meter. Track is a darker step of the fill's own ramp. */
export function ScoreRing({ score, label, size = 132, tone = 'auto' }: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = (clamped / 100) * c;

  const fill =
    tone === 'blue'
      ? '#2F6BFF'
      : clamped >= 75
        ? '#49B95D'
        : clamped >= 45
          ? '#F28C28'
          : '#E2535D';
  const track =
    tone === 'blue'
      ? 'rgba(47,107,255,0.18)'
      : clamped >= 75
        ? 'rgba(73,185,93,0.18)'
        : clamped >= 45
          ? 'rgba(242,140,40,0.18)'
          : 'rgba(226,83,93,0.18)';

  return (
    <div
      role="img"
      aria-label={`${label}: ${clamped} out of 100`}
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={fill}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c - filled}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold leading-none">{clamped}</span>
        <span className="mt-1 max-w-[80%] text-center text-[10px] uppercase tracking-wide text-text-muted">
          {label}
        </span>
      </div>
    </div>
  );
}
