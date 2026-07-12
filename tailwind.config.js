/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#141210' /* Deep warm charcoal */,
          900: '#1A1715',
          800: '#262220' /* Smoky grey */,
        },
        surface: {
          DEFAULT: 'rgba(38, 34, 32, 0.82)',
          raised: 'rgba(255, 255, 255, 0.05)',
          border: 'rgba(255, 255, 255, 0.08)',
          /* New Material Hierarchy */
          shell: 'rgba(26, 23, 21, 0.50)' /* Deep translucent warm grey */,
          panel: 'rgba(38, 34, 32, 0.60)' /* Smoky glass with warm tint */,
          card: 'rgba(48, 44, 42, 0.80)' /* More opaque, lower blur */,
          solid: 'rgba(26, 23, 21, 0.98)' /* Predominantly solid, high readability */,
          overlay: 'rgba(20, 18, 16, 0.85)' /* Floating translucent layer */,
        },
        brand: {
          blue: '#2F6BFF' /* Legacy data accent retained for unchanged components */,
          /* Orange variants */
          orange: {
            primary: '#EA580C' /* Primary action / Primary analytical line */,
            bright: '#FB923C' /* Bright analytical orange for glow */,
            muted: '#9A3412' /* Muted orange state */,
            ambient: 'rgba(234, 88, 12, 0.12)' /* Warm ambient lighting */,
            surface: 'rgba(234, 88, 12, 0.04)' /* Soft warm surface tint */,
          },
          /* Supporting colours */
          teal: '#0D9488' /* Muted teal / cyan for supporting indicators */,
          green: '#16A34A' /* Positive / Approval */,
          red: '#DC2626' /* Risk / Contradiction */,
          purple: '#8B5CF6' /* Persona distinction */,
        },
        chart: {
          1: '#EA580C' /* Primary burnt orange */,
          2: '#FDE68A' /* Warm off-white / light yellow for contrast */,
          3: '#0D9488' /* Muted teal */,
          4: '#D97706' /* Secondary amber */,
        },
        text: {
          primary: '#F5F5F4' /* Warm off-white */,
          secondary: '#A8A29E' /* Warm muted grey */,
          muted: '#78716C' /* Darker taupe */,
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      borderRadius: {
        panel: '1.25rem',
      },
      boxShadow: {
        panel: '0 20px 40px -15px rgba(0, 0, 0, 0.7)',
        diffused: '0 30px 60px -20px rgba(0, 0, 0, 0.85)',
        'inner-glow':
          'inset 0 1px 0 0 rgba(255, 255, 255, 0.1), inset 0 0 20px 0 rgba(234, 88, 12, 0.02)',
        'inner-glow-strong':
          'inset 0 1px 0 0 rgba(255, 255, 255, 0.15), inset 0 0 30px 0 rgba(234, 88, 12, 0.05)',
      },
      backgroundImage: {
        'ambient-radial':
          'radial-gradient(circle at 40% 0%, rgba(234, 88, 12, 0.15) 0%, rgba(20, 18, 16, 0) 60%)',
      },
    },
  },
  plugins: [],
};
