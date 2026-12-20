import React from 'react';
import type { PresetAvatarId } from '../types/game';
import { PixelAvatarSvg } from './PixelAvatars';

export interface AvatarDisplayProps {
  avatarType: 'preset' | 'uploaded';
  avatarValue: string;
  alt?: string;
  sizeClass?: string;
  className?: string;
}

const PRESET_SET = new Set<string>(['astronaut', 'wizard', 'robot', 'explorer', 'cat']);

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({
  avatarType,
  avatarValue,
  alt = 'Player avatar',
  sizeClass = 'w-14 h-14',
  className = '',
}) => {
  if (avatarType === 'uploaded' && avatarValue) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border-2 border-electric-cyan bg-space-black ${sizeClass} ${className}`}
      >
        <img
          src={avatarValue}
          alt={alt}
          className="pixelated h-full w-full object-cover"
        />
      </div>
    );
  }

  const presetId: PresetAvatarId = PRESET_SET.has(avatarValue)
    ? (avatarValue as PresetAvatarId)
    : 'astronaut';

  return (
    <div
      className={`relative shrink-0 overflow-hidden border-2 border-electric-cyan bg-midnight-navy ${sizeClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      <PixelAvatarSvg id={presetId} />
    </div>
  );
};
