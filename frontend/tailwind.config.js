/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        fresh: '#22C55E',
        cream: '#F8FAF5',
        ink: '#1F2937',
        harvest: {
          400: '#facc15',
          500: '#EAB308',
          600: '#ca8a04',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(22, 101, 52, 0.08), 0 2px 8px -2px rgba(0, 0, 0, 0.04)',
        card: '0 10px 30px -10px rgba(22, 101, 52, 0.12)',
        elevated: '0 20px 45px -15px rgba(20, 83, 45, 0.18)',
      },
    },
  },
  plugins: [],
};
