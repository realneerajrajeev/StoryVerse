interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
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

export interface SpeechSessionCallbacks {
  onTranscript: (transcript: string) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

export interface SpeechSession {
  start: () => void;
  stop: () => void;
}

export function createSpeechSession(callbacks: SpeechSessionCallbacks): SpeechSession | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  recognition.onresult = (event) => {
    const parts: string[] = [];
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (result?.[0]?.transcript) {
        parts.push(result[0].transcript);
      }
    }
    callbacks.onTranscript(parts.join(' ').trim());
  };

  recognition.onerror = (event) => {
    callbacks.onError?.(event.error ?? 'speech-error');
  };

  recognition.onend = () => {
    callbacks.onEnd?.();
  };

  let active = false;

  return {
    start() {
      if (active) return;
      active = true;
      try {
        recognition.start();
      } catch {
        active = false;
      }
    },
    stop() {
      if (!active) return;
      active = false;
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors if recognition already ended
      }
    },
  };
}
