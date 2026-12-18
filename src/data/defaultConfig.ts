import type { AssistantConfig } from '../types/assistant';

export const DEFAULT_ASSISTANT_CONFIG: AssistantConfig = {
  id: 'default',
  assistantName: 'Dexus',
  welcomeMessage:
    "Hello! Welcome. I'm Dexus, your voice assistant. How can I help you today?",
  welcomeMessagesByLanguage: {
    'en-IN':
      "Hello! Welcome. I'm Dexus, your voice assistant. How can I help you today?",
    'en-US':
      "Hello! Welcome. I'm Dexus, your voice assistant. How can I help you today?",
    'en-GB':
      "Hello! Welcome. I'm Dexus, your voice assistant. How can I help you today?",
    'ta-IN':
      'வணக்கம்! நல்வரவு. நான் டெக்சஸ், உங்கள் குரல் உதவியாளர். இன்று நான் உங்களுக்கு எப்படி உதவலாம்?',
  },
  defaultLanguage: 'en-IN',
  voiceSettings: {
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    autoSpeak: true,
    muted: false,
  },
  personality: {
    tone: 'friendly',
    tagline: 'Deterministic Rule-Based Voice Assistant',
  },
  features: {
    voiceInputEnabled: true,
    voiceOutputEnabled: true,
    tamilSupportEnabled: true,
    smallTalkEnabled: true,
    timeDateEnabled: true,
  },
};
