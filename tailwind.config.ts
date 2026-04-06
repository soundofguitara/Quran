import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        amiri: ['var(--font-amiri)', 'serif'],
        uthmani: ['var(--font-uthmani)', 'serif'],
      },
      colors: {
        gold: {
          50: '#fdf9ed',
          100: '#faf0cd',
          200: '#f4e09a',
          300: '#edc95e',
          400: '#e6b033',
          500: '#d4941c',
          600: '#b27015',
          700: '#8f5313',
          800: '#754216',
          900: '#623615',
        },
        quran: {
          light: '#f8f5f0',
          dark: '#0f172a',
          accent: '#1a6b3c',
          accentDark: '#22d170',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};

export default config;
