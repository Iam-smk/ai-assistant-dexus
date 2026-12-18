import type { VoiceSettings } from '../types/assistant';

const VOICE_SETTINGS_KEY = 'dexus_voice_settings_v1';

export function loadSavedVoiceSettings(
  fallback: VoiceSettings,
): VoiceSettings {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(VOICE_SETTINGS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<VoiceSettings>;
    return {
      language: parsed.language ?? fallback.language,
      voiceURI: parsed.voiceURI ?? fallback.voiceURI,
      rate:
        typeof parsed.rate === 'number'
          ? Math.min(2, Math.max(0.5, parsed.rate))
          : fallback.rate,
      pitch:
        typeof parsed.pitch === 'number'
          ? Math.min(2, Math.max(0.5, parsed.pitch))
          : fallback.pitch,
      volume:
        typeof parsed.volume === 'number'
          ? Math.min(1, Math.max(0, parsed.volume))
          : fallback.volume,
      autoSpeak:
        typeof parsed.autoSpeak === 'boolean'
          ? parsed.autoSpeak
          : fallback.autoSpeak,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : fallback.muted,
    };
  } catch {
    return fallback;
  }
}

export function saveVoiceSettings(settings: VoiceSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOICE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
