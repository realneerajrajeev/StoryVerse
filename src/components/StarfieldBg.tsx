import React from 'react';

export interface StarfieldBgProps {
  className?: string;
}

interface StarPoint {
  top: string;
  left: string;
  size: string;
  delay: string;
  slow?: boolean;
  cyan?: boolean;
}

const STARS: StarPoint[] = [
  { top: '8%', left: '12%', size: 'w-1 h-1', delay: '0s' },
  { top: '14%', left: '28%', size: 'w-0.5 h-0.5', delay: '0.6s', slow: true },
  { top: '10%', left: '48%', size: 'w-1 h-1', delay: '1.1s', cyan: true },
  { top: '16%', left: '72%', size: 'w-1 h-1', delay: '0.4s' },
  { top: '9%', left: '88%', size: 'w-0.5 h-0.5', delay: '1.7s', slow: true },
  { top: '26%', left: '8%', size: 'w-0.5 h-0.5', delay: '1.3s' },
  { top: '30%', left: '22%', size: 'w-1 h-1', delay: '0.2s', cyan: true },
  { top: '24%', left: '80%', size: 'w-1 h-1', delay: '0.9s', slow: true },
  { top: '36%', left: '92%', size: 'w-1 h-1', delay: '1.5s' },
  { top: '48%', left: '6%', size: 'w-1 h-1', delay: '0.7s', slow: true },
  { top: '54%', left: '16%', size: 'w-0.5 h-0.5', delay: '2.0s' },
  { top: '50%', left: '85%', size: 'w-1 h-1', delay: '0.3s', cyan: true },
  { top: '64%', left: '94%', size: 'w-0.5 h-0.5', delay: '1.2s' },
  { top: '72%', left: '10%', size: 'w-1 h-1', delay: '1.8s', cyan: true },
  { top: '78%', left: '26%', size: 'w-0.5 h-0.5', delay: '0.5s', slow: true },
  { top: '82%', left: '74%', size: 'w-1 h-1', delay: '1.0s' },
  { top: '88%', left: '90%', size: 'w-1 h-1', delay: '2.2s', slow: true },
  { top: '90%', left: '42%', size: 'w-0.5 h-0.5', delay: '0.8s' },
];

export const StarfieldBg: React.FC<StarfieldBgProps> = ({ className = '' }) => {
  return (
    <div
      aria-hidden="true"
      data-testid="starfield-bg"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-space-black ${className}`}
    >
      {/* Subtle deep-space radial nebula glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(56, 189, 248, 0.16) 0%, rgba(10, 19, 44, 0.55) 38%, rgba(4, 7, 18, 1) 74%)',
        }}
      />

      {/* Twinkling CSS pixel stars */}
      {STARS.map((star, idx) => (
        <span
          key={idx}
          style={{ top: star.top, left: star.left, animationDelay: star.delay }}
          className={`absolute ${star.size} ${
            star.cyan ? 'bg-electric-cyan' : 'bg-pure-white'
          } ${star.slow ? 'animate-pixel-twinkle-slow' : 'animate-pixel-twinkle'}`}
        />
      ))}

      {/* Ancient stone pillars framing the glowing cyan energy portal */}
      <div className="absolute left-1/2 top-[46%] flex w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 items-center justify-between px-4 sm:px-10 opacity-45">
        {/* Left pixel stone pillar */}
        <div className="hidden sm:flex flex-col items-center">
          <div className="h-4 w-16 border-2 border-slate-pillar bg-midnight-navy" />
          <div className="h-64 w-12 border-x-2 border-slate-pillar bg-midnight-navy/90 shadow-[inset_-4px_0_0_rgba(56,189,248,0.18)]" />
          <div className="h-5 w-20 border-2 border-slate-pillar bg-midnight-navy" />
        </div>

        {/* Center glowing portal ring */}
        <div className="mx-auto flex items-center justify-center">
          <div className="animate-portal-pulse relative h-60 w-60 sm:h-80 sm:w-80 border-4 border-electric-cyan/40 bg-midnight-navy/30 shadow-[0_0_48px_rgba(56,189,248,0.28),inset_0_0_36px_rgba(124,200,255,0.2)]">
            <div className="absolute inset-4 border-2 border-sky-glow/35" />
            <div className="absolute inset-10 border-2 border-electric-cyan/25" />
          </div>
        </div>

        {/* Right pixel stone pillar */}
        <div className="hidden sm:flex flex-col items-center">
          <div className="h-4 w-16 border-2 border-slate-pillar bg-midnight-navy" />
          <div className="h-64 w-12 border-x-2 border-slate-pillar bg-midnight-navy/90 shadow-[inset_4px_0_0_rgba(56,189,248,0.18)]" />
          <div className="h-5 w-20 border-2 border-slate-pillar bg-midnight-navy" />
        </div>
      </div>
    </div>
  );
};
