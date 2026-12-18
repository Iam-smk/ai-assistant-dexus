export interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

export interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeech;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export function mapSpeechErrorToMessage(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. Please allow microphone access in your browser settings or type your message below.';
    case 'audio-capture':
      return 'No microphone was detected. Please check your audio input device or use text input.';
    case 'no-speech':
      return 'No speech was detected. Click the microphone and try speaking clearly.';
    case 'network':
      return 'Speech recognition encountered a network error. Please check your connection or use text input.';
    case 'aborted':
      return 'Listening was stopped.';
    case 'language-not-supported':
      return 'The selected language is not supported by your browser speech recognizer. Try switching to English (India).';
    default:
      return 'Voice recognition encountered an issue. You can try again or type your message.';
  }
}

export async function verifyMicrophoneAvailable(): Promise<{
  ok: boolean;
  errorMessage?: string;
}> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    // Some browsers expose SpeechRecognition without mediaDevices; let SpeechRecognition handle it
    return { ok: true };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    for (const track of stream.getTracks()) {
      track.stop();
    }
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        return {
          ok: false,
          errorMessage: mapSpeechErrorToMessage('not-allowed'),
        };
      }
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        return {
          ok: false,
          errorMessage: mapSpeechErrorToMessage('audio-capture'),
        };
      }
      if (err.name === 'NotReadableError') {
        return {
          ok: false,
          errorMessage:
            'Your microphone is currently in use by another application.',
        };
      }
    }
    return { ok: true };
  }
}
