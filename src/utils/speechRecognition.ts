interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
  resultIndex?: number;
}

interface SpeechRecognitionInstanceLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructorLike | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructorLike;
    webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function canRequestMicrophonePermission(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function'
  );
}

export async function requestMicrophonePermission(): Promise<
  { ok: true } | { ok: false; error: string }
> {
  if (typeof window !== 'undefined' && window.isSecureContext === false) {
    return { ok: false, error: 'insecure-context' };
  }
  if (!canRequestMicrophonePermission()) {
    return { ok: true };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return { ok: true };
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return { ok: false, error: 'not-allowed' };
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return { ok: false, error: 'audio-capture' };
    }
    return { ok: false, error: 'mic-error' };
  }
}

export interface SpeechSessionCallbacks {
  onTranscript: (transcript: string) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

export interface SpeechSession {
  start: () => void;
  stop: () => void;
  abort: () => void;
}

const FATAL_SPEECH_ERRORS = new Set([
  'not-allowed',
  'service-not-allowed',
  'audio-capture',
  'network',
]);

export function createSpeechSession(callbacks: SpeechSessionCallbacks): SpeechSession | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  let active = false;
  let manuallyStopped = false;
  let fatalError = false;
  let committedPrefix = '';
  let latestSessionText = '';

  recognition.onresult = (event) => {
    const parts: string[] = [];
    for (let i = 0; i < event.results.length; i += 1) {
      const text = event.results[i]?.[0]?.transcript?.trim();
      if (text) {
        parts.push(text);
      }
    }
    latestSessionText = parts.join(' ').trim();
    const combined = [committedPrefix, latestSessionText].filter(Boolean).join(' ').trim();
    if (combined) {
      callbacks.onTranscript(combined);
    }
  };

  recognition.onerror = (event) => {
    const code = event.error ?? 'speech-error';
    if (FATAL_SPEECH_ERRORS.has(code)) {
      fatalError = true;
      active = false;
    }
    callbacks.onError?.(code);
  };

  recognition.onend = () => {
    // Some browsers end continuous recognition after a brief pause.
    // If the host hasn't clicked END VOICE and no fatal error occurred, keep listening seamlessly.
    if (active && !manuallyStopped && !fatalError) {
      if (latestSessionText) {
        committedPrefix = [committedPrefix, latestSessionText].filter(Boolean).join(' ').trim();
        latestSessionText = '';
      }
      try {
        recognition.start();
        return;
      } catch {
        // Fall through to end state if restart is disallowed
      }
    }
    active = false;
    callbacks.onEnd?.();
  };

  return {
    start() {
      if (active) return;
      active = true;
      manuallyStopped = false;
      fatalError = false;
      committedPrefix = '';
      latestSessionText = '';
      try {
        recognition.start();
      } catch {
        active = false;
        callbacks.onError?.('start-failed');
      }
    },
    stop() {
      if (!active) return;
      manuallyStopped = true;
      active = false;
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors if recognition already ended
      }
    },
    abort() {
      manuallyStopped = true;
      active = false;
      try {
        if (typeof recognition.abort === 'function') {
          recognition.abort();
        } else {
          recognition.stop();
        }
      } catch {
        // Ignore abort errors
      }
    },
  };
}
