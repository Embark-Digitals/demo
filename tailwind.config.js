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
          DEFAULT: 'rgba(24, 27, 34, 0.82)',
          raised: 'rgba(255, 255, 255, 0.06)',
          border: 'rgba(255, 255, 255, 0.12)',
        },
        brand: {
          blue: '#2F6BFF',
          teal: '#19B7A5',
          amber: '#F28C28',
          green: '#49B95D',
          red: '#E2535D',
          purple: '#7557D5',
        },
        chart: {
          1: '#2F6BFF',
          2: '#129A8A',
          3: '#D97210',
          4: '#7557D5',
        },
        text: {
          primary: '#F5F7FA',
          secondary: '#AEB5C2',
          muted: '#7C8494',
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
