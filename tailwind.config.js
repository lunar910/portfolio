/** @type {import('tailwindcss').Config} */
const v = (n) => `rgb(var(--${n}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { hot: v('hot'), hot2: v('hot2'), ink: v('ink'), paper: v('paper'), cream: v('cream'), mid: v('mid'), cyan: v('cyan'), elec: v('elec'), deep: v('deep') },
      fontFamily: {
        display: ['Anton', 'Impact', 'sans-serif'],
        body: ['"Barlow Semi Condensed"', 'system-ui', 'sans-serif'],
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
      // Ombres dures dont la direction suit la « lampe » (--sx / --sy posés par src/lamp.js, 1 par défaut)
      boxShadow: Object.fromEntries([
        ['hotxl', 12, 'hot'], ['hot', 8, 'hot'], ['hotsm', 5, 'hot'], ['hotxs', 4, 'hot'],
        ['ink', 8, 'ink'], ['inksm', 4, 'ink'],
        ['paperxl', 10, 'paper'], ['papermd', 6, 'paper'], ['papersm', 5, 'paper'], ['paperxs', 4, 'paper'],
      ].map(([k, n, c]) => [k, `calc(var(--sx,1)*${n}px) calc(var(--sy,1)*${n}px) 0 rgb(var(--${c}))`])),
    },
  },
  plugins: [],
}
