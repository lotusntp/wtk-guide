/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Sarabun', 'Noto Sans Thai', 'sans-serif'],
        serif: ['"Noto Serif Thai"', 'Sarabun', 'serif'],
      },
      colors: {
        ink: { 900: '#141210', 800: '#1d1a17', 700: '#2a2520', 600: '#3a332b' },
        paper: { 50: '#faf6ee', 100: '#f3ead8', 200: '#e7d9bc' },
        gold: { 300: '#e3c88a', 400: '#d4b06a', 500: '#b8924a', 600: '#8f6f33' },
        blood: { 400: '#c2453a', 500: '#a3271f', 600: '#7e1b15' },
      },
    },
  },
  plugins: [],
}
