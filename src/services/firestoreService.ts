import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { DEFAULT_ASSISTANT_CONFIG } from '../data/defaultConfig';
import { DEFAULT_INTENTS } from '../data/defaultIntents';
import { DEFAULT_IOT_CLOUD_CONFIG } from '../data/defaultIotConfig';
import { DEFAULT_RESPONSES } from '../data/defaultResponses';
import type { AssistantConfig, KnowledgeSource } from '../types/assistant';
import type { IntentDefinition, ResponseEntry } from '../types/conversation';
import type { DexusIotCloudConfig } from '../types/iot';
import { getFirebaseClient } from './firebase';

export interface KnowledgeBundle {
  config: AssistantConfig;
  intents: IntentDefinition[];
  responses: ResponseEntry[];
  source: Exclude<KnowledgeSource, 'loading'>;
  errorMessage: string | null;
  loadedAt: number;
}

const SESSION_CACHE_KEY = 'dexus_firestore_knowledge_v1';
let inMemoryCache: KnowledgeBundle | null = null;

function readSessionCache(): KnowledgeBundle | null {
  if (inMemoryCache) return inMemoryCache;
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as KnowledgeBundle;
    if (
      parsed &&
      parsed.config &&
      Array.isArray(parsed.intents) &&
      Array.isArray(parsed.responses)
    ) {
      inMemoryCache = parsed;
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeSessionCache(bundle: KnowledgeBundle): void {
  inMemoryCache = bundle;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(bundle));
  } catch {
    // Ignore storage errors
  }
}

export function clearKnowledgeCache(): void {
  inMemoryCache = null;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(SESSION_CACHE_KEY);
  } catch {
    // Ignore
  }
}

function buildLocalFallback(errorMessage: string | null): KnowledgeBundle {
  return {
    config: DEFAULT_ASSISTANT_CONFIG,
    intents: DEFAULT_INTENTS,
    responses: DEFAULT_RESPONSES,
    source: 'local-fallback',
    errorMessage,
    loadedAt: Date.now(),
  };
}

function mergeConfig(
  raw: Record<string, unknown> | undefined,
): AssistantConfig {
  if (!raw) return DEFAULT_ASSISTANT_CONFIG;

  const rawVoice =
    (raw.voiceSettings as Record<string, unknown> | undefined) ?? {};
  const rawPersonality =
    (raw.personality as Record<string, unknown> | undefined) ?? {};
  const rawFeatures =
    (raw.features as Record<string, unknown> | undefined) ?? {};

  return {
    id: typeof raw.id === 'string' ? raw.id : DEFAULT_ASSISTANT_CONFIG.id,
    assistantName:
      typeof raw.assistantName === 'string' && raw.assistantName.trim()
        ? raw.assistantName.trim()
        : DEFAULT_ASSISTANT_CONFIG.assistantName,
    welcomeMessage:
      typeof raw.welcomeMessage === 'string' && raw.welcomeMessage.trim()
        ? raw.welcomeMessage.trim()
        : DEFAULT_ASSISTANT_CONFIG.welcomeMessage,
    welcomeMessagesByLanguage:
      typeof raw.welcomeMessagesByLanguage === 'object' &&
      raw.welcomeMessagesByLanguage !== null
        ? {
            ...DEFAULT_ASSISTANT_CONFIG.welcomeMessagesByLanguage,
            ...(raw.welcomeMessagesByLanguage as AssistantConfig['welcomeMessagesByLanguage']),
          }
        : DEFAULT_ASSISTANT_CONFIG.welcomeMessagesByLanguage,
    defaultLanguage:
      raw.defaultLanguage === 'en-IN' ||
      raw.defaultLanguage === 'en-US' ||
      raw.defaultLanguage === 'en-GB' ||
      raw.defaultLanguage === 'ta-IN'
        ? raw.defaultLanguage
        : DEFAULT_ASSISTANT_CONFIG.defaultLanguage,
    voiceSettings: {
      rate:
        typeof rawVoice.rate === 'number'
          ? rawVoice.rate
          : DEFAULT_ASSISTANT_CONFIG.voiceSettings.rate,
      pitch:
        typeof rawVoice.pitch === 'number'
          ? rawVoice.pitch
          : DEFAULT_ASSISTANT_CONFIG.voiceSettings.pitch,
      volume:
        typeof rawVoice.volume === 'number'
          ? rawVoice.volume
          : DEFAULT_ASSISTANT_CONFIG.voiceSettings.volume,
      autoSpeak:
        typeof rawVoice.autoSpeak === 'boolean'
          ? rawVoice.autoSpeak
          : DEFAULT_ASSISTANT_CONFIG.voiceSettings.autoSpeak,
      muted:
        typeof rawVoice.muted === 'boolean'
          ? rawVoice.muted
          : DEFAULT_ASSISTANT_CONFIG.voiceSettings.muted,
    },
    personality: {
      tone:
        rawPersonality.tone === 'friendly' ||
        rawPersonality.tone === 'professional' ||
        rawPersonality.tone === 'concise'
          ? rawPersonality.tone
          : DEFAULT_ASSISTANT_CONFIG.personality.tone,
      tagline:
        typeof rawPersonality.tagline === 'string'
          ? rawPersonality.tagline
          : DEFAULT_ASSISTANT_CONFIG.personality.tagline,
    },
    features: {
      voiceInputEnabled:
        typeof rawFeatures.voiceInputEnabled === 'boolean'
          ? rawFeatures.voiceInputEnabled
          : DEFAULT_ASSISTANT_CONFIG.features.voiceInputEnabled,
      voiceOutputEnabled:
        typeof rawFeatures.voiceOutputEnabled === 'boolean'
          ? rawFeatures.voiceOutputEnabled
          : DEFAULT_ASSISTANT_CONFIG.features.voiceOutputEnabled,
      tamilSupportEnabled:
        typeof rawFeatures.tamilSupportEnabled === 'boolean'
          ? rawFeatures.tamilSupportEnabled
          : DEFAULT_ASSISTANT_CONFIG.features.tamilSupportEnabled,
      smallTalkEnabled:
        typeof rawFeatures.smallTalkEnabled === 'boolean'
          ? rawFeatures.smallTalkEnabled
          : DEFAULT_ASSISTANT_CONFIG.features.smallTalkEnabled,
      timeDateEnabled:
        typeof rawFeatures.timeDateEnabled === 'boolean'
          ? rawFeatures.timeDateEnabled
          : DEFAULT_ASSISTANT_CONFIG.features.timeDateEnabled,
    },
  };
}

