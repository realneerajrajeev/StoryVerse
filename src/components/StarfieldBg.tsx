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

interface EmberParticle {
  bottom: string;
  left: string;
  size: string;
  delay: string;
  duration: string;
  driftX: string;
}

const STARS: StarPoint[] = [
  { top: '6%', left: '10%', size: 'w-1 h-1', delay: '0s' },
  { top: '12%', left: '24%', size: 'w-0.5 h-0.5', delay: '0.6s', slow: true },
  { top: '9%', left: '46%', size: 'w-1 h-1', delay: '1.1s', cyan: true },
  { top: '15%', left: '68%', size: 'w-1 h-1', delay: '0.4s' },
  { top: '8%', left: '88%', size: 'w-0.5 h-0.5', delay: '1.7s', slow: true },
  { top: '24%', left: '7%', size: 'w-0.5 h-0.5', delay: '1.3s' },
  { top: '28%', left: '21%', size: 'w-1 h-1', delay: '0.2s', cyan: true },
  { top: '22%', left: '79%', size: 'w-1 h-1', delay: '0.9s', slow: true },
  { top: '34%', left: '93%', size: 'w-1 h-1', delay: '1.5s' },
  { top: '46%', left: '5%', size: 'w-1 h-1', delay: '0.7s', slow: true },
  { top: '52%', left: '87%', size: 'w-1 h-1', delay: '0.3s', cyan: true },
  { top: '68%', left: '12%', size: 'w-1 h-1', delay: '1.8s', cyan: true },
  { top: '76%', left: '84%', size: 'w-1 h-1', delay: '1.0s' },
  { top: '19%', left: '38%', size: 'w-0.5 h-0.5', delay: '1.9s', cyan: true },
  { top: '17%', left: '58%', size: 'w-0.5 h-0.5', delay: '0.8s', slow: true },
];

const PORTAL_EMBERS: EmberParticle[] = [
  { bottom: '28%', left: '43%', size: 'w-1 h-1', delay: '0s', duration: '4.6s', driftX: '-14px' },
  { bottom: '32%', left: '48%', size: 'w-1.5 h-1.5', delay: '1.1s', duration: '5.4s', driftX: '10px' },
  { bottom: '26%', left: '52%', size: 'w-1 h-1', delay: '0.5s', duration: '4.9s', driftX: '18px' },
  { bottom: '35%', left: '56%', size: 'w-1 h-1', delay: '2.0s', duration: '5.8s', driftX: '-10px' },
  { bottom: '30%', left: '46%', size: 'w-1 h-1', delay: '2.7s', duration: '4.4s', driftX: '-18px' },
  { bottom: '38%', left: '54%', size: 'w-1.5 h-1.5', delay: '1.6s', duration: '5.2s', driftX: '14px' },
  { bottom: '24%', left: '50%', size: 'w-1 h-1', delay: '3.2s', duration: '6.0s', driftX: '-8px' },
  { bottom: '33%', left: '41%', size: 'w-1 h-1', delay: '0.9s', duration: '5.0s', driftX: '12px' },
];

export const StarfieldBg: React.FC<StarfieldBgProps> = ({ className = '' }) => {
  return (
    <div
      aria-hidden="true"
      data-testid="starfield-bg"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-space-black ${className}`}
    >
      {/* Bespoke 16-bit Cosmic Stone Portal & Adventurer Pixel Art Backdrop */}
      <div
        className="pixelated absolute inset-0 bg-cover bg-center bg-no-repeat opacity-90"
        style={{ backgroundImage: "url('/cosmic-portal-bg.jpg')" }}
      />

      {/* Atmospheric vignette for crisp text readability while keeping portal luminous */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(4, 7, 18, 0.22) 0%, rgba(4, 7, 18, 0.56) 55%, rgba(4, 7, 18, 0.88) 100%)',
        }}
      />

      {/* Animated swirling cyan portal energy aura */}
      <div
        className="animate-portal-pulse absolute left-1/2 top-[50%] h-[320px] w-[320px] sm:h-[460px] sm:w-[460px] rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(14, 165, 233, 0.12) 45%, transparent 72%)',
        }}
      />

      {/* Slow rotating conic portal shimmer */}
      <div
        className="animate-portal-swirl absolute left-1/2 top-[50%] h-[260px] w-[260px] sm:h-[380px] sm:w-[380px] rounded-full opacity-25 blur-xl"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, rgba(124, 200, 255, 0.55) 75deg, transparent 150deg, rgba(56, 189, 248, 0.45) 240deg, transparent 360deg)',
        }}
      />

      {/* Twinkling CSS pixel stars */}
      {STARS.map((star, idx) => (
        <span
          key={idx}
          style={{ top: star.top, left: star.left, animationDelay: star.delay }}
          className={`absolute ${star.size} ${
            star.cyan
              ? 'bg-electric-cyan shadow-[0_0_6px_rgba(56,189,248,0.85)]'
              : 'bg-pure-white shadow-[0_0_4px_rgba(255,255,255,0.7)]'
          } ${star.slow ? 'animate-pixel-twinkle-slow' : 'animate-pixel-twinkle'}`}
        />
      ))}

      {/* Rising luminous cyan portal embers */}
      {PORTAL_EMBERS.map((ember, idx) => (
        <span
          key={idx}
          style={
            {
              bottom: ember.bottom,
              left: ember.left,
              animationDelay: ember.delay,
              '--rise-duration': ember.duration,
              '--drift-x': ember.driftX,
            } as React.CSSProperties
          }
          className={`animate-ember-rise absolute ${ember.size} bg-sky-glow shadow-[0_0_8px_rgba(56,189,248,0.9)]`}
        />
      ))}

      {/* Periodic pixel shooting star across upper sky */}
      <span
        className="animate-shooting-star absolute left-[12%] top-[10%] h-[2px] w-14 bg-gradient-to-r from-transparent via-sky-glow to-pure-white opacity-0"
        style={{ animationDelay: '2.5s' }}
      />
      <span
        className="animate-shooting-star absolute left-[55%] top-[16%] h-[2px] w-12 bg-gradient-to-r from-transparent via-electric-cyan to-pure-white opacity-0"
        style={{ animationDelay: '7s' }}
      />

      {/* Subtle retro arcade CRT scanline texture */}
      <div className="crt-scanlines absolute inset-0 opacity-35" />
    </div>
  );
};
