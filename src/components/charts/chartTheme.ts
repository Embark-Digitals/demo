/** Shared Recharts styling for the dark glass surface. */

export const chartColors = {
  // Validated categorical order — assigned in sequence, never cycled.
  series: ['#2F6BFF', '#129A8A', '#D97210', '#7557D5'],
  // Status colours (reserved meaning; always paired with icon/label).
  positive: '#49B95D',
  neutral: '#7C8494',
  concerned: '#E2535D',
  grid: 'rgba(255,255,255,0.08)',
  surface: '#181B22',
};

export const tooltipStyle: React.CSSProperties = {
  backgroundColor: 'rgba(18, 21, 29, 0.96)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 12,
  color: '#F5F7FA',
  fontSize: 12,
  boxShadow: '0 12px 32px -12px rgba(0,0,0,0.6)',
};

export const tooltipLabelStyle: React.CSSProperties = {
  color: '#AEB5C2',
  fontWeight: 600,
  marginBottom: 4,
};
