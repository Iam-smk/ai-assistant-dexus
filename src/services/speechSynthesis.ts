import type {
  BrowserSpeechVoiceInfo,
  SupportedLanguage,
  VoiceSettings,
} from '../types/assistant';

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getAvailableVoices(): BrowserSpeechVoiceInfo[] {
  if (!isSpeechSynthesisSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices.map((voice) => ({
    voiceURI: voice.voiceURI,
    name: voice.name,
    lang: voice.lang,
    localService: voice.localService,
    default: voice.default,
  }));
}

export function findBestVoice(
  language: SupportedLanguage,
  preferredVoiceURI: string | null,
): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  if (preferredVoiceURI) {
    const exactMatch = voices.find((v) => v.voiceURI === preferredVoiceURI);
    if (exactMatch) return exactMatch;
  }

  const exactLang = voices.find(
    (v) => v.lang.toLowerCase() === language.toLowerCase(),
  );
  if (exactLang) return exactLang;

  const base = language.split('-')[0].toLowerCase();
  const baseLangMatch = voices.find((v) =>
    v.lang.toLowerCase().startsWith(base),
  );
  if (baseLangMatch) return baseLangMatch;

  return voices.find((v) => v.default) ?? voices[0];
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser synthesis cancel quirks
  }
}

export interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export function speakText(
  text: string,
  settings: VoiceSettings,
  callbacks: SpeakCallbacks = {},
): void {
  if (!text.trim() || settings.muted || !isSpeechSynthesisSupported()) {
    callbacks.onEnd?.();
    return;
  }

  try {
    // Interrupt any currently active speech before speaking the new utterance
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const chosenVoice = findBestVoice(settings.language, settings.voiceURI);

    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    } else {
      utterance.lang = settings.language;
    }

    utterance.rate = Math.min(2, Math.max(0.5, settings.rate));
    utterance.pitch = Math.min(2, Math.max(0.5, settings.pitch));
    utterance.volume = Math.min(1, Math.max(0, settings.volume));

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      callbacks.onEnd?.();
    };

    utterance.onstart = () => {
      callbacks.onStart?.();
    };

    utterance.onend = () => {
      finish();
    };

    utterance.onerror = (event) => {
      if (settled) return;
      settled = true;
      if (event.error === 'interrupted' || event.error === 'canceled') {
        callbacks.onEnd?.();
        return;
      }
      callbacks.onError?.(event.error || 'synthesis-failed');
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    callbacks.onError?.('synthesis-exception');
  }
}
