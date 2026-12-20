import React from 'react';

interface IconProps {
  className?: string;
}

export const PixelPadlockIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pixelated shrink-0 ${className}`}
  >
    <rect x="4" y="1" width="4" height="1" fill="currentColor" />
    <rect x="3" y="2" width="1" height="3" fill="currentColor" />
    <rect x="8" y="2" width="1" height="3" fill="currentColor" />
    <rect x="2" y="5" width="8" height="6" fill="currentColor" />
    <rect x="5" y="7" width="2" height="2" fill="#040712" />
  </svg>
);

export const PixelStarIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 11 11"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pixelated shrink-0 ${className}`}
  >
    <rect x="5" y="0" width="1" height="11" fill="currentColor" />
    <rect x="0" y="5" width="11" height="1" fill="currentColor" />
    <rect x="4" y="3" width="3" height="5" fill="currentColor" />
    <rect x="3" y="4" width="5" height="3" fill="currentColor" />
    <rect x="5" y="5" width="1" height="1" fill="#FFFFFF" />
  </svg>
);

export const PixelArrowIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pixelated shrink-0 ${className}`}
  >
    <rect x="1" y="5" width="7" height="2" fill="currentColor" />
    <rect x="6" y="3" width="2" height="2" fill="currentColor" />
    <rect x="8" y="4" width="2" height="4" fill="currentColor" />
    <rect x="10" y="5" width="1" height="2" fill="currentColor" />
    <rect x="6" y="7" width="2" height="2" fill="currentColor" />
  </svg>
);

export const PixelCopyIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pixelated shrink-0 ${className}`}
  >
    <rect x="4" y="1" width="7" height="1" fill="currentColor" />
    <rect x="4" y="2" width="1" height="2" fill="currentColor" />
    <rect x="10" y="2" width="1" height="6" fill="currentColor" />
    <rect x="8" y="8" width="3" height="1" fill="currentColor" />
    <rect x="1" y="4" width="7" height="1" fill="currentColor" />
    <rect x="1" y="5" width="1" height="6" fill="currentColor" />
    <rect x="7" y="5" width="1" height="6" fill="currentColor" />
    <rect x="1" y="10" width="7" height="1" fill="currentColor" />
  </svg>
);

export const PixelCpuIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pixelated shrink-0 ${className}`}
  >
    <rect x="5" y="1" width="2" height="2" fill="currentColor" />
    <rect x="2" y="3" width="8" height="7" fill="currentColor" />
    <rect x="3" y="4" width="6" height="5" fill="#040712" />
    <rect x="4" y="5" width="1" height="2" fill="currentColor" />
    <rect x="7" y="5" width="1" height="2" fill="currentColor" />
    <rect x="4" y="8" width="4" height="1" fill="currentColor" />
    <rect x="1" y="5" width="1" height="3" fill="currentColor" />
    <rect x="10" y="5" width="1" height="3" fill="currentColor" />
  </svg>
);

export const PixelGroupIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 14 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pixelated shrink-0 ${className}`}
  >
    <rect x="5" y="2" width="4" height="3" fill="currentColor" />
    <rect x="4" y="6" width="6" height="4" fill="currentColor" />
    <rect x="1" y="4" width="3" height="2" fill="currentColor" />
    <rect x="0" y="7" width="3" height="3" fill="currentColor" />
    <rect x="10" y="4" width="3" height="2" fill="currentColor" />
    <rect x="11" y="7" width="3" height="3" fill="currentColor" />
  </svg>
);
