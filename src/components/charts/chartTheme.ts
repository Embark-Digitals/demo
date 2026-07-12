/** Shared Recharts styling for the dark glass surface. */

export const chartColors = {
  // Validated categorical order — assigned in sequence, never cycled.
  series: ['#38BDF8', '#2DD4BF', '#F59E0B', '#A78BFA'], // Light blue, Teal, Amber, Purple
  // Status colours (reserved meaning; always paired with icon/label).
  positive: '#49B95D',
  neutral: '#94A3B8',
  concerned: '#E2535D',
  grid: 'rgba(255,255,255,0.05)', // Minimal grid line presence
  surface: 'rgba(30, 41, 59, 0.85)', // surface-card equivalent
};

export const tooltipStyle: React.CSSProperties = {
  backgroundColor: 'rgba(30, 41, 59, 0.96)', // surface-card
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 12,
  color: '#F8FAFC',
  fontSize: 12,
  boxShadow: '0 12px 32px -12px rgba(0,0,0,0.6)',
  backdropFilter: 'blur(12px)',
};

export const tooltipLabelStyle: React.CSSProperties = {
  color: '#94A3B8',
  fontWeight: 600,
  marginBottom: 4,
};
