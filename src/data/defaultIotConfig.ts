import type { DexusIotCloudConfig, RobotPresetId, RobotVoicePreset } from '../types/iot';

export const ROBOT_VOICE_PRESETS: Readonly<Record<RobotPresetId, RobotVoicePreset>> = {
  friendly: {
    id: 'friendly',
    label: 'Friendly Robot',
    description: 'Slightly lower pitch, clear cadence, warm conversational pauses.',
    pitch: 0.86,
    rate: 0.94,
    volume: 1.0,
    pauseStyle: 'natural',
    sampleText:
      'Hello there! I am DEXUS, your friendly robotics guide. Step closer and say hello!',
  },
  deep: {
    id: 'deep',
    label: 'Deep Robot',
    description: 'Measured low-pitch synthetic tone with deliberate pauses.',
    pitch: 0.68,
    rate: 0.88,
    volume: 1.0,
    pauseStyle: 'deliberate',
    sampleText:
      'System online. Ultrasonic sensors calibrated. Welcome to DEXUS robotics control.',
  },
  energetic: {
    id: 'energetic',
    label: 'Energetic Robot',
    description: 'Crisp, upbeat pacing suited for lively event welcomes.',
    pitch: 0.96,
    rate: 1.06,
    volume: 1.0,
    pauseStyle: 'brisk',
    sampleText:
      'Hey! DEXUS robotics here and ready for action! Ask me anything about the showcase!',
  },
};

export const DEFAULT_IOT_CLOUD_CONFIG: DexusIotCloudConfig = {
  id: 'default',
  detectionThresholdCm: 80,
  exitDistanceCm: 105,
  minStableSamples: 3,
  cooldownSeconds: 15,
  greetingEnabled: true,
  defaultLanguage: 'en-IN',
  robotPreset: 'friendly',
  voiceRate: ROBOT_VOICE_PRESETS.friendly.rate,
  voicePitch: ROBOT_VOICE_PRESETS.friendly.pitch,
  voiceVolume: ROBOT_VOICE_PRESETS.friendly.volume,
};