export async function loadKnowledgeBundle(
  forceRefresh = false,
): Promise<KnowledgeBundle> {
  if (!forceRefresh) {
    const cached = readSessionCache();
    if (cached) return cached;
  } else {
    clearKnowledgeCache();
  }

  const { db, isConfigured } = getFirebaseClient();
  if (!isConfigured || !db) {
    const fallback = buildLocalFallback(
      'Firebase environment variables are not configured; running on local built-in knowledge.',
    );
    writeSessionCache(fallback);
    return fallback;
  }

  try {
    const [configSnap, intentsSnap, responsesSnap] = await Promise.all([
      getDoc(doc(db, 'assistant_config', 'default')),
      getDocs(query(collection(db, 'intents'), where('enabled', '==', true))),
      getDocs(collection(db, 'responses')),
    ]);

    const config = configSnap.exists()
      ? mergeConfig(configSnap.data() as Record<string, unknown>)
      : DEFAULT_ASSISTANT_CONFIG;

    const firestoreIntents: IntentDefinition[] = intentsSnap.docs
      .map((snapshot) => {
        const data = snapshot.data();
        return {
          id: typeof data.id === 'string' ? data.id : snapshot.id,
          name: typeof data.name === 'string' ? data.name : snapshot.id,
          category: data.category ?? 'general',
          keywords: Array.isArray(data.keywords) ? data.keywords : [],
          alternativePhrases: Array.isArray(data.alternativePhrases)
            ? data.alternativePhrases
            : [],
          patterns: Array.isArray(data.patterns) ? data.patterns : undefined,
          priority: typeof data.priority === 'number' ? data.priority : 50,
          enabled: data.enabled !== false,
          followUpIntents: Array.isArray(data.followUpIntents)
            ? data.followUpIntents
            : undefined,
          requiresContextIntents: Array.isArray(data.requiresContextIntents)
            ? data.requiresContextIntents
            : undefined,
          minConfidence:
            typeof data.minConfidence === 'number'
              ? data.minConfidence
              : undefined,
          inlineResponses: Array.isArray(data.predefinedResponses)
            ? data.predefinedResponses
            : undefined,
        } satisfies IntentDefinition;
      })
      .filter((item) => item.enabled);

    const firestoreResponses: ResponseEntry[] = responsesSnap.docs.map(
      (snapshot) => {
        const data = snapshot.data();
        return {
          id: typeof data.id === 'string' ? data.id : snapshot.id,
          intentId: typeof data.intentId === 'string' ? data.intentId : '',
          text: typeof data.text === 'string' ? data.text : '',
          language: typeof data.language === 'string' ? data.language : 'en-IN',
          variation:
            typeof data.variation === 'string' ? data.variation : 'default',
        };
      },
    );

    if (firestoreIntents.length === 0 || firestoreResponses.length === 0) {
      const fallback = buildLocalFallback(
        'Firestore connected, but collections are empty; using built-in default rules.',
      );
      writeSessionCache(fallback);
      return fallback;
    }

    const bundle: KnowledgeBundle = {
      config,
      intents: firestoreIntents,
      responses: firestoreResponses,
      source: 'firestore',
      errorMessage: null,
      loadedAt: Date.now(),
    };
    writeSessionCache(bundle);
    return bundle;
  } catch (err) {
    const message =
      err instanceof Error
        ? `Firestore unavailable (${err.message}); using built-in local rules.`
        : 'Firestore unavailable; using built-in local rules.';
    return buildLocalFallback(message);
  }
}

