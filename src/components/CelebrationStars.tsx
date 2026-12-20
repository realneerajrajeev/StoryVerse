import React from 'react';

interface FallingStar {
  left: string;
  delay: string;
  duration: string;
  sizeClass: string;
  colorClass: string;
}

const CELEBRATION_STARS: FallingStar[] = [
  { left: '5%', delay: '0s', duration: '5.5s', sizeClass: 'h-2 w-2', colorClass: 'bg-warning-amber' },
  { left: '12%', delay: '1.2s', duration: '6.8s', sizeClass: 'h-1.5 w-1.5', colorClass: 'bg-electric-cyan' },
  { left: '19%', delay: '2.4s', duration: '5.2s', sizeClass: 'h-2 w-2', colorClass: 'bg-pure-white' },
  { left: '26%', delay: '0.6s', duration: '7.1s', sizeClass: 'h-1.5 w-1.5', colorClass: 'bg-sky-glow' },
  { left: '34%', delay: '3.1s', duration: '5.8s', sizeClass: 'h-2 w-2', colorClass: 'bg-warning-amber' },
  { left: '42%', delay: '1.8s', duration: '6.4s', sizeClass: 'h-1.5 w-1.5', colorClass: 'bg-electric-cyan' },
  { left: '50%', delay: '0.3s', duration: '5.6s', sizeClass: 'h-2 w-2', colorClass: 'bg-pure-white' },
  { left: '58%', delay: '2.7s', duration: '6.9s', sizeClass: 'h-1.5 w-1.5', colorClass: 'bg-warning-amber' },
  { left: '66%', delay: '1.0s', duration: '5.4s', sizeClass: 'h-2 w-2', colorClass: 'bg-sky-glow' },
  { left: '74%', delay: '3.4s', duration: '6.2s', sizeClass: 'h-1.5 w-1.5', colorClass: 'bg-electric-cyan' },
  { left: '82%', delay: '0.9s', duration: '5.9s', sizeClass: 'h-2 w-2', colorClass: 'bg-warning-amber' },
  { left: '90%', delay: '2.1s', duration: '6.6s', sizeClass: 'h-1.5 w-1.5', colorClass: 'bg-pure-white' },
];

export const CelebrationStars: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      data-testid="celebration-stars"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {CELEBRATION_STARS.map((star, index) => (
        <span
          key={index}
          className={`pixelated animate-pixel-star-fall absolute top-0 ${star.sizeClass} ${star.colorClass}`}
          style={
            {
              left: star.left,
              animationDelay: star.delay,
              '--fall-duration': star.duration,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
