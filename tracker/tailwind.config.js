const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { bg: v('bg'), card: v('card'), ink: v('ink'), muted: v('muted'), line: v('line'), accent: v('accent'), soft: v('soft') },
      fontFamily: { serif: ['"Cormorant Garamond"', 'serif'], sans: ['"DM Sans"', 'sans-serif'] },
      boxShadow: { soft: '0 6px 24px -10px rgba(120,100,70,.22)' },
    },
  },
  plugins: [],
};
