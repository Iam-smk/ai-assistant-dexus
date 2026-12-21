import type { AssistantConfig } from '../types/assistant';

export const DEFAULT_ASSISTANT_CONFIG: AssistantConfig = {
  id: 'default',
  assistantName: 'Dexus',
  welcomeMessage:
    "Hello! Welcome to DEXUS 2K26 — ANJAC Sivakasi's State Level Intercollegiate Meet. I'm Dexus, your voice guide. Ask me about all 7 events, registration & UPI payment, rules, documents, or contacts!",
  welcomeMessagesByLanguage: {
    'en-IN':
      "Hello! Welcome to DEXUS 2K26 — ANJAC Sivakasi's State Level Intercollegiate Meet. I'm Dexus, your voice guide. Ask me about all 7 events, registration & UPI payment, rules, documents, or contacts!",
    'en-US':
      "Hello! Welcome to DEXUS 2K26 — ANJAC Sivakasi's State Level Intercollegiate Meet. I'm Dexus, your voice guide. Ask me about all 7 events, registration & UPI payment, rules, documents, or contacts!",
    'en-GB':
      "Hello! Welcome to DEXUS 2K26 — ANJAC Sivakasi's State Level Intercollegiate Meet. I'm Dexus, your voice guide. Ask me about all 7 events, registration & UPI payment, rules, documents, or contacts!",
    'ta-IN':
      'வணக்கம்! சிவகாசி ANJAC கல்லூரியின் DEXUS 2K26 விழாவிற்கு நல்வரவு. நான் டெக்சஸ், உங்கள் குரல் வழிகாட்டி. நிகழ்வுகள், பதிவு முறை, கட்டணம், விதிகள் மற்றும் தொடர்பு விவரங்களைக் கேளுங்கள்!',
  },
  defaultLanguage: 'en-IN',
  voiceSettings: {
    rate: 0.94,
    pitch: 0.86,
    volume: 1.0,
    autoSpeak: true,
    muted: false,
  },
  personality: {
    tone: 'friendly',
    tagline: 'DEXUS 2K26 Intercollegiate Voice Guide',
  },
  features: {
    voiceInputEnabled: true,
    voiceOutputEnabled: true,
    tamilSupportEnabled: true,
    smallTalkEnabled: true,
    timeDateEnabled: true,
  },
};
