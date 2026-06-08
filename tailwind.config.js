/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bgBase: 'rgb(var(--bg-base) / <alpha-value>)',
        bgSurface: 'rgb(var(--bg-surface) / <alpha-value>)',
        bgSurfaceHover: 'rgb(var(--bg-surface-hover) / <alpha-value>)',
        bgCard: 'rgb(var(--bg-card) / <alpha-value>)',
        borderColor: 'rgb(var(--border-color) / <alpha-value>)',
        borderHover: 'rgb(var(--border-hover) / <alpha-value>)',
        accentPurple: 'rgb(var(--accent-purple) / <alpha-value>)',
        accentCyan: 'rgb(var(--accent-cyan) / <alpha-value>)',
        accentEmerald: 'rgb(var(--accent-emerald) / <alpha-value>)',
        accentPink: 'rgb(var(--accent-pink) / <alpha-value>)',
        accentOrange: 'rgb(var(--accent-orange) / <alpha-value>)',
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
      },
      backdropBlur: {
        glass: '16px',
      }
    },
  },
  plugins: [],
}
