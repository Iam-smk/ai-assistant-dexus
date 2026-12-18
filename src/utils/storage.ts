import type { VoiceSettings } from '../types/assistant';
import type { RobotPresetId, RobotVoiceSettings } from '../types/iot';

const VOICE_SETTINGS_KEY = 'dexus_voice_settings_v1';
const IOT_PREFS_KEY = 'dexus_iot_preferences_v1';

export interface StoredIotPreferences {
  endpointInput: string;
  detectionThresholdCm: number;
  exitDistanceCm: number;
  minStableSamples: number;
  cooldownSeconds: number;
  greetingEnabled: boolean;
  themeMode: 'dark' | 'light';
  voiceSettings: RobotVoiceSettings;
}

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

export function loadSavedIotPreferences(
  fallback: StoredIotPreferences,
): StoredIotPreferences {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(IOT_PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredIotPreferences>;
    const preset: RobotPresetId =
      parsed.voiceSettings?.presetId === 'friendly' ||
      parsed.voiceSettings?.presetId === 'deep' ||
      parsed.voiceSettings?.presetId === 'energetic'
        ? parsed.voiceSettings.presetId
        : fallback.voiceSettings.presetId;

    return {
      endpointInput:
        typeof parsed.endpointInput === 'string' && parsed.endpointInput.trim()
          ? parsed.endpointInput
          : fallback.endpointInput,
      detectionThresholdCm:
        typeof parsed.detectionThresholdCm === 'number'
          ? Math.min(100, Math.max(10, parsed.detectionThresholdCm))
          : fallback.detectionThresholdCm,
      exitDistanceCm:
        typeof parsed.exitDistanceCm === 'number'
          ? Math.min(160, Math.max(20, parsed.exitDistanceCm))
          : fallback.exitDistanceCm,
      minStableSamples:
        typeof parsed.minStableSamples === 'number'
          ? Math.min(5, Math.max(2, parsed.minStableSamples))
          : fallback.minStableSamples,
      cooldownSeconds:
        typeof parsed.cooldownSeconds === 'number'
          ? Math.min(120, Math.max(3, parsed.cooldownSeconds))
          : fallback.cooldownSeconds,
      greetingEnabled:
        typeof parsed.greetingEnabled === 'boolean'
          ? parsed.greetingEnabled
          : fallback.greetingEnabled,
      themeMode: parsed.themeMode === 'light' ? 'light' : 'dark',
      voiceSettings: {
        language: parsed.voiceSettings?.language ?? fallback.voiceSettings.language,
        voiceURI: parsed.voiceSettings?.voiceURI ?? fallback.voiceSettings.voiceURI,
        rate:
          typeof parsed.voiceSettings?.rate === 'number'
            ? Math.min(2, Math.max(0.5, parsed.voiceSettings.rate))
            : fallback.voiceSettings.rate,
        pitch:
          typeof parsed.voiceSettings?.pitch === 'number'
            ? Math.min(2, Math.max(0.5, parsed.voiceSettings.pitch))
            : fallback.voiceSettings.pitch,
        volume:
          typeof parsed.voiceSettings?.volume === 'number'
            ? Math.min(1, Math.max(0, parsed.voiceSettings.volume))
            : fallback.voiceSettings.volume,
        autoSpeak:
          typeof parsed.voiceSettings?.autoSpeak === 'boolean'
            ? parsed.voiceSettings.autoSpeak
            : fallback.voiceSettings.autoSpeak,
        muted:
          typeof parsed.voiceSettings?.muted === 'boolean'
            ? parsed.voiceSettings.muted
            : fallback.voiceSettings.muted,
        presetId: preset,
        voiceInputMode: 'browser-mic',
      },
    };
  } catch {
    return fallback;
  }
}

export function saveIotPreferences(prefs: StoredIotPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(IOT_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
