/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#090B0F',
          900: '#0D1016',
          800: '#12151D',
        },
        surface: {
          DEFAULT: 'rgba(24, 27, 34, 0.82)', /* Legacy */
          raised: 'rgba(255, 255, 255, 0.06)',
          border: 'rgba(255, 255, 255, 0.12)',
          /* New hierarchy */
          shell: 'rgba(15, 23, 34, 0.40)',
          panel: 'rgba(15, 23, 34, 0.65)',
          card: 'rgba(30, 41, 59, 0.85)',
          solid: 'rgba(15, 23, 34, 0.95)',
        },
        brand: {
          blue: '#2F6BFF',   /* Primary Data */
          teal: '#19B7A5',
          amber: '#F59E0B',  /* Environmental / Attention */
          green: '#49B95D',  /* Positive */
          red: '#E2535D',    /* Risk */
          purple: '#8B5CF6', /* Persona */
        },
        chart: {
          1: '#38BDF8', /* Light blue */
          2: '#2DD4BF', /* Teal */
          3: '#F59E0B', /* Amber */
          4: '#A78BFA', /* Purple */
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
          muted: '#64748B',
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
        panel: '0 18px 48px -24px rgba(0, 0, 0, 0.65)',
        glow: '0 0 0 1px rgba(255,255,255,0.06), 0 24px 60px -30px rgba(47,107,255,0.35)',
      },
    },
  },
  plugins: [],
};
