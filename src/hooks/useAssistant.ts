import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ASSISTANT_CONFIG } from '../data/defaultConfig';
import { DEFAULT_INTENTS } from '../data/defaultIntents';
import { ROBOT_VOICE_PRESETS } from '../data/defaultIotConfig';
import { DEFAULT_RESPONSES } from '../data/defaultResponses';
import { createInitialContext } from '../engine/contextManager';
import { processConversationTurn } from '../engine/conversationManager';
import { formatTextForRobotSpeech } from '../engine/iotConversationEngine';
import {
  loadKnowledgeBundle,
  type KnowledgeBundle,
} from '../services/firestoreService';
import type {
  AssistantStatus,
  KnowledgeSource,
  SupportedLanguage,
  VoiceSettings,
} from '../types/assistant';
import type {
  ChatMessage,
  ConversationContext,
  InputSource,
} from '../types/conversation';
import {
  loadSavedVoiceSettings,
  saveVoiceSettings,
} from '../utils/storage';
import { useSpeechRecognition } from './useSpeechRecognition';
import { useSpeechSynthesis } from './useSpeechSynthesis';

function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function getWelcomeForLanguage(
  bundle: KnowledgeBundle,
  language: SupportedLanguage,
): string {
  return (
    bundle.config.welcomeMessagesByLanguage[language] ??
    bundle.config.welcomeMessage
  );
}

const ROBOT_VOICE = ROBOT_VOICE_PRESETS.friendly;

function enforceRobotVoiceOnly(settings: VoiceSettings): VoiceSettings {
  return {
    ...settings,
    voiceURI: null,
    rate: ROBOT_VOICE.rate,
    pitch: ROBOT_VOICE.pitch,
  };
}

