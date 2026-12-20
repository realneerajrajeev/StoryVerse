/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'space-black': '#040712',
        'midnight-navy': '#0A132C',
        'slate-pillar': '#1B2B52',
        'electric-cyan': '#38BDF8',
        'sky-glow': '#7CC8FF',
        'pure-white': '#FFFFFF',
        'muted-star': '#94A3B8',
        'success-mint': '#4ADE80',
        'warning-amber': '#FACC15',
        'penalty-coral': '#F87171',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        silk: ['"Silkscreen"', 'monospace'],
      },
    },
  },
  plugins: [],
};
