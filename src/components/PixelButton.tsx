import React from 'react';

export interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
}

const variantClasses: Record<NonNullable<PixelButtonProps['variant']>, string> = {
  primary: 'pixel-btn-primary',
  secondary: 'pixel-btn-secondary',
  ghost: 'pixel-btn-ghost',
};

export const PixelButton: React.FC<PixelButtonProps> = ({
  variant = 'primary',
  type = 'button',
  className = '',
  children,
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 px-4 py-3 font-pixel text-[0.75rem] sm:text-[0.82rem] uppercase tracking-wider cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow focus-visible:ring-offset-2 focus-visible:ring-offset-space-black disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
