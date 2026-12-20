/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'space-black': 'rgb(var(--sv-space-black) / <alpha-value>)',
        'midnight-navy': 'rgb(var(--sv-midnight-navy) / <alpha-value>)',
        'slate-pillar': 'rgb(var(--sv-slate-pillar) / <alpha-value>)',
        'electric-cyan': 'rgb(var(--sv-electric-cyan) / <alpha-value>)',
        'sky-glow': 'rgb(var(--sv-sky-glow) / <alpha-value>)',
        'pure-white': 'rgb(var(--sv-pure-white) / <alpha-value>)',
        'muted-star': 'rgb(var(--sv-muted-star) / <alpha-value>)',
        'success-mint': 'rgb(var(--sv-success-mint) / <alpha-value>)',
        'warning-amber': 'rgb(var(--sv-warning-amber) / <alpha-value>)',
        'penalty-coral': 'rgb(var(--sv-penalty-coral) / <alpha-value>)',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        silk: ['"Silkscreen"', 'monospace'],
      },
    },
  },
  plugins: [],
};
