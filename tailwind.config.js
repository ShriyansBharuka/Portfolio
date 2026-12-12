/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "'Archivo'", 'system-ui', 'sans-serif'],
        sans: ["'Archivo'", 'system-ui', 'sans-serif'],
        mono: ["'IBM Plex Mono'", 'ui-monospace', 'monospace'],
      },
      colors: {
        night: { DEFAULT: '#08090c', 2: '#101217', 3: '#181b22' },
        chalk: { DEFAULT: '#f1efe8', dim: '#b9b8b2', mute: '#7d808a' },
        ember: { DEFAULT: '#ff5a1f', soft: '#ff8a5c' },
        branch: '#5b97ff',
        origin: '#9aa0aa',
      },
    },
  },
  plugins: [],
}
