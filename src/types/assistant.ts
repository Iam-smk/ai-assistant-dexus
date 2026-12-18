export type SupportedLanguage = 'en-IN' | 'en-US' | 'en-GB' | 'ta-IN';

export type AssistantStatus =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'error';

export type KnowledgeSource = 'loading' | 'firestore' | 'local-fallback';

export type AssistantTone = 'friendly' | 'professional' | 'concise';

export interface VoiceSettings {
  language: SupportedLanguage;
  voiceURI: string | null;
  rate: number;
  pitch: number;
  volume: number;
  autoSpeak: boolean;
  muted: boolean;
}

export interface AssistantFeatures {
  voiceInputEnabled: boolean;
  voiceOutputEnabled: boolean;
  tamilSupportEnabled: boolean;
  smallTalkEnabled: boolean;
  timeDateEnabled: boolean;
}

export interface AssistantPersonality {
  tone: AssistantTone;
  tagline: string;
}

export interface AssistantConfig {
  id: string;
  assistantName: string;
  welcomeMessage: string;
  welcomeMessagesByLanguage: Partial<Record<SupportedLanguage, string>>;
  defaultLanguage: SupportedLanguage;
  voiceSettings: Omit<VoiceSettings, 'voiceURI' | 'language'>;
  personality: AssistantPersonality;
  features: AssistantFeatures;
}

export interface BrowserSpeechVoiceInfo {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
}

export interface SpeechSupportInfo {
  recognitionSupported: boolean;
  synthesisSupported: boolean;
}
