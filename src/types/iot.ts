import type { SupportedLanguage, VoiceSettings } from './assistant';

export type Esp32ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

export type UltrasonicSensorStatus =
  | 'offline'
  | 'standby'
  | 'active'
  | 'error';

export type RobotPresetId = 'friendly' | 'deep' | 'energetic';

export type RobotVoiceStage =
  | 'standby'
  | 'scanning'
  | 'detected'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'error';

export type OledEyeExpression =
  | 'idle'
  | 'happy'
  | 'excited'
  | 'curious'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'love'
  | 'wink'
  | 'cool'
  | 'sad'
  | 'angry'
  | 'sleepy'
  | 'surprised'
  | 'error';

export type VoiceInputSourceMode = 'browser-mic' | 'esp32-i2s-future';

export interface RobotVoicePreset {
  id: RobotPresetId;
  label: string;
  description: string;
  pitch: number;
  rate: number;
  volume: number;
  pauseStyle: 'natural' | 'deliberate' | 'brisk';
  sampleText: string;
}

export interface DexusIotCloudConfig {
  id: string;
  detectionThresholdCm: number;
  exitDistanceCm: number;
  minStableSamples: number;
  cooldownSeconds: number;
  greetingEnabled: boolean;
  defaultLanguage: SupportedLanguage;
  robotPreset: RobotPresetId;
  voiceRate: number;
  voicePitch: number;
  voiceVolume: number;
}

export interface Esp32ConnectionConfig {
  endpointInput: string;
  pollIntervalMs: number;
  requestTimeoutMs: number;
  autoRetry: boolean;
}

export interface Esp32SensorSnapshot {
  deviceName: string;
  firmwareVersion: string;
  ip: string;
  rssi: number | null;
  uptimeSeconds: number;
  sensorActive: boolean;
  sensorError: string | null;
  autoDetectionEnabled: boolean;
  distanceCm: number | null;
  personDetected: boolean;
  stableSamples: number;
  detectionThresholdCm: number;
  exitDistanceCm: number;
  minStableSamples: number;
  cooldownSeconds: number;
  presenceEventSeq: number;
  lastDetectionAgeMs: number | null;
  gpio: {
    trigPin: number;
    echoPin: number;
  };
  oled?: {
    available: boolean;
    address: string;
    sdaPin: number;
    sclPin: number;
    expression: OledEyeExpression;
  };
}

export type IotEventSeverity = 'info' | 'success' | 'warning' | 'error';

export interface IotEventLogEntry {
  id: string;
  timestamp: number;
  timeLabel: string;
  message: string;
  severity: IotEventSeverity;
}

export interface MixedContentDiagnostic {
  isHttpsOrigin: boolean;
  targetProtocol: 'http:' | 'https:' | 'invalid';
  isLoopback: boolean;
  willBlockMixedContent: boolean;
  summary: string;
}

export interface RobotVoiceSettings extends VoiceSettings {
  presetId: RobotPresetId;
  voiceInputMode: VoiceInputSourceMode;
}

export interface IotGreetingItem {
  id: string;
  text: string;
  spokenTamilText?: string;
  fallbackEnglishText?: string;
  preferNaturalTamil?: boolean;
  asksName: boolean;
}
