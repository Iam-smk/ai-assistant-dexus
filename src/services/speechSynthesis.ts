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

export function hasVoiceForLanguage(language: SupportedLanguage): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  const base = language.split('-')[0].toLowerCase();
  const voices = window.speechSynthesis.getVoices();
  return voices.some((v) => v.lang.toLowerCase().startsWith(base));
}

function rankVoice(voice: SpeechSynthesisVoice): number {
  const lower = voice.name.toLowerCase();
  let score = 0;
  if (lower.includes('natural')) score += 40;
  if (lower.includes('online')) score += 20;
  if (lower.includes('pallavi') || lower.includes('valluvar')) score += 15;
  if (lower.includes('google')) score += 12;
  if (voice.localService) score += 5;
  if (voice.default) score += 2;
  return score;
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

  const exactMatches = voices
    .filter((v) => v.lang.toLowerCase() === language.toLowerCase())
    .sort((a, b) => rankVoice(b) - rankVoice(a));
  if (exactMatches.length > 0) return exactMatches[0];

  const base = language.split('-')[0].toLowerCase();
  const baseMatches = voices
    .filter((v) => v.lang.toLowerCase().startsWith(base))
    .sort((a, b) => rankVoice(b) - rankVoice(a));
  if (baseMatches.length > 0) return baseMatches[0];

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
    // Only cancel when speech is active/pending to avoid unnecessary Chrome/Edge TTS reset lag
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }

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
