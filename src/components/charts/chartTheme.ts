/** Shared Recharts styling for the dark glass surface. */

export const chartColors = {
  primary: '#EA580C', // brand-orange-primary
  secondary: '#0D9488', // brand-teal
  tertiary: '#FDE68A', // off-white warm highlight
  quaternary: '#D97706', // secondary amber
  positive: '#0D9488', // Used by legacy components
  neutral: '#A8A29E', // Used by legacy components
  concerned: '#EA580C', // Used by legacy components
  surface: 'rgba(255, 255, 255, 0.05)',
  series: ['#EA580C', '#0D9488', '#FDE68A', '#D97706'],
  text: {
    main: '#F5F5F4', // text-primary
    muted: '#A8A29E', // text-secondary
  },
  grid: 'rgba(255, 255, 255, 0.04)',
  tooltip: {
    bg: 'rgba(48, 44, 42, 0.9)',
    border: 'rgba(255, 255, 255, 0.08)',
  },
};

export const tooltipStyle: React.CSSProperties = {
  backgroundColor: 'rgba(48, 44, 42, 0.96)', // surface-card
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: 12,
  color: '#F5F5F4',
  fontSize: 12,
  boxShadow: '0 12px 32px -12px rgba(0,0,0,0.7)',
  backdropFilter: 'blur(16px)',
};

export const tooltipLabelStyle: React.CSSProperties = {
  color: '#A8A29E',
  fontWeight: 600,
  marginBottom: 4,
};
