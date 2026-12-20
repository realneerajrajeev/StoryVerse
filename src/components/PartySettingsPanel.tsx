import React from 'react';
import type { PartySettings } from '../types/game';
import { PixelPadlockIcon } from './PixelIcons';

export interface PartySettingsPanelProps {
  settings: PartySettings;
  isHost: boolean;
  onChange: (partial: Partial<PartySettings>) => void;
  showRemoteTurnOption?: boolean;
}

const TURN_TIMERS: PartySettings['turnTimer'][] = [30, 45, 60, 0];
const SPAWN_CHANCES: PartySettings['wordSpawnChance'][] = [25, 50, 100];

export const PartySettingsPanel: React.FC<PartySettingsPanelProps> = ({
  settings,
  isHost,
  onChange,
  showRemoteTurnOption = true,
}) => {
  return (
    <aside
      aria-label="Party settings"
      className="pixel-frame flex flex-col gap-5 bg-midnight-navy/90 p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-slate-pillar pb-3">
        <h2 className="font-pixel text-xs uppercase tracking-wider text-sky-glow">
          PARTY SETTINGS
        </h2>
        {!isHost && (
          <span className="inline-flex items-center gap-1 border border-slate-pillar bg-space-black px-2 py-0.5 font-pixel text-[0.55rem] uppercase text-muted-star">
            <PixelPadlockIcon className="h-3 w-3" />
            <span>VIEW-ONLY</span>
          </span>
        )}
      </div>

      {/* Turn Timer */}
      <div className="space-y-2">
        <span className="block font-pixel text-[0.65rem] uppercase tracking-wider text-pure-white">
          TURN TIMER
        </span>
        <div className="grid grid-cols-4 gap-2">
          {TURN_TIMERS.map((seconds) => {
            const active = settings.turnTimer === seconds;
            const isUnlimited = seconds === 0;
            return (
              <button
                key={seconds}
                type="button"
                disabled={!isHost}
                aria-pressed={active}
                aria-label={isUnlimited ? 'Unlimited' : undefined}
                title={isUnlimited ? 'Unlimited (No Timer)' : `${seconds} seconds`}
                onClick={() => onChange({ turnTimer: seconds })}
                className={`border-2 py-2 font-silk text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow disabled:cursor-not-allowed ${
                  active
                    ? 'border-electric-cyan bg-electric-cyan/20 text-electric-cyan'
                    : 'border-slate-pillar bg-space-black/70 text-muted-star hover:border-electric-cyan/60'
                } ${!isHost ? 'opacity-70' : ''}`}
              >
                {isUnlimited ? '∞' : `${seconds}s`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Random Word Generator */}
      <div className="space-y-2">
        <span className="block font-pixel text-[0.65rem] uppercase tracking-wider text-pure-white">
          RANDOM WORD GENERATOR
        </span>
        <div className="grid grid-cols-2 gap-2">
          {[true, false].map((enabled) => {
            const active = settings.randomWordEnabled === enabled;
            return (
              <button
                key={String(enabled)}
                type="button"
                disabled={!isHost}
                aria-pressed={active}
                onClick={() => onChange({ randomWordEnabled: enabled })}
                className={`border-2 py-2 font-pixel text-[0.65rem] uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow disabled:cursor-not-allowed ${
                  active
                    ? enabled
                      ? 'border-success-mint bg-success-mint/15 text-success-mint'
                      : 'border-penalty-coral bg-penalty-coral/15 text-penalty-coral'
                    : 'border-slate-pillar bg-space-black/70 text-muted-star'
                } ${!isHost ? 'opacity-70' : ''}`}
              >
                {enabled ? 'ON' : 'OFF'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Word Spawn Chance */}
      <div className={`space-y-2 ${!settings.randomWordEnabled ? 'opacity-45' : ''}`}>
        <span className="block font-pixel text-[0.65rem] uppercase tracking-wider text-pure-white">
          WORD SPAWN CHANCE
        </span>
        <div className="grid grid-cols-3 gap-2">
          {SPAWN_CHANCES.map((chance) => {
            const active = settings.wordSpawnChance === chance;
            const disabled = !isHost || !settings.randomWordEnabled;
            return (
              <button
                key={chance}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => onChange({ wordSpawnChance: chance })}
                className={`border-2 py-2 font-silk text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow disabled:cursor-not-allowed ${
                  active
                    ? 'border-electric-cyan bg-electric-cyan/20 text-electric-cyan'
                    : 'border-slate-pillar bg-space-black/70 text-muted-star'
                } ${disabled ? 'opacity-70' : ''}`}
              >
                {chance}%
              </button>
            );
          })}
        </div>
      </div>

      {/* Remote Player Turn Control (Group Party Host Option) */}
      {showRemoteTurnOption && (
        <div className="space-y-2 border-t-2 border-slate-pillar/70 pt-4">
          <span className="block font-pixel text-[0.65rem] uppercase tracking-wider text-pure-white">
            PLAYER OWN-DEVICE TURNS
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[false, true].map((allowRemote) => {
              const active = Boolean(settings.allowPlayerTurns) === allowRemote;
              return (
                <button
                  key={String(allowRemote)}
                  type="button"
                  disabled={!isHost}
                  aria-pressed={active}
                  onClick={() => onChange({ allowPlayerTurns: allowRemote })}
                  className={`border-2 py-2 font-pixel text-[0.58rem] uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow disabled:cursor-not-allowed ${
                    active
                      ? allowRemote
                        ? 'border-success-mint bg-success-mint/15 text-success-mint'
                        : 'border-electric-cyan bg-electric-cyan/20 text-electric-cyan'
                      : 'border-slate-pillar bg-space-black/70 text-muted-star'
                  } ${!isHost ? 'opacity-70' : ''}`}
                >
                  {allowRemote ? 'OWN DEVICE' : 'HOST ONLY'}
                </button>
              );
            })}
          </div>
          <p className="font-silk text-xs text-muted-star">
            {settings.allowPlayerTurns
              ? 'Active player accepts/submits turns from their own screen.'
              : "Everyone speaks through the party creator's screen."}
          </p>
        </div>
      )}
    </aside>
  );
};
