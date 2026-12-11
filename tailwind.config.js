/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#0A0A0B',
        graphite: '#111113',
        raised: '#17171A',
        ink: '#E8E8EA',
        muted: '#9A9AA0',
        faint: '#5C5C63',
        risk: '#B4554F',
      },
      fontFamily: {
        sans: ['Geist', 'Inter Tight', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.045em',
        technical: '0.16em',
        wide2: '0.28em',
      },
      screens: {
        xs: '480px',
      },
    },
  },
  plugins: [],
}
