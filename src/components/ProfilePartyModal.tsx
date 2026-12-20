import React, { useEffect, useId, useRef, useState } from 'react';
import { useLobbyStore } from '../store/useLobbyStore';
import { sanitizePartyCode, useNavigationStore } from '../store/useNavigationStore';
import { usePlayerStore } from '../store/usePlayerStore';
import { processAvatarUpload } from '../utils/avatarImage';
import { AvatarDisplay } from './AvatarDisplay';
import { PRESET_AVATARS, PixelAvatarSvg } from './PixelAvatars';
import { PixelButton } from './PixelButton';
import { PixelModal } from './PixelModal';

type PartyTab = 'create' | 'join';

export const ProfilePartyModal: React.FC = () => {
  const { entryModal, closeEntryModal, setActiveScreen } = useNavigationStore();
  const {
    name,
    avatarType,
    presetAvatarId,
    uploadedAvatarDataUrl,
    setName,
    selectPresetAvatar,
    setUploadedAvatar,
    clearUploadedAvatar,
    toPlayer,
  } = usePlayerStore();
  const { createParty, joinParty, isLoading, error: lobbyError, clearError } = useLobbyStore();

  const isSolo = entryModal.mode === '1v1-cpu';
  const [activeTab, setActiveTab] = useState<PartyTab>('create');
  const [joinCode, setJoinCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nameInputId = useId();
  const codeInputId = useId();

  useEffect(() => {
    if (!entryModal.isOpen) return;
    setLocalError(null);
    setUploadError(null);
    clearError();
    if (entryModal.mode === 'join-party') {
      setActiveTab('join');
      setJoinCode(entryModal.prefilledCode);
    } else {
      setActiveTab('create');
      setJoinCode('');
    }
  }, [entryModal.isOpen, entryModal.mode, entryModal.prefilledCode, clearError]);

  const trimmedName = name.trim();
  const isNameValid = trimmedName.length >= 1 && trimmedName.length <= 16;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const result = await processAvatarUpload(file);
    if (!result.ok) {
      setUploadError(result.error);
      return;
    }
    setUploadError(null);
    setUploadedAvatar(result.dataUrl);
  };

  const handleCodeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizePartyCode(event.target.value);
    setJoinCode(cleaned);
    if (localError) setLocalError(null);
    if (lobbyError) clearError();
  };

  const handleCodePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text');
    const target = event.currentTarget;
    const start = target.selectionStart ?? joinCode.length;
    const end = target.selectionEnd ?? joinCode.length;
    const merged = `${joinCode.slice(0, start)}${pasted}${joinCode.slice(end)}`;
    setJoinCode(sanitizePartyCode(merged));
    if (localError) setLocalError(null);
    if (lobbyError) clearError();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);
    clearError();

    if (!isNameValid) {
      setLocalError('Please enter a player name (1–16 characters).');
      return;
    }

    if (isSolo) {
      closeEntryModal();
      setActiveScreen('solo-1v1');
      return;
    }

    if (activeTab === 'create') {
      const hostPlayer = toPlayer(true);
      await createParty(hostPlayer);
      closeEntryModal();
      setActiveScreen('lobby');
      return;
    }

    const cleanedCode = sanitizePartyCode(joinCode);
    if (cleanedCode.length !== 6) {
      setLocalError('Enter a valid 6-digit numeric party code.');
      return;
    }

    const joiningPlayer = toPlayer(false);
    const result = await joinParty(cleanedCode, joiningPlayer);
    if (result.ok) {
      closeEntryModal();
      setActiveScreen('lobby');
    }
  };

  const modalTitle = isSolo
    ? 'PLAYER VS CPU SETUP'
    : activeTab === 'create'
      ? 'CREATE PARTY'
      : 'JOIN PARTY';

  const displayedError = localError || lobbyError;
  const currentAvatarValue =
    avatarType === 'uploaded' && uploadedAvatarDataUrl
      ? uploadedAvatarDataUrl
      : presetAvatarId;

  return (
    <PixelModal isOpen={entryModal.isOpen} onClose={closeEntryModal} title={modalTitle}>
      <form onSubmit={handleSubmit} noValidate className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
        {/* Toggle Tabs for Group Party */}
        {!isSolo && (
          <div role="tablist" aria-label="Party mode" className="grid grid-cols-2 gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'create'}
              onClick={() => {
                setActiveTab('create');
                setLocalError(null);
                clearError();
              }}
              className={`border-2 px-3 py-2 font-pixel text-[0.65rem] uppercase tracking-wider focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow ${
                activeTab === 'create'
                  ? 'border-sky-glow bg-sky-glow/20 text-sky-glow'
                  : 'border-slate-pillar bg-space-black/60 text-muted-star hover:text-pure-white'
              }`}
            >
              CREATE PARTY
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'join'}
              onClick={() => {
                setActiveTab('join');
                setLocalError(null);
                clearError();
              }}
              className={`border-2 px-3 py-2 font-pixel text-[0.65rem] uppercase tracking-wider focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow ${
                activeTab === 'join'
                  ? 'border-sky-glow bg-sky-glow/20 text-sky-glow'
                  : 'border-slate-pillar bg-space-black/60 text-muted-star hover:text-pure-white'
              }`}
            >
              JOIN PARTY
            </button>
          </div>
        )}

        {/* Avatar Preview + Upload Action */}
        <div className="flex flex-col items-center gap-3">
          <AvatarDisplay
            avatarType={avatarType}
            avatarValue={currentAvatarValue}
            alt="Selected player avatar preview"
            sizeClass="w-20 h-20"
          />

          {/* Row of 5 Built-In Pixel Avatars */}
          <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Built-in pixel avatars">
            {PRESET_AVATARS.map((avatar) => {
              const isSelected = avatarType === 'preset' && presetAvatarId === avatar.id;
              return (
                <button
                  key={avatar.id}
                  type="button"
                  aria-label={avatar.label}
                  aria-pressed={isSelected}
                  onClick={() => {
                    selectPresetAvatar(avatar.id);
                    setUploadError(null);
                  }}
                  className={`h-11 w-11 overflow-hidden border-2 p-0.5 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow ${
                    isSelected
                      ? 'border-sky-glow shadow-[0_0_10px_rgba(124,200,255,0.5)]'
                      : 'border-slate-pillar opacity-80 hover:border-electric-cyan hover:opacity-100'
                  }`}
                >
                  <PixelAvatarSvg id={avatar.id} />
                </button>
              );
            })}
          </div>

          {/* Optional Photo Upload */}
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              aria-label="Upload photo file"
              className="hidden"
            />
            <PixelButton
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 text-[0.6rem]"
            >
              UPLOAD PHOTO
            </PixelButton>
            {avatarType === 'uploaded' && (
              <PixelButton
                variant="ghost"
                onClick={clearUploadedAvatar}
                className="px-2.5 py-1.5 text-[0.6rem]"
              >
                CLEAR
              </PixelButton>
            )}
          </div>

          {uploadError && (
            <p role="alert" className="text-center font-silk text-xs text-penalty-coral">
              {uploadError}
            </p>
          )}
        </div>

        {/* Mandatory Player Name Input */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor={nameInputId}
              className="font-pixel text-[0.65rem] uppercase tracking-wider text-pure-white"
            >
              PLAYER NAME
            </label>
            <span className="font-silk text-xs text-muted-star">{name.length} / 16</span>
          </div>
          <input
            id={nameInputId}
            name="playerName"
            type="text"
            maxLength={16}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (localError) setLocalError(null);
            }}
            placeholder="ENTER YOUR NAME"
            aria-invalid={Boolean(localError && !isNameValid)}
            className="w-full border-2 border-slate-pillar bg-space-black/90 px-3 py-2.5 font-silk text-base text-pure-white placeholder:text-slate-pillar focus:border-electric-cyan focus:outline-none"
          />
        </div>

        {/* 6-Digit Party Code Input (Join Tab Only) */}
        {!isSolo && activeTab === 'join' && (
          <div className="space-y-1.5">
            <label
              htmlFor={codeInputId}
              className="block font-pixel text-[0.65rem] uppercase tracking-wider text-pure-white"
            >
              6-DIGIT PARTY CODE
            </label>
            <input
              id={codeInputId}
              name="joinPartyCode"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={joinCode}
              onChange={handleCodeChange}
              onPaste={handleCodePaste}
              placeholder="_ _ _ _ _ _"
              className="w-full border-2 border-slate-pillar bg-space-black/90 px-3 py-2.5 text-center font-silk text-xl font-bold tracking-[0.2em] text-electric-cyan placeholder:text-slate-pillar focus:border-electric-cyan focus:outline-none"
            />
          </div>
        )}

        {/* Inline Validation / Join Error */}
        {displayedError && (
          <p
            role="alert"
            className="border-2 border-penalty-coral/70 bg-penalty-coral/10 px-3 py-2 font-silk text-xs sm:text-sm text-penalty-coral"
          >
            {displayedError}
          </p>
        )}

        {/* Full-Width Primary Submit Action */}
        <PixelButton
          type="submit"
          variant="primary"
          disabled={!isNameValid || isLoading}
          className="w-full py-3.5"
        >
          {isLoading ? 'LOADING...' : isSolo ? 'START MATCH' : 'ENTER LOBBY'}
        </PixelButton>
      </form>
    </PixelModal>
  );
};
