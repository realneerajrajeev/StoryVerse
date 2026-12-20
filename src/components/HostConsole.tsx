import React, { useEffect, useRef, useState } from 'react';
import { computeSpeedMultiplier } from '../engine/turnEngine';
import type { GameplayState, Player } from '../types/game';
import {
  canRequestMicrophonePermission,
  createSpeechSession,
  isSpeechRecognitionSupported,
  requestMicrophonePermission,
  type SpeechSession,
} from '../utils/speechRecognition';
import { PixelButton } from './PixelButton';

export interface HostConsoleProps {
  gameplay: GameplayState;
  activePlayer: Player | null;
  turnTimerSeconds: number;
  onStartTurn: () => void;
  onAcceptWord: () => void;
  onSkipWord: () => void;
  onSubmitSentence: (sentence: string, timedOut?: boolean) => void;
  onNextRound: () => void;
  onEndStory: () => void;
}

function formatSpeechError(code: string): string {
  switch (code) {
    case 'insecure-context':
      return 'Microphone requires HTTPS or http://localhost — open on localhost/HTTPS or use Text Mode.';
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission denied — click the lock/mic icon in your browser address bar to allow access, or use Text Mode.';
    case 'audio-capture':
      return 'No microphone detected — check your audio input device or use Text Mode.';
    case 'network':
      return 'Browser speech-to-text service could not be reached (Chrome/Edge require internet; Brave blocks Web Speech). Try Chrome/Edge or use Text Mode.';
    case 'no-speech':
      return 'No speech detected yet — speak clearly into your mic or use Text Mode.';
    default:
      return `Voice capture interrupted (${code}) — you can edit or type in Text Mode.`;
  }
}

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60)
    .toString()
    .padStart(2, '0');
  const secs = (clamped % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export const HostConsole: React.FC<HostConsoleProps> = ({
  gameplay,
  activePlayer,
  turnTimerSeconds,
  onStartTurn,
  onAcceptWord,
  onSkipWord,
  onSubmitSentence,
  onNextRound,
  onEndStory,
}) => {
  const activeTurnKey = `${gameplay.round}-${gameplay.currentTurnIndex}-${gameplay.turnStartedAt ?? 'paused'}`;
  const [textInput, setTextInput] = useState('');
  const [inputHint, setInputHint] = useState<string | null>(null);
  const [timerState, setTimerState] = useState({ turnKey: activeTurnKey, secondsLeft: turnTimerSeconds });
  const [isRecording, setIsRecording] = useState(false);
  const [isRequestingMic, setIsRequestingMic] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  const isUnlimited = turnTimerSeconds <= 0;
  const secondsLeft =
    timerState.turnKey === activeTurnKey ? timerState.secondsLeft : turnTimerSeconds;
  const liveSpeedMultiplier = isUnlimited
    ? 1
    : computeSpeedMultiplier(secondsLeft, turnTimerSeconds);

  const speechSupported = isSpeechRecognitionSupported();
  const speechSessionRef = useRef<SpeechSession | null>(null);
  const latestTranscriptRef = useRef('');
  const timedOutTurnKeyRef = useRef<string | null>(null);

  const stopSpeech = (abort = false) => {
    if (speechSessionRef.current) {
      if (abort) {
        speechSessionRef.current.abort();
      } else {
        speechSessionRef.current.stop();
      }
      speechSessionRef.current = null;
    }
    setIsRecording(false);
  };

  // Reset local inputs & start countdown immediately when active-turn begins
  useEffect(() => {
    stopSpeech(true);
    setIsRequestingMic(false);
    setTextInput('');
    setInputHint(null);
    setVoiceTranscript('');
    latestTranscriptRef.current = '';
    setTimerState({ turnKey: activeTurnKey, secondsLeft: turnTimerSeconds });

    if (gameplay.phase !== 'active-turn' || isUnlimited) return;

    const intervalId = setInterval(() => {
      setTimerState((prev) => {
        if (prev.turnKey !== activeTurnKey) {
          return { turnKey: activeTurnKey, secondsLeft: Math.max(0, turnTimerSeconds - 1) };
        }
        if (prev.secondsLeft <= 1) {
          clearInterval(intervalId);
          return { turnKey: activeTurnKey, secondsLeft: 0 };
        }
        return { turnKey: activeTurnKey, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);

    return () => {
      clearInterval(intervalId);
      stopSpeech(true);
    };
  }, [gameplay.phase, activeTurnKey, turnTimerSeconds]);

  // Handle timer expiration cleanly (00:00) only for the current active timed turn
  useEffect(() => {
    if (gameplay.phase !== 'active-turn' || isUnlimited) return;
    if (timerState.turnKey !== activeTurnKey || timerState.secondsLeft > 0) return;
    if (timedOutTurnKeyRef.current === activeTurnKey) return;

    timedOutTurnKeyRef.current = activeTurnKey;
    stopSpeech();
    const captured = latestTranscriptRef.current.trim();
    if (captured.length > 0) {
      onSubmitSentence(captured, false);
    } else {
      onSubmitSentence('', true);
    }
  }, [timerState, activeTurnKey, gameplay.phase, onSubmitSentence]);

  const startSpeechSession = () => {
    const session = createSpeechSession({
      onTranscript: (transcript) => {
        latestTranscriptRef.current = transcript;
        setVoiceTranscript(transcript);
        setTextInput(transcript);
        setInputHint(null);
      },
      onError: (code) => {
        setInputHint(formatSpeechError(code));
        if (code !== 'no-speech') {
          speechSessionRef.current = null;
          setIsRecording(false);
        }
      },
      onEnd: () => {
        speechSessionRef.current = null;
        setIsRecording(false);
      },
    });

    if (session) {
      speechSessionRef.current = session;
      setIsRecording(true);
      session.start();
    }
  };

  const handleStartVoice = () => {
    if (!speechSupported || isRecording || isRequestingMic) return;
    setInputHint(null);
    setVoiceTranscript('');
    latestTranscriptRef.current = '';

    // Explicitly request microphone permission in real browsers so the browser
    // permission prompt always appears and denied/missing-mic errors are surfaced clearly.
    if (canRequestMicrophonePermission()) {
      setIsRequestingMic(true);
      void requestMicrophonePermission().then((perm) => {
        setIsRequestingMic(false);
        if (!perm.ok) {
          setInputHint(formatSpeechError(perm.error));
          return;
        }
        startSpeechSession();
      });
      return;
    }

    startSpeechSession();
  };

  const handleEndVoice = () => {
    const captured = latestTranscriptRef.current.trim() || textInput.trim();
    stopSpeech(false);
    if (!captured) {
      setInputHint('No speech detected yet — try again or use Text Mode.');
      return;
    }
    setTextInput(captured);
    setInputHint('Voice captured — review and click SUBMIT when ready.');
  };

  const handleTextSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = textInput.trim() || latestTranscriptRef.current.trim();
    if (!trimmed) {
      setInputHint('Enter a sentence to continue the story.');
      return;
    }
    stopSpeech(true);
    setInputHint(null);
    onSubmitSentence(trimmed, false);
  };

  return (
    <section
      aria-label="Host Console"
      className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-electric-cyan bg-space-black/95 px-4 py-3 backdrop-blur-[3px] sm:px-6"
    >
      <div className="mx-auto max-w-5xl space-y-3">
        {/* Round End Phase */}
        {gameplay.phase === 'round-end' && (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div>
              <div className="font-pixel text-xs uppercase text-success-mint">
                ROUND {gameplay.round} COMPLETE!
              </div>
              <p className="font-silk text-xs sm:text-sm text-muted-star">
                Start another round or end the match to reveal the Critics Score &amp; Awards.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <PixelButton variant="secondary" onClick={onNextRound} className="w-full sm:w-auto">
                NEXT ROUND
              </PixelButton>
              <PixelButton variant="primary" onClick={onEndStory} className="w-full sm:w-auto">
                END &amp; SCORE STORY
              </PixelButton>
            </div>
          </div>
        )}

        {/* Ready-to-Start Phase when NO random word is rolled (timer paused until Host clicks START TURN) */}
        {gameplay.phase === 'word-decision' && !gameplay.rolledWord && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-pixel text-[0.65rem] sm:text-xs uppercase text-electric-cyan">
                ACTIVE SPEAKER: <span className="text-pure-white">{activePlayer?.name}</span>
              </div>
              <span
                data-testid="timer-paused-badge"
                className="border border-slate-pillar bg-midnight-navy px-2.5 py-1 font-pixel text-[0.6rem] uppercase text-muted-star"
              >
                TIMER PAUSED ({isUnlimited ? '∞' : formatTimer(turnTimerSeconds)})
              </span>
            </div>

            <div className="flex flex-col items-start justify-between gap-3 border-2 border-slate-pillar bg-midnight-navy p-3 sm:flex-row sm:items-center">
              <div>
                <div className="font-pixel text-xs uppercase text-sky-glow">
                  NO RANDOM WORD THIS TURN
                </div>
                <p className="mt-1 font-silk text-xs sm:text-sm text-muted-star">
                  Press START TURN when {activePlayer?.name ?? 'the player'} is ready (+3 PTS for a valid sentence).
                </p>
              </div>

              <PixelButton variant="primary" onClick={onStartTurn} className="w-full sm:w-auto">
                START TURN
              </PixelButton>
            </div>
          </div>
        )}

        {/* Word Decision Phase (before timer starts) */}
        {gameplay.phase === 'word-decision' && gameplay.rolledWord && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-pixel text-[0.65rem] sm:text-xs uppercase text-electric-cyan">
                ACTIVE SPEAKER: <span className="text-pure-white">{activePlayer?.name}</span>
              </div>
              <span className="border border-slate-pillar bg-midnight-navy px-2.5 py-1 font-pixel text-[0.6rem] uppercase text-muted-star">
                TIMER PAUSED ({isUnlimited ? '∞' : formatTimer(turnTimerSeconds)})
              </span>
            </div>

            <div className="flex flex-col items-start justify-between gap-3 border-2 border-electric-cyan/80 bg-midnight-navy p-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-pixel text-xs uppercase text-sky-glow">
                    RANDOM WORD: {gameplay.rolledWord.word.toUpperCase()}
                  </span>
                  <span className="border border-slate-pillar bg-space-black px-1.5 py-0.5 font-pixel text-[0.5rem] uppercase text-warning-amber">
                    {gameplay.rolledWord.difficulty}
                  </span>
                </div>
                <p className="mt-1 font-silk text-xs sm:text-sm text-muted-star">
                  {gameplay.rolledWord.definition}
                </p>
              </div>

              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <PixelButton variant="primary" onClick={onAcceptWord} className="w-full sm:w-auto">
                  ACCEPT WORD
                </PixelButton>
                <PixelButton
                  variant="ghost"
                  onClick={onSkipWord}
                  className="w-full sm:w-auto"
                >
                  SKIP WORD
                </PixelButton>
              </div>
            </div>
          </div>
        )}

        {/* Active Turn Phase (Voice + Text Controls) */}
        {gameplay.phase === 'active-turn' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-pixel text-[0.65rem] sm:text-xs uppercase text-electric-cyan">
                  ACTIVE SPEAKER: <span className="text-pure-white">{activePlayer?.name}</span>
                </span>
                {gameplay.wordDecision === 'accepted' && gameplay.rolledWord && (
                  <span className="border border-success-mint bg-success-mint/15 px-2 py-0.5 font-pixel text-[0.55rem] uppercase text-success-mint">
                    USE: {gameplay.rolledWord.word.toUpperCase()} (BASE +5 PTS)
                  </span>
                )}
                {gameplay.wordDecision === 'skipped' && (
                  <span className="border border-slate-pillar bg-midnight-navy px-2 py-0.5 font-pixel text-[0.55rem] uppercase text-muted-star">
                    WORD SKIPPED (BASE +3 PTS)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {liveSpeedMultiplier > 1 && (
                  <span
                    data-testid="live-speed-bonus"
                    className="border border-electric-cyan bg-electric-cyan/15 px-2 py-0.5 font-pixel text-[0.52rem] uppercase text-electric-cyan"
                  >
                    {liveSpeedMultiplier}x SPEED
                  </span>
                )}
                <div
                  data-testid="turn-countdown"
                  className={`font-silk text-xl sm:text-2xl font-bold tracking-[0.12em] ${
                    !isUnlimited && secondsLeft < 10
                      ? 'animate-pulse text-warning-amber drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]'
                      : 'text-electric-cyan drop-shadow-[0_0_10px_rgba(56,189,248,0.5)]'
                  }`}
                >
                  {isUnlimited ? '∞' : formatTimer(secondsLeft)}
                </div>
              </div>
            </div>

            {/* Text Mode Form + Voice Controls */}
            <form onSubmit={handleTextSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                aria-label="Story sentence input"
                value={textInput}
                onChange={(e) => {
                  setTextInput(e.target.value);
                  if (inputHint) setInputHint(null);
                }}
                placeholder={`Type ${activePlayer?.name ?? 'player'}'s sentence...`}
                className="min-w-0 flex-1 border-2 border-slate-pillar bg-midnight-navy px-3 py-2.5 font-silk text-sm sm:text-base text-pure-white placeholder:text-muted-star focus:border-electric-cyan focus:outline-none"
              />

              <div className="flex items-center gap-2">
                <PixelButton type="submit" variant="primary" className="flex-1 sm:flex-none">
                  SUBMIT
                </PixelButton>

                {speechSupported && (
                  isRecording ? (
                    <button
                      type="button"
                      onClick={handleEndVoice}
                      className="animate-pulse border-2 border-penalty-coral bg-penalty-coral px-3 py-3 font-pixel text-[0.7rem] uppercase text-space-black focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
                    >
                      END VOICE
                    </button>
                  ) : (
                    <PixelButton
                      variant="secondary"
                      disabled={isRequestingMic}
                      onClick={handleStartVoice}
                      className="flex-1 sm:flex-none"
                    >
                      {isRequestingMic ? 'ALLOW MIC...' : 'START VOICE'}
                    </PixelButton>
                  )
                )}
              </div>
            </form>

            {isRecording && (
              <div className="flex items-center gap-2 font-silk text-xs text-electric-cyan">
                <span className="inline-flex items-end gap-0.5" aria-hidden="true">
                  <span className="h-2.5 w-1 animate-pulse bg-penalty-coral" />
                  <span className="h-3.5 w-1 animate-pulse bg-electric-cyan [animation-delay:120ms]" />
                  <span className="h-2 w-1 animate-pulse bg-sky-glow [animation-delay:240ms]" />
                </span>
                <span>Listening: {voiceTranscript || '...'}</span>
              </div>
            )}

            {!speechSupported && (
              <p
                data-testid="voice-fallback-note"
                className="font-silk text-xs text-muted-star"
              >
                Voice input is unavailable in this browser &mdash; use Text Mode to submit turns.
              </p>
            )}

            {inputHint && (
              <p role="alert" className="font-silk text-xs text-warning-amber">
                {inputHint}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
