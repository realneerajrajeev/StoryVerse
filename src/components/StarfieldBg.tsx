import React from 'react';
import { useThemeStore } from '../store/useThemeStore';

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
  const theme = useThemeStore((state) => state.theme);
  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      data-testid="starfield-bg"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-space-black transition-colors duration-300 ${className}`}
    >
      {/* Bespoke 16-bit Pixel Art Backdrop (Dark Cosmic Portal vs Light Sunlit Sky Portal) */}
      <div
        className="pixelated absolute inset-0 bg-cover bg-center bg-no-repeat opacity-90 transition-all duration-300"
        style={{
          backgroundImage: isLight
            ? "url('/cosmic-portal-light-bg.jpg')"
            : "url('/cosmic-portal-bg.jpg')",
        }}
      />

      {/* Theme-aware atmospheric sky/vignette keeping text razor-sharp while showing full pixel art */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: isLight
            ? 'radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.28) 0%, rgba(235, 244, 255, 0.34) 55%, rgba(219, 234, 254, 0.55) 100%)'
            : 'radial-gradient(circle at 50% 48%, rgba(4, 7, 18, 0.22) 0%, rgba(4, 7, 18, 0.56) 55%, rgba(4, 7, 18, 0.88) 100%)',
        }}
      />

      {/* Animated swirling portal energy aura */}
      <div
        className="animate-portal-pulse absolute left-1/2 top-[50%] h-[300px] w-[300px] sm:h-[460px] sm:w-[460px] rounded-full blur-2xl"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(56, 189, 248, 0.32) 0%, rgba(250, 204, 21, 0.16) 48%, transparent 72%)'
            : 'radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(14, 165, 233, 0.12) 45%, transparent 72%)',
        }}
      />

      {/* Slow rotating conic portal shimmer */}
      <div
        className="animate-portal-swirl absolute left-1/2 top-[50%] h-[250px] w-[250px] sm:h-[380px] sm:w-[380px] rounded-full opacity-25 blur-xl"
        style={{
          background: isLight
            ? 'conic-gradient(from 0deg, transparent 0deg, rgba(2, 132, 199, 0.45) 75deg, transparent 150deg, rgba(245, 158, 11, 0.38) 240deg, transparent 360deg)'
            : 'conic-gradient(from 0deg, transparent 0deg, rgba(124, 200, 255, 0.55) 75deg, transparent 150deg, rgba(56, 189, 248, 0.45) 240deg, transparent 360deg)',
        }}
      />

      {/* Twinkling CSS pixel stars / sunlit sparkles */}
      {STARS.map((star, idx) => (
        <span
          key={idx}
          style={{ top: star.top, left: star.left, animationDelay: star.delay }}
          className={`absolute ${star.size} ${
            star.cyan
              ? 'bg-electric-cyan shadow-[0_0_6px_rgba(56,189,248,0.85)]'
              : isLight
                ? 'bg-warning-amber shadow-[0_0_6px_rgba(245,158,11,0.65)]'
                : 'bg-pure-white shadow-[0_0_4px_rgba(255,255,255,0.7)]'
          } ${star.slow ? 'animate-pixel-twinkle-slow' : 'animate-pixel-twinkle'}`}
        />
      ))}

      {/* Rising luminous portal embers */}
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
          className={`animate-ember-rise absolute ${ember.size} bg-electric-cyan shadow-[0_0_8px_rgba(56,189,248,0.9)]`}
        />
      ))}

      {/* Periodic pixel shooting star across upper sky */}
      <span
        className="animate-shooting-star absolute left-[12%] top-[10%] h-[2px] w-14 bg-gradient-to-r from-transparent via-electric-cyan to-pure-white opacity-0"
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
