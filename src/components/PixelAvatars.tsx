import React from 'react';
import type { PresetAvatarId } from '../types/game';

export interface PresetAvatarMeta {
  id: PresetAvatarId;
  label: string;
}

export const PRESET_AVATARS: PresetAvatarMeta[] = [
  { id: 'astronaut', label: 'Astronaut' },
  { id: 'wizard', label: 'Wizard' },
  { id: 'robot', label: 'Robot' },
  { id: 'explorer', label: 'Explorer' },
  { id: 'cat', label: 'Cat' },
];

interface PixelAvatarSvgProps {
  id: PresetAvatarId;
  className?: string;
}

export const PixelAvatarSvg: React.FC<PixelAvatarSvgProps> = ({
  id,
  className = 'w-full h-full',
}) => {
  switch (id) {
    case 'astronaut':
      return (
        <svg viewBox="0 0 16 16" className={`pixelated ${className}`} aria-hidden="true">
          <rect width="16" height="16" fill="#0A132C" />
          <rect x="4" y="2" width="8" height="2" fill="#FFFFFF" />
          <rect x="3" y="4" width="10" height="6" fill="#FFFFFF" />
          <rect x="5" y="5" width="6" height="4" fill="#38BDF8" />
          <rect x="6" y="5" width="2" height="1" fill="#7CC8FF" />
          <rect x="4" y="10" width="8" height="2" fill="#94A3B8" />
          <rect x="3" y="12" width="10" height="4" fill="#FFFFFF" />
          <rect x="6" y="13" width="4" height="2" fill="#38BDF8" />
          <rect x="7" y="13" width="2" height="1" fill="#FACC15" />
        </svg>
      );
    case 'wizard':
      return (
        <svg viewBox="0 0 16 16" className={`pixelated ${className}`} aria-hidden="true">
          <rect width="16" height="16" fill="#0A132C" />
          <rect x="7" y="1" width="2" height="2" fill="#38BDF8" />
          <rect x="5" y="3" width="6" height="2" fill="#1B2B52" />
          <rect x="4" y="5" width="8" height="2" fill="#1B2B52" />
          <rect x="7" y="4" width="2" height="2" fill="#FACC15" />
          <rect x="2" y="7" width="12" height="1" fill="#38BDF8" />
          <rect x="4" y="8" width="8" height="4" fill="#FDE68A" />
          <rect x="5" y="9" width="2" height="1" fill="#040712" />
          <rect x="9" y="9" width="2" height="1" fill="#040712" />
          <rect x="4" y="12" width="8" height="4" fill="#FFFFFF" />
          <rect x="3" y="13" width="2" height="3" fill="#1B2B52" />
          <rect x="11" y="13" width="2" height="3" fill="#1B2B52" />
        </svg>
      );
    case 'robot':
      return (
        <svg viewBox="0 0 16 16" className={`pixelated ${className}`} aria-hidden="true">
          <rect width="16" height="16" fill="#0A132C" />
          <rect x="7" y="1" width="2" height="2" fill="#FACC15" />
          <rect x="7" y="3" width="2" height="1" fill="#94A3B8" />
          <rect x="3" y="4" width="10" height="7" fill="#94A3B8" />
          <rect x="4" y="5" width="8" height="5" fill="#1B2B52" />
          <rect x="5" y="6" width="2" height="2" fill="#4ADE80" />
          <rect x="9" y="6" width="2" height="2" fill="#4ADE80" />
          <rect x="5" y="9" width="6" height="1" fill="#38BDF8" />
          <rect x="2" y="6" width="1" height="3" fill="#7CC8FF" />
          <rect x="13" y="6" width="1" height="3" fill="#7CC8FF" />
          <rect x="4" y="12" width="8" height="4" fill="#94A3B8" />
          <rect x="6" y="13" width="4" height="2" fill="#38BDF8" />
        </svg>
      );
    case 'explorer':
      return (
        <svg viewBox="0 0 16 16" className={`pixelated ${className}`} aria-hidden="true">
          <rect width="16" height="16" fill="#0A132C" />
          <rect x="4" y="2" width="8" height="2" fill="#FACC15" />
          <rect x="3" y="4" width="10" height="2" fill="#B45309" />
          <rect x="4" y="6" width="8" height="5" fill="#FDE68A" />
          <rect x="4" y="7" width="3" height="2" fill="#38BDF8" />
          <rect x="9" y="7" width="3" height="2" fill="#38BDF8" />
          <rect x="7" y="7" width="2" height="1" fill="#1B2B52" />
          <rect x="6" y="10" width="4" height="1" fill="#040712" />
          <rect x="3" y="11" width="10" height="5" fill="#4ADE80" />
          <rect x="5" y="11" width="6" height="2" fill="#F87171" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 16 16" className={`pixelated ${className}`} aria-hidden="true">
          <rect width="16" height="16" fill="#0A132C" />
          <rect x="3" y="2" width="2" height="3" fill="#7CC8FF" />
          <rect x="11" y="2" width="2" height="3" fill="#7CC8FF" />
          <rect x="4" y="3" width="1" height="2" fill="#F87171" />
          <rect x="11" y="3" width="1" height="2" fill="#F87171" />
          <rect x="3" y="5" width="10" height="7" fill="#7CC8FF" />
          <rect x="5" y="7" width="2" height="2" fill="#040712" />
          <rect x="9" y="7" width="2" height="2" fill="#040712" />
          <rect x="5" y="7" width="1" height="1" fill="#FFFFFF" />
          <rect x="9" y="7" width="1" height="1" fill="#FFFFFF" />
          <rect x="7" y="9" width="2" height="1" fill="#F87171" />
          <rect x="4" y="12" width="8" height="4" fill="#38BDF8" />
          <rect x="6" y="12" width="4" height="2" fill="#FFFFFF" />
        </svg>
      );
  }
};