export interface DexusIotCloudBundle {
  config: DexusIotCloudConfig;
  source: Exclude<KnowledgeSource, 'loading'>;
  notice: string | null;
}

export async function loadDexusIotConfig(): Promise<DexusIotCloudBundle> {
  const { db, isConfigured } = getFirebaseClient();
  if (!isConfigured || !db) {
    return {
      config: DEFAULT_IOT_CLOUD_CONFIG,
      source: 'local-fallback',
      notice: 'Using local default DEXUS IoT configuration.',
    };
  }

  try {
    const snap = await getDoc(doc(db, 'dexus_iot_config', 'default'));
    if (!snap.exists()) {
      return {
        config: DEFAULT_IOT_CLOUD_CONFIG,
        source: 'local-fallback',
        notice: 'dexus_iot_config/default not seeded yet; using local defaults.',
      };
    }

    const raw = snap.data() as Record<string, unknown>;
    const preset =
      raw.robotPreset === 'friendly' ||
      raw.robotPreset === 'deep' ||
      raw.robotPreset === 'energetic'
        ? raw.robotPreset
        : DEFAULT_IOT_CLOUD_CONFIG.robotPreset;

    const language =
      raw.defaultLanguage === 'en-IN' ||
      raw.defaultLanguage === 'en-US' ||
      raw.defaultLanguage === 'en-GB' ||
      raw.defaultLanguage === 'ta-IN'
        ? raw.defaultLanguage
        : DEFAULT_IOT_CLOUD_CONFIG.defaultLanguage;

    return {
      config: {
        id: typeof raw.id === 'string' ? raw.id : 'default',
        detectionThresholdCm:
          typeof raw.detectionThresholdCm === 'number'
            ? raw.detectionThresholdCm
            : DEFAULT_IOT_CLOUD_CONFIG.detectionThresholdCm,
        exitDistanceCm:
          typeof raw.exitDistanceCm === 'number'
            ? raw.exitDistanceCm
            : DEFAULT_IOT_CLOUD_CONFIG.exitDistanceCm,
        minStableSamples:
          typeof raw.minStableSamples === 'number'
            ? raw.minStableSamples
            : DEFAULT_IOT_CLOUD_CONFIG.minStableSamples,
        cooldownSeconds:
          typeof raw.cooldownSeconds === 'number'
            ? raw.cooldownSeconds
            : DEFAULT_IOT_CLOUD_CONFIG.cooldownSeconds,
        greetingEnabled:
          typeof raw.greetingEnabled === 'boolean'
            ? raw.greetingEnabled
            : DEFAULT_IOT_CLOUD_CONFIG.greetingEnabled,
        defaultLanguage: language,
        robotPreset: preset,
        voiceRate:
          typeof raw.voiceRate === 'number'
            ? raw.voiceRate
            : DEFAULT_IOT_CLOUD_CONFIG.voiceRate,
        voicePitch:
          typeof raw.voicePitch === 'number'
            ? raw.voicePitch
            : DEFAULT_IOT_CLOUD_CONFIG.voicePitch,
        voiceVolume:
          typeof raw.voiceVolume === 'number'
            ? raw.voiceVolume
            : DEFAULT_IOT_CLOUD_CONFIG.voiceVolume,
      },
      source: 'firestore',
      notice: null,
    };
  } catch (err) {
    return {
      config: DEFAULT_IOT_CLOUD_CONFIG,
      source: 'local-fallback',
      notice:
        err instanceof Error
          ? `Firestore IoT config unavailable (${err.message}); using local defaults.`
          : 'Firestore IoT config unavailable; using local defaults.',
    };
  }
}
