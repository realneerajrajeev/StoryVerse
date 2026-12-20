import React from 'react';

interface PixelStarRatingProps {
  rating: number; // 0.5 - 5.0 in 0.5 increments
}

type StarState = 'full' | 'half' | 'empty';

function getStarState(index: number, rating: number): StarState {
  const starNumber = index + 1;
  if (rating >= starNumber) return 'full';
  if (rating >= starNumber - 0.5) return 'half';
  return 'empty';
}

const PixelRatingStarSvg: React.FC<{ state: StarState; index: number }> = ({
  state,
  index,
}) => {
  const fillColor = '#FACC15';
  const emptyColor = '#1B2B52';
  const leftFill = state === 'full' || state === 'half' ? fillColor : emptyColor;
  const rightFill = state === 'full' ? fillColor : emptyColor;

  return (
    <svg
      key={index}
      viewBox="0 0 10 10"
      className="pixelated h-7 w-7 sm:h-8 sm:w-8"
      aria-hidden="true"
      data-star-state={state}
    >
      {/* Left half of 16-bit pixel star */}
      <rect x="4" y="0" width="1" height="2" fill={leftFill} />
      <rect x="3" y="2" width="2" height="1" fill={leftFill} />
      <rect x="0" y="3" width="5" height="2" fill={leftFill} />
      <rect x="1" y="5" width="4" height="1" fill={leftFill} />
      <rect x="2" y="6" width="3" height="2" fill={leftFill} />
      <rect x="1" y="8" width="2" height="2" fill={leftFill} />

      {/* Right half of 16-bit pixel star */}
      <rect x="5" y="0" width="1" height="2" fill={rightFill} />
      <rect x="5" y="2" width="2" height="1" fill={rightFill} />
      <rect x="5" y="3" width="5" height="2" fill={rightFill} />
      <rect x="5" y="5" width="4" height="1" fill={rightFill} />
      <rect x="5" y="6" width="3" height="2" fill={rightFill} />
      <rect x="7" y="8" width="2" height="2" fill={rightFill} />
    </svg>
  );
};

export const PixelStarRating: React.FC<PixelStarRatingProps> = ({ rating }) => {
  const clamped = Math.min(5, Math.max(0, rating));

  return (
    <div
      data-testid="pixel-star-rating"
      aria-label={`${clamped} out of 5 stars`}
      role="img"
      className="inline-flex items-center justify-center gap-1.5"
    >
      {[0, 1, 2, 3, 4].map((index) => (
        <PixelRatingStarSvg
          key={index}
          index={index}
          state={getStarState(index, clamped)}
        />
      ))}
    </div>
  );
};
