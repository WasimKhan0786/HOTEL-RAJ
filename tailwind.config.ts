import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F2F5F9',
          100: '#E2E8F0',
          200: '#C5D2E2',
          300: '#9BB0CB',
          400: '#6A87AD',
          500: '#45648E',
          600: '#314D73',
          700: '#243B59',
          800: '#1B2F4D',
          900: '#132238',
          950: '#0B1523',
        },
        brass: {
          100: '#FAF3E3',
          200: '#F1DFBA',
          300: '#E5C88B',
          400: '#D4B06A',
          500: '#C09547',
          600: '#9E762F',
          700: '#7C5B21',
        },
        stone: {
          50: '#FAFAF8',
          100: '#F3F1EC',
          200: '#E7E3DA',
          300: '#D5CEC0',
        },
      },
      fontFamily: {
        editorial: ['"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 35px -12px rgba(19, 34, 56, 0.08)',
        elevated: '0 22px 55px -15px rgba(19, 34, 56, 0.16)',
        brass: '0 10px 28px -8px rgba(192, 149, 71, 0.35)',
      },
    },
  },
  plugins: [],
} satisfies Config;
