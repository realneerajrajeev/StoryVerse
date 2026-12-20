import React, { useId, useState } from 'react';
import { sanitizePartyCode } from '../store/useNavigationStore';
import { PixelArrowIcon } from './PixelIcons';

export interface QuickJoinBarProps {
  onSubmitCode: (code: string) => void;
}

export const QuickJoinBar: React.FC<QuickJoinBarProps> = ({ onSubmitCode }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizePartyCode(event.target.value);
    setCode(cleaned);
    if (error && cleaned.length > 0) {
      setError(null);
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pastedText = event.clipboardData.getData('text');
    const target = event.currentTarget;
    const start = target.selectionStart ?? code.length;
    const end = target.selectionEnd ?? code.length;
    const merged = `${code.slice(0, start)}${pastedText}${code.slice(end)}`;
    const cleaned = sanitizePartyCode(merged);
    setCode(cleaned);
    if (error && cleaned.length > 0) {
      setError(null);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = sanitizePartyCode(code);
    if (cleaned.length < 6) {
      setError('Enter a 6-digit numeric party code.');
      return;
    }
    setError(null);
    onSubmitCode(cleaned);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full max-w-md flex-col items-center gap-2"
    >
      <div
        className={`pixel-code-pill flex w-full items-center justify-between gap-2 px-3 py-2 sm:px-4 ${
          error ? 'border-penalty-coral' : 'focus-within:border-electric-cyan'
        }`}
      >
        <label
          htmlFor={inputId}
          className="shrink-0 font-pixel text-[0.65rem] sm:text-[0.75rem] uppercase tracking-wider text-muted-star"
        >
          CODE:
        </label>

        <input
          id={inputId}
          name="partyCode"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={handleChange}
          onPaste={handlePaste}
          placeholder="_ _ _ _ _ _"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent text-center font-silk text-lg sm:text-xl font-bold tracking-[0.15em] text-pure-white placeholder:text-slate-pillar focus:outline-none"
        />

        <button
          type="submit"
          className="pixel-btn-primary inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 font-pixel text-[0.65rem] uppercase tracking-wider focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
        >
          <span>JOIN</span>
          <PixelArrowIcon className="h-3 w-3" />
        </button>
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="font-silk text-xs sm:text-sm text-penalty-coral"
        >
          {error}
        </p>
      )}
    </form>
  );
};