export function useAssistant() {
  const [knowledge, setKnowledge] = useState<KnowledgeBundle>(() => ({
    config: DEFAULT_ASSISTANT_CONFIG,
    intents: DEFAULT_INTENTS,
    responses: DEFAULT_RESPONSES,
    source: 'local-fallback',
    errorMessage: null,
    loadedAt: Date.now(),
  }));
  const [knowledgeStatus, setKnowledgeStatus] =
    useState<KnowledgeSource>('loading');

  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() =>
    enforceRobotVoiceOnly(
      loadSavedVoiceSettings({
        language: DEFAULT_ASSISTANT_CONFIG.defaultLanguage,
        voiceURI: null,
        ...DEFAULT_ASSISTANT_CONFIG.voiceSettings,
      }),
    ),
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: createMessageId(),
      role: 'assistant',
      text: DEFAULT_ASSISTANT_CONFIG.welcomeMessage,
      timestamp: Date.now(),
      intentId: 'welcome',
      intentName: 'Welcome Greeting',
      category: 'greeting',
    },
  ]);

  const [context, setContext] = useState<ConversationContext>(() =>
    createInitialContext(),
  );
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [lastAssistantResponse, setLastAssistantResponse] = useState<string>(
    DEFAULT_ASSISTANT_CONFIG.welcomeMessage,
  );
  const [hasGreetedByVoice, setHasGreetedByVoice] = useState<boolean>(false);
  const [uiNotice, setUiNotice] = useState<string | null>(null);

  const knowledgeRef = useRef(knowledge);
  const contextRef = useRef(context);
  const voiceSettingsRef = useRef(voiceSettings);

  useEffect(() => {
    knowledgeRef.current = knowledge;
  }, [knowledge]);

  useEffect(() => {
    contextRef.current = context;
  }, [context]);

  useEffect(() => {
    voiceSettingsRef.current = voiceSettings;
  }, [voiceSettings]);

  const synthesis = useSpeechSynthesis();

  const handleUserInput = useCallback(
    (rawText: string, source: InputSource = 'text') => {
      const trimmed = rawText.trim();
      if (!trimmed) {
        setUiNotice('Please enter or speak a message before sending.');
        return;
      }

      setUiNotice(null);
      synthesis.stop();
      setIsProcessing(true);

      const userMessage: ChatMessage = {
        id: createMessageId(),
        role: 'user',
        text: trimmed,
        timestamp: Date.now(),
        inputSource: source,
      };

      const activeKnowledge = knowledgeRef.current;
      const activeSettings = voiceSettingsRef.current;

      const result = processConversationTurn({
        userText: trimmed,
        intents: activeKnowledge.intents,
        responses: activeKnowledge.responses,
        config: activeKnowledge.config,
        language: activeSettings.language,
        context: contextRef.current,
      });

      const assistantMessage: ChatMessage = {
        id: createMessageId(),
        role: 'assistant',
        text: result.responseText,
        timestamp: Date.now(),
        intentId: result.intentId,
        intentName: result.intentName,
        category: result.category,
        confidence: result.confidence,
        strategy: result.strategy,
      };

      setContext(result.updatedContext);
      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setLastAssistantResponse(result.responseText);
      setIsProcessing(false);
      setHasGreetedByVoice(true);

      if (activeKnowledge.config.features.voiceOutputEnabled) {
        synthesis.speak(
          formatTextForRobotSpeech(result.responseText, ROBOT_VOICE.pauseStyle),
          enforceRobotVoiceOnly(activeSettings),
        );
      }
    },
    [synthesis],
  );

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      handleUserInput(transcript, 'voice');
    },
    [handleUserInput],
  );

  const recognition = useSpeechRecognition({
    language: voiceSettings.language,
    onFinalTranscript: handleVoiceTranscript,
  });

  // Load Firestore configuration & rules on mount
  const applyKnowledgeBundle = useCallback((bundle: KnowledgeBundle) => {
    setKnowledge(bundle);
    setKnowledgeStatus(bundle.source);

    const welcomeText = getWelcomeForLanguage(
      bundle,
      voiceSettingsRef.current.language,
    );
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].intentId === 'welcome') {
        return [{ ...prev[0], text: welcomeText }];
      }
      return prev;
    });
    setLastAssistantResponse((prev) =>
      prev === DEFAULT_ASSISTANT_CONFIG.welcomeMessage ? welcomeText : prev,
    );
  }, []);

  const reloadKnowledge = useCallback(
    async (forceRefresh = false) => {
      setKnowledgeStatus('loading');
      const bundle = await loadKnowledgeBundle(forceRefresh);
      applyKnowledgeBundle(bundle);
    },
    [applyKnowledgeBundle],
  );

  useEffect(() => {
    let active = true;
    void loadKnowledgeBundle(false).then((bundle) => {
      if (active) {
        applyKnowledgeBundle(bundle);
      }
    });
    return () => {
      active = false;
    };
  }, [applyKnowledgeBundle]);

  // Speak welcome greeting automatically upon first explicit user interaction (respecting browser autoplay rules)
  useEffect(() => {
    if (hasGreetedByVoice) return;

    const handleFirstInteraction = (event: Event) => {
      const target = event.target as HTMLElement | null;
      // If user clicked the mic button or input field directly, don't talk over them
      if (target?.closest('[data-skip-auto-greet="true"]')) {
        setHasGreetedByVoice(true);
        return;
      }

      setHasGreetedByVoice(true);
      const activeSettings = voiceSettingsRef.current;
      const welcome = getWelcomeForLanguage(
        knowledgeRef.current,
        activeSettings.language,
      );
      if (
        knowledgeRef.current.config.features.voiceOutputEnabled &&
        activeSettings.autoSpeak &&
        !activeSettings.muted
      ) {
        synthesis.speak(
          formatTextForRobotSpeech(welcome, ROBOT_VOICE.pauseStyle),
          enforceRobotVoiceOnly(activeSettings),
        );
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, {
      once: true,
    });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
    };
  }, [hasGreetedByVoice, synthesis]);

  const updateVoiceSettings = useCallback(
    (patch: Partial<VoiceSettings>) => {
      setVoiceSettings((prev) => {
        const next = enforceRobotVoiceOnly({ ...prev, ...patch });
        if (patch.muted === true) {
          synthesis.stop();
        }
        saveVoiceSettings(next);
        return next;
      });
    },
    [synthesis],
  );

  const toggleListening = useCallback(async () => {
    setUiNotice(null);
    recognition.clearError();

    if (recognition.isListening) {
      recognition.stopListening();
      return;
    }

    // Interrupt assistant speech immediately when user starts speaking
    if (synthesis.isSpeaking) {
      synthesis.stop();
    }
    setHasGreetedByVoice(true);
    await recognition.startListening();
  }, [recognition, synthesis]);

  const repeatLastResponse = useCallback(() => {
    if (!lastAssistantResponse) return;
    setHasGreetedByVoice(true);
    if (voiceSettings.muted) {
      setUiNotice('Audio is currently muted. Unmute to hear the response.');
      return;
    }
    synthesis.speakForce(
      formatTextForRobotSpeech(lastAssistantResponse, ROBOT_VOICE.pauseStyle),
      enforceRobotVoiceOnly(voiceSettings),
    );
  }, [lastAssistantResponse, synthesis, voiceSettings]);

  const stopAssistantSpeech = useCallback(() => {
    synthesis.stop();
  }, [synthesis]);

  const toggleMute = useCallback(() => {
    updateVoiceSettings({ muted: !voiceSettings.muted });
  }, [updateVoiceSettings, voiceSettings.muted]);

  const clearConversation = useCallback(() => {
    recognition.stopListening();
    synthesis.stop();
    setUiNotice(null);
    recognition.clearError();
    synthesis.clearSpeechError();

    const welcomeText = getWelcomeForLanguage(
      knowledgeRef.current,
      voiceSettingsRef.current.language,
    );
    setContext(createInitialContext());
    setMessages([
      {
        id: createMessageId(),
        role: 'assistant',
        text: welcomeText,
        timestamp: Date.now(),
        intentId: 'welcome',
        intentName: 'Welcome Greeting',
        category: 'greeting',
      },
    ]);
    setLastAssistantResponse(welcomeText);
  }, [recognition, synthesis]);

  const playWelcomeGreeting = useCallback(() => {
    setHasGreetedByVoice(true);
    const welcomeText = getWelcomeForLanguage(
      knowledgeRef.current,
      voiceSettings.language,
    );
    if (voiceSettings.muted) {
      updateVoiceSettings({ muted: false });
      synthesis.speakForce(
        formatTextForRobotSpeech(welcomeText, ROBOT_VOICE.pauseStyle),
        enforceRobotVoiceOnly({ ...voiceSettings, muted: false }),
      );
      return;
    }
    synthesis.speakForce(
      formatTextForRobotSpeech(welcomeText, ROBOT_VOICE.pauseStyle),
      enforceRobotVoiceOnly(voiceSettings),
    );
  }, [synthesis, updateVoiceSettings, voiceSettings]);

  const activeError =
    recognition.error ?? synthesis.speechError ?? uiNotice ?? null;

  const status: AssistantStatus = useMemo(() => {
    if (recognition.error) return 'error';
    if (recognition.isListening) return 'listening';
    if (isProcessing) return 'processing';
    if (synthesis.isSpeaking) return 'speaking';
    return 'idle';
  }, [
    isProcessing,
    recognition.error,
    recognition.isListening,
    synthesis.isSpeaking,
  ]);

  return {
    config: knowledge.config,
    intents: knowledge.intents,
    knowledgeStatus,
    knowledgeError: knowledge.errorMessage,
    reloadKnowledge,
    status,
    messages,
    context,
    voiceSettings,
    updateVoiceSettings,
    isListening: recognition.isListening,
    interimTranscript: recognition.interimTranscript,
    isSpeaking: synthesis.isSpeaking,
    speechSupport: {
      recognitionSupported: recognition.isSupported,
      synthesisSupported: synthesis.isSupported,
    },
    availableVoices: synthesis.availableVoices,
    activeError,
    hasGreetedByVoice,
    toggleListening,
    sendMessage: handleUserInput,
    repeatLastResponse,
    stopAssistantSpeech,
    toggleMute,
    clearConversation,
    playWelcomeGreeting,
    dismissError: () => {
      setUiNotice(null);
      recognition.clearError();
      synthesis.clearSpeechError();
    },
  };
}
