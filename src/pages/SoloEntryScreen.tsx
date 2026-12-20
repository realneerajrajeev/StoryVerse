import React from 'react';
import { AvatarDisplay } from '../components/AvatarDisplay';
import { PartySettingsPanel } from '../components/PartySettingsPanel';
import { PixelButton } from '../components/PixelButton';
import { PixelStarIcon } from '../components/PixelIcons';
import { StarfieldBg } from '../components/StarfieldBg';
import { ThemeToggle } from '../components/ThemeToggle';
import { useGameStore } from '../store/useGameStore';
import { useNavigationStore } from '../store/useNavigationStore';
import { usePlayerStore } from '../store/usePlayerStore';

export const SoloEntryScreen: React.FC = () => {
  const { name, avatarType, presetAvatarId, uploadedAvatarDataUrl, toPlayer } = usePlayerStore();
  const setActiveScreen = useNavigationStore((state) => state.setActiveScreen);
  const { soloSettings, updateSoloSettings, startSoloVote } = useGameStore();

  const handleStartVote = () => {
    startSoloVote(toPlayer(true));
    setActiveScreen('voting');
  };

  const avatarValue =
    avatarType === 'uploaded' && uploadedAvatarDataUrl
      ? uploadedAvatarDataUrl
      : presetAvatarId;

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
      <StarfieldBg />

      <header className="relative z-20 w-full border-b-2 border-slate-pillar/80 bg-space-black/85">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <PixelButton
            variant="ghost"
            onClick={() => setActiveScreen('landing')}
            className="px-3 py-2 text-[0.65rem]"
          >
            &lt; BACK
          </PixelButton>
          <div className="flex items-center gap-2.5">
            <span className="font-pixel text-[0.65rem] sm:text-xs uppercase tracking-wider text-electric-cyan">
              PLAYER VS CPU
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-10 text-center">
        <div className="pixel-frame-cyan w-full bg-midnight-navy/90 p-6 sm:p-8">
          <p className="mb-3 inline-flex items-center gap-2 font-pixel text-[0.65rem] uppercase tracking-wider text-electric-cyan">
            <PixelStarIcon className="h-3.5 w-3.5" />
            <span>SOLO MATCH READY</span>
            <PixelStarIcon className="h-3.5 w-3.5" />
          </p>

          <h1 className="font-pixel text-lg sm:text-2xl uppercase text-pure-white">
            COMPLETE THE STORY
          </h1>

          <div className="mt-6 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <div className="flex flex-col items-center gap-2">
              <AvatarDisplay
                avatarType={avatarType}
                avatarValue={avatarValue}
                alt={`${name.trim()} avatar`}
                sizeClass="w-20 h-20"
              />
              <span className="font-silk text-base font-bold text-pure-white">
                {name.trim()}
              </span>
            </div>

            <span className="font-pixel text-sm text-warning-amber">VS</span>

            <div className="flex flex-col items-center gap-2">
              <AvatarDisplay
                avatarType="preset"
                avatarValue="robot"
                alt="CPU Opponent avatar"
                sizeClass="w-20 h-20"
              />
              <span className="font-silk text-base font-bold text-electric-cyan">
                STORYBOT CPU
              </span>
            </div>
          </div>

          <div className="mt-6 text-left">
            <PartySettingsPanel
              settings={soloSettings}
              isHost={true}
              showRemoteTurnOption={false}
              onChange={updateSoloSettings}
            />
          </div>

          <div className="mt-6">
            <PixelButton variant="primary" onClick={handleStartVote} className="w-full sm:w-auto px-6 py-3.5">
              START OPENING VOTE
            </PixelButton>
          </div>
        </div>
      </main>
    </div>
  );
};
