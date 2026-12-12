/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Archivo'", 'system-ui', 'sans-serif'],
        mono: ["'IBM Plex Mono'", 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: '#f4f2ec',
        card: '#ffffff',
        ink: { DEFAULT: '#16181d', soft: '#2b2e35', muted: '#4a4d55' },
        rule: '#d8d4c9',
        line: { DEFAULT: '#c2410c', soft: '#f6c9b3' },
        branch: '#2563a8',
        origin: '#8a8f98',
      },
    },
  },
  plugins: [],
}
