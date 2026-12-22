import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ASSISTANT_CONFIG } from '../data/defaultConfig';
import { DEFAULT_INTENTS } from '../data/defaultIntents';
import {
  DEFAULT_IOT_CLOUD_CONFIG,
  ROBOT_VOICE_PRESETS,
} from '../data/defaultIotConfig';
import { DEFAULT_RESPONSES } from '../data/defaultResponses';
import { pickRandomNonRepeatingGreeting } from '../data/iotRobotGreetings';
import { createInitialContext } from '../engine/contextManager';
import {
  formatTextForRobotSpeech,
  processRobotConversationTurn,
} from '../engine/iotConversationEngine';
import {
  diagnoseMixedContent,
  fetchEsp32Sensor,
  fetchEsp32Status,
  pushEsp32ThresholdConfig,
  setEsp32DetectionState,
  setEsp32OledExpression,
  triggerEsp32SensorTest,
  validateAndNormalizeEsp32Endpoint,
} from '../services/esp32Client';
import {
  loadDexusIotConfig,
  loadKnowledgeBundle,
  type KnowledgeBundle,
} from '../services/firestoreService';
import { hasVoiceForLanguage } from '../services/speechSynthesis';
import type { KnowledgeSource, VoiceSettings } from '../types/assistant';
import type {
  ChatMessage,
  ConversationContext,
  InputSource,
} from '../types/conversation';
import type {
  Esp32ConnectionStatus,
  Esp32SensorSnapshot,
  IotEventLogEntry,
  IotEventSeverity,
  OledEyeExpression,
  RobotPresetId,
  RobotVoiceSettings,
  RobotVoiceStage,
  UltrasonicSensorStatus,
} from '../types/iot';
import {
  loadSavedIotPreferences,
  saveIotPreferences,
  type StoredIotPreferences,
} from '../utils/storage';
import { useSpeechRecognition } from './useSpeechRecognition';
import { useSpeechSynthesis } from './useSpeechSynthesis';

const POLL_INTERVAL_MS = 120;
const REQUEST_TIMEOUT_MS = 3500;
const MAX_RETRY_ERRORS = 3;
const PROXIMITY_ALERT_CM = 8;
const PROXIMITY_CLEAR_CM = 10;
const PROXIMITY_COOLDOWN_MS = 8000;

const PROXIMITY_WARNINGS = [
  "Don't come near me!",
  "Hey! Don't come near me! Please step back.",
];

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function formatLogTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function buildInitialPreferences(): StoredIotPreferences {
  return loadSavedIotPreferences({
    endpointInput: '192.168.1.105',
    detectionThresholdCm: DEFAULT_IOT_CLOUD_CONFIG.detectionThresholdCm,
    exitDistanceCm: DEFAULT_IOT_CLOUD_CONFIG.exitDistanceCm,
    minStableSamples: DEFAULT_IOT_CLOUD_CONFIG.minStableSamples,
    cooldownSeconds: DEFAULT_IOT_CLOUD_CONFIG.cooldownSeconds,
    greetingEnabled: DEFAULT_IOT_CLOUD_CONFIG.greetingEnabled,
    themeMode: 'dark',
    voiceSettings: {
      language: DEFAULT_IOT_CLOUD_CONFIG.defaultLanguage,
      voiceURI: null,
      rate: DEFAULT_IOT_CLOUD_CONFIG.voiceRate,
      pitch: DEFAULT_IOT_CLOUD_CONFIG.voicePitch,
      volume: DEFAULT_IOT_CLOUD_CONFIG.voiceVolume,
      autoSpeak: true,
      muted: false,
      presetId: DEFAULT_IOT_CLOUD_CONFIG.robotPreset,
      voiceInputMode: 'browser-mic',
    },
  });
}

export function useDexusIot() {
  const initialPrefs = useMemo(() => buildInitialPreferences(), []);

  const [knowledge, setKnowledge] = useState<KnowledgeBundle>(() => ({
    config: DEFAULT_ASSISTANT_CONFIG,
    intents: DEFAULT_INTENTS,
    responses: DEFAULT_RESPONSES,
    source: 'local-fallback',
    errorMessage: null,
    loadedAt: Date.now(),
  }));
  const [iotCloudSource, setIotCloudSource] =
    useState<KnowledgeSource>('loading');
  const [iotCloudNotice, setIotCloudNotice] = useState<string | null>(null);

  const [endpointInput, setEndpointInput] = useState<string>(
    initialPrefs.endpointInput,
  );
  const [normalizedBaseUrl, setNormalizedBaseUrl] = useState<string | null>(
    null,
  );
  const [connectionStatus, setConnectionStatus] =
    useState<Esp32ConnectionStatus>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [sensorSnapshot, setSensorSnapshot] =
    useState<Esp32SensorSnapshot | null>(null);
  const [lastDetectionTime, setLastDetectionTime] = useState<number | null>(
    null,
  );

  const [detectionThresholdCm, setDetectionThresholdCm] = useState<number>(
    initialPrefs.detectionThresholdCm,
  );
  const [exitDistanceCm, setExitDistanceCm] = useState<number>(
    initialPrefs.exitDistanceCm,
  );
  const [minStableSamples, setMinStableSamples] = useState<number>(
    initialPrefs.minStableSamples,
  );
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(
    initialPrefs.cooldownSeconds,
  );
  const [greetingEnabled, setGreetingEnabled] = useState<boolean>(
    initialPrefs.greetingEnabled,
  );
  const [autoDetectionArmed, setAutoDetectionArmed] = useState<boolean>(true);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(
    initialPrefs.themeMode,
  );

  const [voiceSettings, setVoiceSettings] = useState<RobotVoiceSettings>(
    initialPrefs.voiceSettings,
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: createId('msg'),
      role: 'assistant',
      text: "Hello! I'm DEXUS Robot. Talk to me using the microphone, wave near my ultrasonic eye, or type a message below!",
      timestamp: Date.now(),
      intentId: 'iot_welcome',
      intentName: 'Robot Voice Ready',
      category: 'greeting',
      confidence: 1,
      strategy: 'exact_phrase',
    },
  ]);
  const [context, setContext] = useState<ConversationContext>(() =>
    createInitialContext(),
  );
  const [visitorName, setVisitorName] = useState<string | null>(null);
  const [lastRobotResponse, setLastRobotResponse] = useState<string>(
    "Hello! I'm DEXUS Robot. Talk to me using the microphone, wave near my ultrasonic eye, or type a message below!",
  );
  const [handsFreeVoice, setHandsFreeVoice] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [intentExpression, setIntentExpression] =
    useState<OledEyeExpression | null>(null);
  const [manualOledExpression, setManualOledExpression] =
    useState<OledEyeExpression | null>(null);
  const [eventLogs, setEventLogs] = useState<IotEventLogEntry[]>([]);
  const [uiNotice, setUiNotice] = useState<string | null>(null);

  // Refs for async timers and loop stability
  const pollTimerRef = useRef<number | null>(null);
  const expressionResetTimerRef = useRef<number | null>(null);
  const manualExpressionTimerRef = useRef<number | null>(null);
  const lastSyncedOledExpressionRef = useRef<OledEyeExpression | null>(null);
  const scheduleNextPollRef = useRef<(delayMs: number) => void>(() => {});
  const isConnectedLoopActiveRef = useRef<boolean>(false);
  const activeBaseUrlRef = useRef<string | null>(null);
  const retryFailuresRef = useRef<number>(0);

  const lastGreetingIdRef = useRef<string | null>(null);
  const hasGreetedCurrentVisitorRef = useRef<boolean>(false);
  const lastGreetingAtRef = useRef<number>(0);
  const isTooCloseRef = useRef<boolean>(false);
  const lastProximityAlertAtRef = useRef<number>(0);
  const proximityWarningTurnRef = useRef<number>(0);
  const lastSeenPresenceSeqRef = useRef<number>(0);
  const wasDetectedRef = useRef<boolean>(false);
  const awaitingNameRef = useRef<boolean>(false);

  const knowledgeRef = useRef(knowledge);
  const contextRef = useRef(context);
  const visitorNameRef = useRef(visitorName);
  const voiceSettingsRef = useRef(voiceSettings);
  const detectionThresholdCmRef = useRef(detectionThresholdCm);
  const exitDistanceCmRef = useRef(exitDistanceCm);
  const autoDetectionArmedRef = useRef(autoDetectionArmed);
  const greetingEnabledRef = useRef(greetingEnabled);
  const cooldownSecondsRef = useRef(cooldownSeconds);
  const isSpeakingRef = useRef(false);
  const isSpeakingWelcomeIntroRef = useRef(false);
  const isListeningRef = useRef(false);
  const handsFreeVoiceRef = useRef(handsFreeVoice);
  const autoListenTimerRef = useRef<number | null>(null);
  const startListeningRef = useRef<() => Promise<void> | void>(() => {});
  const manualStopSpeechRef = useRef<boolean>(false);
  const hasSpokenInitialWelcomeRef = useRef<boolean>(false);

  useEffect(() => {
    knowledgeRef.current = knowledge;
  }, [knowledge]);

  useEffect(() => {
    contextRef.current = context;
  }, [context]);

  useEffect(() => {
    visitorNameRef.current = visitorName;
  }, [visitorName]);

  useEffect(() => {
    voiceSettingsRef.current = voiceSettings;
  }, [voiceSettings]);

  useEffect(() => {
    detectionThresholdCmRef.current = detectionThresholdCm;
  }, [detectionThresholdCm]);

  useEffect(() => {
    exitDistanceCmRef.current = exitDistanceCm;
  }, [exitDistanceCm]);

  useEffect(() => {
    autoDetectionArmedRef.current = autoDetectionArmed;
  }, [autoDetectionArmed]);

  useEffect(() => {
    greetingEnabledRef.current = greetingEnabled;
  }, [greetingEnabled]);

  useEffect(() => {
    cooldownSecondsRef.current = cooldownSeconds;
  }, [cooldownSeconds]);

  useEffect(() => {
    handsFreeVoiceRef.current = handsFreeVoice;
  }, [handsFreeVoice]);

  // Persist user non-credential preferences locally
  useEffect(() => {
    saveIotPreferences({
      endpointInput,
      detectionThresholdCm,
      exitDistanceCm,
      minStableSamples,
      cooldownSeconds,
      greetingEnabled,
      themeMode,
      voiceSettings,
    });
  }, [
    endpointInput,
    detectionThresholdCm,
    exitDistanceCm,
    minStableSamples,
    cooldownSeconds,
    greetingEnabled,
    themeMode,
    voiceSettings,
  ]);

  const appendLog = useCallback(
    (message: string, severity: IotEventSeverity = 'info') => {
      const timestamp = Date.now();
      setEventLogs((prev) =>
        [
          {
            id: createId('log'),
            timestamp,
            timeLabel: formatLogTime(timestamp),
            message,
            severity,
          },
          ...prev,
        ].slice(0, 100),
      );
    },
    [],
  );

  const synthesis = useSpeechSynthesis();

  useEffect(() => {
    isSpeakingRef.current = synthesis.isSpeaking;
  }, [synthesis.isSpeaking]);

  // Load rules + dexus_iot_config/default on mount
  useEffect(() => {
    let active = true;
    Promise.all([loadKnowledgeBundle(false), loadDexusIotConfig()]).then(
      ([knowledgeBundle, iotCloud]) => {
        if (!active) return;
        setKnowledge(knowledgeBundle);
        setIotCloudSource(iotCloud.source);
        setIotCloudNotice(iotCloud.notice);

        // Apply Firestore IoT defaults only when user had no custom local saved config
        if (
          typeof window !== 'undefined' &&
          !window.localStorage.getItem('dexus_iot_preferences_v1')
        ) {
          setDetectionThresholdCm(iotCloud.config.detectionThresholdCm);
          setExitDistanceCm(iotCloud.config.exitDistanceCm);
          setMinStableSamples(iotCloud.config.minStableSamples);
          setCooldownSeconds(iotCloud.config.cooldownSeconds);
          setGreetingEnabled(iotCloud.config.greetingEnabled);
          setVoiceSettings((prev) => ({
            ...prev,
            language: iotCloud.config.defaultLanguage,
            presetId: iotCloud.config.robotPreset,
            rate: iotCloud.config.voiceRate,
            pitch: iotCloud.config.voicePitch,
            volume: iotCloud.config.voiceVolume,
          }));
        }

        appendLog(
          iotCloud.source === 'firestore'
            ? 'Loaded dexus_iot_config from Firestore.'
            : 'Initialized DEXUS IoT with built-in local rules & defaults.',
          'info',
        );
      },
    );

    return () => {
      active = false;
    };
  }, [appendLog]);

  const speakRobotUtterance = useCallback(
    (
      rawText: string,
      onDone?: () => void,
      settingsOverride?: Partial<VoiceSettings>,
    ) => {
      const baseSettings = voiceSettingsRef.current;
      const effectiveSettings: RobotVoiceSettings = settingsOverride
        ? { ...baseSettings, ...settingsOverride }
        : baseSettings;
      const preset = ROBOT_VOICE_PRESETS[effectiveSettings.presetId];
      const useNaturalTiming =
        settingsOverride?.pitch === 1 && settingsOverride?.rate === 1;
      const formatted = useNaturalTiming
        ? rawText
        : formatTextForRobotSpeech(rawText, preset.pauseStyle);

      if (
        !synthesis.isSupported ||
        effectiveSettings.muted ||
        !effectiveSettings.autoSpeak
      ) {
        onDone?.();
        return;
      }

      manualStopSpeechRef.current = false;
      if (autoListenTimerRef.current !== null) {
        window.clearTimeout(autoListenTimerRef.current);
        autoListenTimerRef.current = null;
      }

      appendLog('Robot started speaking.', 'info');
      synthesis.speakForce(formatted, effectiveSettings, () => {
        appendLog('Robot finished speaking.', 'info');
        onDone?.();
        if (
          handsFreeVoiceRef.current &&
          !manualStopSpeechRef.current &&
          !voiceSettingsRef.current.muted
        ) {
          autoListenTimerRef.current = window.setTimeout(() => {
            autoListenTimerRef.current = null;
            if (!isSpeakingRef.current && !isListeningRef.current) {
              void startListeningRef.current();
            }
          }, 380);
        }
      });
    },
    [appendLog, synthesis],
  );

  const triggerIntentExpression = useCallback(
    (expression: OledEyeExpression, durationMs = 3400) => {
      if (expressionResetTimerRef.current !== null) {
        window.clearTimeout(expressionResetTimerRef.current);
      }
      setManualOledExpression(null);
      setIntentExpression(expression);
      expressionResetTimerRef.current = window.setTimeout(() => {
        setIntentExpression(null);
        expressionResetTimerRef.current = null;
      }, durationMs);
    },
    [],
  );

  const deliverGreeting = useCallback(
    (trigger: 'ultrasonic' | 'manual', distanceCm?: number | null) => {
      const greeting = pickRandomNonRepeatingGreeting(lastGreetingIdRef.current);
      lastGreetingIdRef.current = greeting.id;
      lastGreetingAtRef.current = Date.now();
      awaitingNameRef.current = greeting.asksName;
      triggerIntentExpression('happy', 3800);

      appendLog(
        trigger === 'ultrasonic' && typeof distanceCm === 'number'
          ? `Greeting selected (${greeting.id}) for visitor at ${distanceCm} cm.`
          : `Manual greeting triggered (${greeting.id}).`,
        'success',
      );

      const greetingMessage: ChatMessage = {
        id: createId('msg'),
        role: 'assistant',
        text: greeting.text,
        timestamp: Date.now(),
        intentId: greeting.id,
        intentName:
          trigger === 'ultrasonic' ? 'Ultrasonic Auto-Greeting' : 'Manual Greeting',
        category: 'greeting',
        confidence: 1,
        strategy: 'exact_phrase',
      };

      setMessages((prev) => [...prev, greetingMessage]);
      setLastRobotResponse(greeting.text);
      isSpeakingWelcomeIntroRef.current = false;

      const useNaturalTamil =
        Boolean(greeting.preferNaturalTamil) && hasVoiceForLanguage('ta-IN');
      const spokenText = useNaturalTamil
        ? (greeting.spokenTamilText ?? greeting.text)
        : (greeting.fallbackEnglishText ?? greeting.text);
      const speechOverride: Partial<VoiceSettings> | undefined = useNaturalTamil
        ? {
            language: 'ta-IN',
            voiceURI: null,
            pitch: 1.0,
            rate: 1.0,
          }
        : undefined;

      speakRobotUtterance(spokenText, undefined, speechOverride);
    },
    [appendLog, speakRobotUtterance, triggerIntentExpression],
  );

  const handleRobotUserInput = useCallback(
    (rawText: string, source: InputSource = 'text') => {
      const trimmed = rawText.trim();
      if (!trimmed) {
        setUiNotice('Please speak or type a message.');
        return;
      }

      setUiNotice(null);
      isSpeakingWelcomeIntroRef.current = false;
      synthesis.stop();
      setManualOledExpression(null);
      setIsProcessing(true);

      appendLog(
        source === 'voice'
          ? `Speech recognized: "${trimmed}"`
          : `Input received (${source}): "${trimmed}"`,
        'info',
      );

      const userMessage: ChatMessage = {
        id: createId('msg'),
        role: 'user',
        text: trimmed,
        timestamp: Date.now(),
        inputSource: source,
      };

      const activeKnowledge = knowledgeRef.current;
      const activeSettings = voiceSettingsRef.current;

      const outcome = processRobotConversationTurn({
        userText: trimmed,
        baseIntents: activeKnowledge.intents,
        baseResponses: activeKnowledge.responses,
        config: activeKnowledge.config,
        language: activeSettings.language,
        context: contextRef.current,
        visitorName: visitorNameRef.current,
        awaitingName: awaitingNameRef.current,
      });

      awaitingNameRef.current = false;
      if (outcome.visitorName && outcome.visitorName !== visitorNameRef.current) {
        setVisitorName(outcome.visitorName);
        appendLog(`Visitor identified as ${outcome.visitorName}.`, 'success');
      }

      const { engineOutput, suggestedExpression } = outcome;
      setContext(engineOutput.updatedContext);

      triggerIntentExpression(suggestedExpression, 3800);

      appendLog(
        `Robot response generated (${engineOutput.intentName}, ${Math.round(
          engineOutput.confidence * 100,
        )}% match).`,
        'info',
      );

      const assistantMessage: ChatMessage = {
        id: createId('msg'),
        role: 'assistant',
        text: engineOutput.responseText,
        timestamp: Date.now(),
        intentId: engineOutput.intentId,
        intentName: engineOutput.intentName,
        category: engineOutput.category,
        confidence: engineOutput.confidence,
        strategy: engineOutput.strategy,
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setLastRobotResponse(engineOutput.responseText);
      setIsProcessing(false);

      if (outcome.stopSpeechRequested) {
        synthesis.stop();
        appendLog('Speech output stopped by voice command.', 'warning');
        return;
      }

      if (activeSettings.autoSpeak && !activeSettings.muted) {
        speakRobotUtterance(engineOutput.responseText);
      }
    },
    [appendLog, speakRobotUtterance, synthesis, triggerIntentExpression],
  );

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      handleRobotUserInput(transcript, 'voice');
    },
    [handleRobotUserInput],
  );

  const recognition = useSpeechRecognition({
    language: voiceSettings.language,
    onFinalTranscript: handleVoiceTranscript,
  });

  useEffect(() => {
    isListeningRef.current = recognition.isListening;
  }, [recognition.isListening]);

  useEffect(() => {
    startListeningRef.current = recognition.startListening;
  }, [recognition.startListening]);

  // Speak initial robot greeting on entry (triggered by CONNECT -> Open Control Center click)
  useEffect(() => {
    if (hasSpokenInitialWelcomeRef.current) return;
    hasSpokenInitialWelcomeRef.current = true;
    const timer = window.setTimeout(() => {
      isSpeakingWelcomeIntroRef.current = true;
      speakRobotUtterance(
        "Hello! I'm DEXUS Robot. Talk to me using the microphone or wave near my ultrasonic eye!",
        () => {
          isSpeakingWelcomeIntroRef.current = false;
        },
      );
    }, 220);
    return () => window.clearTimeout(timer);
  }, [speakRobotUtterance]);

  // Process incoming ESP32 sensor snapshot (real hysteresis & auto-greeting gate)
  const applySensorSnapshot = useCallback(
    (snapshot: Esp32SensorSnapshot, isInitialConnect = false) => {
      setSensorSnapshot(snapshot);
      setConnectionError(null);

      if (isInitialConnect) {
        wasDetectedRef.current = snapshot.personDetected;
        lastSeenPresenceSeqRef.current = snapshot.presenceEventSeq;
        if (snapshot.oled) {
          appendLog(
            snapshot.oled.available
              ? `White OLED display connected (${snapshot.oled.address}, SDA GPIO ${snapshot.oled.sdaPin}, SCL GPIO ${snapshot.oled.sclPin}).`
              : `White OLED not detected on I2C (${snapshot.oled.address}, SDA GPIO ${snapshot.oled.sdaPin}, SCL GPIO ${snapshot.oled.sclPin}).`,
            snapshot.oled.available ? 'success' : 'warning',
          );
        }
        if (snapshot.sensorActive) {
          appendLog(
            `Ultrasonic sensor activated (TRIG GPIO ${snapshot.gpio.trigPin}, ECHO GPIO ${snapshot.gpio.echoPin}).`,
            'success',
          );
        } else if (snapshot.sensorError) {
          appendLog(`Ultrasonic sensor error: ${snapshot.sensorError}`, 'error');
        }
        return;
      }

      if (snapshot.sensorError) {
        wasDetectedRef.current = false;
        return;
      }

      const distanceCm =
        typeof snapshot.distanceCm === 'number' && snapshot.distanceCm > 0
          ? snapshot.distanceCm
          : null;

      const tooCloseNow =
        snapshot.sensorActive &&
        distanceCm !== null &&
        distanceCm < PROXIMITY_ALERT_CM;

      const inGreetingRange =
        snapshot.sensorActive &&
        snapshot.autoDetectionEnabled &&
        distanceCm !== null &&
        distanceCm >= PROXIMITY_ALERT_CM &&
        distanceCm <= detectionThresholdCmRef.current;

      const detectedNow =
        !tooCloseNow &&
        (inGreetingRange || (snapshot.personDetected && distanceCm === null));

      const inExitRange =
        distanceCm !== null
          ? distanceCm >= exitDistanceCmRef.current
          : !snapshot.personDetected;

      const wasDetected = wasDetectedRef.current;

      if (tooCloseNow) {
        const nowTs = Date.now();
        if (
          !isTooCloseRef.current &&
          nowTs - lastProximityAlertAtRef.current >= PROXIMITY_COOLDOWN_MS &&
          !isListeningRef.current
        ) {
          isTooCloseRef.current = true;
          lastProximityAlertAtRef.current = nowTs;
          triggerIntentExpression('error', 4500);

          const warningText =
            PROXIMITY_WARNINGS[
              proximityWarningTurnRef.current % PROXIMITY_WARNINGS.length
            ];
          proximityWarningTurnRef.current += 1;

          appendLog(
            `Too close (${snapshot.distanceCm} cm < ${PROXIMITY_ALERT_CM} cm) — ERROR eyes & proximity alert.`,
            'error',
          );

          const alertMessage: ChatMessage = {
            id: createId('msg'),
            role: 'assistant',
            text: warningText,
            timestamp: nowTs,
            intentId: 'iot_proximity_alert',
            intentName: 'Proximity Alert (< 8 cm)',
            category: 'general',
            confidence: 1,
            strategy: 'exact_phrase',
          };
          setMessages((prev) => [...prev, alertMessage]);
          setLastRobotResponse(warningText);
          speakRobotUtterance(warningText);
        }
      } else if (
        snapshot.distanceCm === null ||
        snapshot.distanceCm >= PROXIMITY_CLEAR_CM
      ) {
        isTooCloseRef.current = false;
      }

      if (detectedNow && !wasDetected) {
        setLastDetectionTime(Date.now());
        appendLog(
          `Person detected at ${distanceCm ?? 'unknown'} cm.`,
          'success',
        );
      } else if (
        wasDetected &&
        (inExitRange || (!detectedNow && !snapshot.personDetected))
      ) {
        hasGreetedCurrentVisitorRef.current = false;
        appendLog(
          'Visitor exited detection range (hysteresis cleared).',
          'info',
        );
      }

      wasDetectedRef.current =
        detectedNow ||
        (wasDetected && !inExitRange && snapshot.personDetected);

      const hasNewSequenceEvent =
        snapshot.presenceEventSeq > lastSeenPresenceSeqRef.current;
      if (hasNewSequenceEvent) {
        lastSeenPresenceSeqRef.current = snapshot.presenceEventSeq;
      }

      if (
        !tooCloseNow &&
        detectedNow &&
        autoDetectionArmedRef.current &&
        greetingEnabledRef.current &&
        snapshot.autoDetectionEnabled &&
        !hasGreetedCurrentVisitorRef.current
      ) {
        const elapsedMs = Date.now() - lastGreetingAtRef.current;
        const cooldownMs = cooldownSecondsRef.current * 1000;
        const canInterruptOrSpeak =
          !isSpeakingRef.current || isSpeakingWelcomeIntroRef.current;
        if (
          elapsedMs >= cooldownMs &&
          canInterruptOrSpeak &&
          !isListeningRef.current
        ) {
          hasGreetedCurrentVisitorRef.current = true;
          deliverGreeting('ultrasonic', distanceCm);
        } else if (hasNewSequenceEvent && elapsedMs < cooldownMs) {
          appendLog(
            `Presence event held by greeting cooldown (${Math.ceil(
              (cooldownMs - elapsedMs) / 1000,
            )}s remaining).`,
            'warning',
          );
        }
      }
    },
    [appendLog, deliverGreeting, speakRobotUtterance, triggerIntentExpression],
  );

  const stopPolling = useCallback(() => {
    isConnectedLoopActiveRef.current = false;
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const scheduleNextPoll = useCallback(
    (delayMs: number) => {
      if (!isConnectedLoopActiveRef.current) return;
      if (pollTimerRef.current !== null) {
        window.clearTimeout(pollTimerRef.current);
      }
      pollTimerRef.current = window.setTimeout(async () => {
        const baseUrl = activeBaseUrlRef.current;
        if (!isConnectedLoopActiveRef.current || !baseUrl) return;

        const diagnostic = diagnoseMixedContent(baseUrl);
        try {
          const snapshot = await fetchEsp32Sensor(
            baseUrl,
            REQUEST_TIMEOUT_MS,
            diagnostic,
          );
          if (!isConnectedLoopActiveRef.current) return;

          if (retryFailuresRef.current > 0) {
            appendLog('ESP32 connection restored.', 'success');
          }
          retryFailuresRef.current = 0;
          setConnectionStatus('connected');
          applySensorSnapshot(snapshot, false);
          scheduleNextPollRef.current(POLL_INTERVAL_MS);
        } catch (err) {
          if (!isConnectedLoopActiveRef.current) return;

          retryFailuresRef.current += 1;
          const message =
            err instanceof Error ? err.message : 'ESP32 polling failed.';

          if (retryFailuresRef.current <= MAX_RETRY_ERRORS) {
            setConnectionStatus('reconnecting');
            setConnectionError(
              `${message} Retrying (${retryFailuresRef.current}/${MAX_RETRY_ERRORS})…`,
            );
            appendLog(
              `Connection retry ${retryFailuresRef.current}/${MAX_RETRY_ERRORS}: ${message}`,
              'warning',
            );
            scheduleNextPollRef.current(retryFailuresRef.current * 1500);
          } else {
            stopPolling();
            setConnectionStatus('error');
            setConnectionError(message);
            setSensorSnapshot(null);
            wasDetectedRef.current = false;
            appendLog(`ESP32 disconnected with error: ${message}`, 'error');
          }
        }
      }, delayMs);
    },
    [appendLog, applySensorSnapshot, stopPolling],
  );

  useEffect(() => {
    scheduleNextPollRef.current = scheduleNextPoll;
  }, [scheduleNextPoll]);

  const connectEsp32 = useCallback(
    async (customEndpoint?: string) => {
      const targetInput = (customEndpoint ?? endpointInput).trim();
      setEndpointInput(targetInput);

      const validation = validateAndNormalizeEsp32Endpoint(targetInput);
      if (!validation.ok || !validation.normalizedBaseUrl) {
        setConnectionStatus('error');
        setConnectionError(validation.errorMessage ?? 'Invalid ESP32 endpoint.');
        appendLog(
          `Connection blocked: ${validation.errorMessage ?? 'Invalid IP'}`,
          'error',
        );
        return;
      }

      stopPolling();
      retryFailuresRef.current = 0;
      const baseUrl = validation.normalizedBaseUrl;
      activeBaseUrlRef.current = baseUrl;
      setNormalizedBaseUrl(baseUrl);
      setConnectionStatus('connecting');
      setConnectionError(null);
      appendLog(`Connecting to ESP32 at ${baseUrl}…`, 'info');

      try {
        const snapshot = await fetchEsp32Status(
          baseUrl,
          REQUEST_TIMEOUT_MS,
          validation.diagnostic,
        );
        isConnectedLoopActiveRef.current = true;
        setConnectionStatus('connected');
        appendLog(`ESP32 connected (${snapshot.ip}).`, 'success');
        applySensorSnapshot(snapshot, true);

        // Synchronize threshold settings from dashboard to ESP32 non-destructively
        try {
          await pushEsp32ThresholdConfig(
            baseUrl,
            {
              detectionThresholdCm,
              exitDistanceCm: Math.max(exitDistanceCm, detectionThresholdCm + 15),
              minStableSamples,
              cooldownSeconds,
            },
            REQUEST_TIMEOUT_MS,
            validation.diagnostic,
          );
          await setEsp32DetectionState(
            baseUrl,
            autoDetectionArmedRef.current,
            REQUEST_TIMEOUT_MS,
            validation.diagnostic,
          );
        } catch {
          // Hardware older/custom firmware may use read-only defaults
        }

        scheduleNextPoll(POLL_INTERVAL_MS);
      } catch (err) {
        stopPolling();
        activeBaseUrlRef.current = null;
        setConnectionStatus('error');
        setSensorSnapshot(null);
        const msg =
          err instanceof Error ? err.message : 'Unable to connect to ESP32.';
        setConnectionError(msg);
        appendLog(`ESP32 connection failed: ${msg}`, 'error');
      }
    },
    [
      appendLog,
      applySensorSnapshot,
      cooldownSeconds,
      detectionThresholdCm,
      endpointInput,
      exitDistanceCm,
      minStableSamples,
      scheduleNextPoll,
      stopPolling,
    ],
  );

  const disconnectEsp32 = useCallback(() => {
    stopPolling();
    activeBaseUrlRef.current = null;
    lastSyncedOledExpressionRef.current = null;
    wasDetectedRef.current = false;
    hasGreetedCurrentVisitorRef.current = false;
    setConnectionStatus('disconnected');
    setConnectionError(null);
    setSensorSnapshot(null);
    appendLog('ESP32 disconnected manually.', 'warning');
  }, [appendLog, stopPolling]);

  const applyThresholdConfig = useCallback(
    async (next: {
      detectionThresholdCm: number;
      exitDistanceCm: number;
      minStableSamples: number;
      cooldownSeconds: number;
    }) => {
      const safeExit = Math.max(next.exitDistanceCm, next.detectionThresholdCm + 10);
      setDetectionThresholdCm(next.detectionThresholdCm);
      setExitDistanceCm(safeExit);
      setMinStableSamples(next.minStableSamples);
      setCooldownSeconds(next.cooldownSeconds);

      const baseUrl = activeBaseUrlRef.current;
      if (connectionStatus === 'connected' && baseUrl) {
        try {
          const updated = await pushEsp32ThresholdConfig(
            baseUrl,
            {
              ...next,
              exitDistanceCm: safeExit,
            },
            REQUEST_TIMEOUT_MS,
            diagnoseMixedContent(baseUrl),
          );
          setSensorSnapshot(updated);
          appendLog(
            `Updated ESP32 thresholds (detect ≤ ${next.detectionThresholdCm} cm, exit ≥ ${safeExit} cm, samples ${next.minStableSamples}, cooldown ${next.cooldownSeconds}s).`,
            'success',
          );
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'Failed to push config.';
          setUiNotice(msg);
          appendLog(`Config sync warning: ${msg}`, 'warning');
        }
      } else {
        appendLog(
          `Saved local threshold preferences (detect ≤ ${next.detectionThresholdCm} cm, exit ≥ ${safeExit} cm).`,
          'info',
        );
      }
    },
    [appendLog, connectionStatus],
  );

  const startAutoDetection = useCallback(async () => {
    setAutoDetectionArmed(true);
    const baseUrl = activeBaseUrlRef.current;
    if (connectionStatus === 'connected' && baseUrl) {
      try {
        const snapshot = await setEsp32DetectionState(
          baseUrl,
          true,
          REQUEST_TIMEOUT_MS,
          diagnoseMixedContent(baseUrl),
        );
        setSensorSnapshot(snapshot);
      } catch (err) {
        setUiNotice(
          err instanceof Error ? err.message : 'Failed to start detection.',
        );
      }
    }
    appendLog('Automatic ultrasonic greeting detection started.', 'success');
  }, [appendLog, connectionStatus]);

  const stopAutoDetection = useCallback(async () => {
    setAutoDetectionArmed(false);
    const baseUrl = activeBaseUrlRef.current;
    if (connectionStatus === 'connected' && baseUrl) {
      try {
        const snapshot = await setEsp32DetectionState(
          baseUrl,
          false,
          REQUEST_TIMEOUT_MS,
          diagnoseMixedContent(baseUrl),
        );
        setSensorSnapshot(snapshot);
      } catch (err) {
        setUiNotice(
          err instanceof Error ? err.message : 'Failed to pause detection.',
        );
      }
    }
    appendLog('Automatic detection paused.', 'warning');
  }, [appendLog, connectionStatus]);

  const runSensorTest = useCallback(async () => {
    const baseUrl = activeBaseUrlRef.current;
    if (connectionStatus !== 'connected' || !baseUrl) {
      setUiNotice('Connect an ESP32 over Wi-Fi first to test the HC-SR04 sensor.');
      appendLog('Sensor test skipped: ESP32 is not connected.', 'warning');
      return;
    }

    try {
      const snapshot = await triggerEsp32SensorTest(
        baseUrl,
        REQUEST_TIMEOUT_MS,
        diagnoseMixedContent(baseUrl),
      );
      applySensorSnapshot(snapshot, false);
      if (snapshot.sensorError) {
        appendLog(`Sensor test error: ${snapshot.sensorError}`, 'error');
      } else {
        appendLog(
          `Sensor test reading: ${snapshot.distanceCm ?? 'out of range'} cm (${
            snapshot.personDetected ? 'HUMAN DETECTED' : 'CLEAR'
          }).`,
          'success',
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Sensor test request failed.';
      setUiNotice(msg);
      appendLog(`Sensor test failed: ${msg}`, 'error');
    }
  }, [appendLog, applySensorSnapshot, connectionStatus]);

  const activateMicrophone = useCallback(() => {
    if (recognition.isListening) {
      recognition.stopListening();
      appendLog('Microphone deactivated.', 'info');
      return;
    }
    if (synthesis.isSpeaking) {
      synthesis.stop();
    }
    appendLog('Microphone activated.', 'info');
    recognition.startListening();
  }, [appendLog, recognition, synthesis]);

  const stopRobotSpeaking = useCallback(() => {
    manualStopSpeechRef.current = true;
    isSpeakingWelcomeIntroRef.current = false;
    if (autoListenTimerRef.current !== null) {
      window.clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
    synthesis.stop();
    appendLog('Robot speech stopped manually.', 'warning');
  }, [appendLog, synthesis]);

  const repeatLastRobotResponse = useCallback(() => {
    if (!lastRobotResponse) {
      setUiNotice('No robot response yet to repeat.');
      return;
    }
    appendLog('Repeating last robot response.', 'info');
    speakRobotUtterance(lastRobotResponse);
  }, [appendLog, lastRobotResponse, speakRobotUtterance]);

  const applyRobotPreset = useCallback(
    (presetId: RobotPresetId, speakSample = false) => {
      const preset = ROBOT_VOICE_PRESETS[presetId];
      setVoiceSettings((prev) => ({
        ...prev,
        presetId,
        pitch: preset.pitch,
        rate: preset.rate,
        volume: preset.volume,
      }));
      appendLog(`Selected voice profile: ${preset.label}.`, 'info');

      if (speakSample && synthesis.isSupported) {
        const nextSettings: RobotVoiceSettings = {
          ...voiceSettingsRef.current,
          presetId,
          pitch: preset.pitch,
          rate: preset.rate,
          volume: preset.volume,
        };
        const sample = formatTextForRobotSpeech(
          preset.sampleText,
          preset.pauseStyle,
        );
        synthesis.speakForce(sample, nextSettings);
      }
    },
    [appendLog, synthesis],
  );

  const testCurrentVoice = useCallback(() => {
    const preset = ROBOT_VOICE_PRESETS[voiceSettingsRef.current.presetId];
    const text = formatTextForRobotSpeech(
      `Audio output check complete. This is DEXUS using the ${preset.label} voice profile.`,
      preset.pauseStyle,
    );
    appendLog('Testing Bluetooth / OS audio output voice.', 'info');
    synthesis.speakForce(text, voiceSettingsRef.current);
  }, [appendLog, synthesis]);

  const updateRobotVoiceSettings = useCallback(
    (partial: Partial<RobotVoiceSettings>) => {
      setVoiceSettings((prev) => ({ ...prev, ...partial }));
    },
    [],
  );

  const toggleMute = useCallback(() => {
    setVoiceSettings((prev) => {
      const nextMuted = !prev.muted;
      if (nextMuted) synthesis.stop();
      appendLog(nextMuted ? 'Audio output muted.' : 'Audio output unmuted.', 'info');
      return { ...prev, muted: nextMuted };
    });
  }, [appendLog, synthesis]);

  const clearConversation = useCallback(() => {
    synthesis.stop();
    recognition.stopListening();
    setMessages([]);
    setContext(createInitialContext());
    setVisitorName(null);
    awaitingNameRef.current = false;
    setLastRobotResponse('');
    appendLog('Robot conversation session cleared.', 'info');
  }, [appendLog, recognition, synthesis]);

  const clearEventLogs = useCallback(() => {
    setEventLogs([]);
  }, []);

  const previewOledExpression = useCallback(
    (expression: OledEyeExpression) => {
      if (manualExpressionTimerRef.current !== null) {
        window.clearTimeout(manualExpressionTimerRef.current);
      }
      setIntentExpression(null);
      setManualOledExpression(expression);
      appendLog(`OLED eye expression set to ${expression.toUpperCase()}.`, 'info');
      manualExpressionTimerRef.current = window.setTimeout(() => {
        setManualOledExpression(null);
        manualExpressionTimerRef.current = null;
      }, 4500);
    },
    [appendLog],
  );

  // Cleanup hardware polling and audio on unmount
  useEffect(() => {
    return () => {
      stopPolling();
      if (expressionResetTimerRef.current !== null) {
        window.clearTimeout(expressionResetTimerRef.current);
      }
      if (manualExpressionTimerRef.current !== null) {
        window.clearTimeout(manualExpressionTimerRef.current);
      }
      if (autoListenTimerRef.current !== null) {
        window.clearTimeout(autoListenTimerRef.current);
      }
      synthesis.stop();
      recognition.stopListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const endpointDiagnostic = useMemo(() => {
    const validation = validateAndNormalizeEsp32Endpoint(endpointInput);
    return validation.normalizedBaseUrl
      ? diagnoseMixedContent(validation.normalizedBaseUrl)
      : null;
  }, [endpointInput]);

  const sensorStatus: UltrasonicSensorStatus = useMemo(() => {
    if (connectionStatus !== 'connected' || !sensorSnapshot) {
      return 'offline';
    }
    if (sensorSnapshot.sensorError) return 'error';
    if (!sensorSnapshot.autoDetectionEnabled || !autoDetectionArmed) {
      return 'standby';
    }
    return sensorSnapshot.sensorActive ? 'active' : 'standby';
  }, [autoDetectionArmed, connectionStatus, sensorSnapshot]);

  const voiceStage: RobotVoiceStage = useMemo(() => {
    if (recognition.error || synthesis.speechError) return 'error';
    if (synthesis.isSpeaking) return 'speaking';
    if (recognition.isListening) return 'listening';
    if (isProcessing) return 'processing';
    if (sensorSnapshot?.personDetected) return 'detected';
    if (connectionStatus === 'connected' && autoDetectionArmed) return 'scanning';
    return 'standby';
  }, [
    autoDetectionArmed,
    connectionStatus,
    isProcessing,
    recognition.error,
    recognition.isListening,
    sensorSnapshot?.personDetected,
    synthesis.isSpeaking,
    synthesis.speechError,
  ]);

  const activeOledExpression: OledEyeExpression = useMemo(() => {
    if (
      connectionStatus === 'error' ||
      sensorStatus === 'error' ||
      Boolean(recognition.error) ||
      Boolean(synthesis.speechError) ||
      (connectionStatus === 'connected' &&
        sensorSnapshot?.sensorActive &&
        typeof sensorSnapshot.distanceCm === 'number' &&
        sensorSnapshot.distanceCm > 0 &&
        sensorSnapshot.distanceCm < PROXIMITY_ALERT_CM)
    ) {
      return 'error';
    }
    if (manualOledExpression) return manualOledExpression;
    if (recognition.isListening) return 'listening';
    if (isProcessing) return 'thinking';
    if (intentExpression) return intentExpression;
    if (synthesis.isSpeaking) return 'speaking';
    if (connectionStatus === 'connected' && sensorSnapshot?.personDetected) {
      if (
        typeof sensorSnapshot.distanceCm === 'number' &&
        sensorSnapshot.distanceCm <= 30
      ) {
        return 'surprised';
      }
      return 'curious';
    }
    if (connectionStatus === 'connected' && !autoDetectionArmed) {
      return 'sleepy';
    }
    return 'idle';
  }, [
    autoDetectionArmed,
    connectionStatus,
    intentExpression,
    isProcessing,
    manualOledExpression,
    recognition.error,
    recognition.isListening,
    sensorSnapshot?.distanceCm,
    sensorSnapshot?.personDetected,
    sensorSnapshot?.sensorActive,
    sensorStatus,
    synthesis.isSpeaking,
    synthesis.speechError,
  ]);

  // Synchronize interactive eye expression with physical ESP32 White OLED
  useEffect(() => {
    const baseUrl = activeBaseUrlRef.current;
    if (connectionStatus !== 'connected' || !baseUrl) {
      lastSyncedOledExpressionRef.current = null;
      return;
    }
    if (lastSyncedOledExpressionRef.current === activeOledExpression) {
      return;
    }
    lastSyncedOledExpressionRef.current = activeOledExpression;

    const durationMs =
      activeOledExpression === 'idle' ||
      activeOledExpression === 'sleepy' ||
      activeOledExpression === 'listening' ||
      activeOledExpression === 'speaking'
        ? 0
        : 4500;

    setEsp32OledExpression(
      baseUrl,
      {
        expression: activeOledExpression,
        durationMs,
        label: activeOledExpression.toUpperCase(),
      },
      REQUEST_TIMEOUT_MS,
      diagnoseMixedContent(baseUrl),
    ).catch(() => {
      // Ignore transient OLED sync errors if ESP32 firmware has no OLED attached
    });
  }, [activeOledExpression, connectionStatus]);

  const activeError =
    connectionError ?? recognition.error ?? synthesis.speechError ?? uiNotice;

  return {
    // Cloud config
    iotCloudSource,
    iotCloudNotice,
    // Connection
    endpointInput,
    setEndpointInput,
    normalizedBaseUrl,
    endpointDiagnostic,
    connectionStatus,
    connectionError,
    connectEsp32,
    disconnectEsp32,
    // Sensor & hysteresis config
    sensorSnapshot,
    sensorStatus,
    lastDetectionTime,
    detectionThresholdCm,
    exitDistanceCm,
    minStableSamples,
    cooldownSeconds,
    applyThresholdConfig,
    greetingEnabled,
    setGreetingEnabled,
    autoDetectionArmed,
    startAutoDetection,
    stopAutoDetection,
    runSensorTest,
    // Robot conversation & audio
    voiceStage,
    activeOledExpression,
    oledHardwareInfo: sensorSnapshot?.oled ?? null,
    previewOledExpression,
    messages,
    visitorName,
    lastRobotResponse,
    voiceSettings,
    updateRobotVoiceSettings,
    availableVoices: synthesis.availableVoices,
    speechSupported: {
      recognitionSupported: recognition.isSupported,
      synthesisSupported: synthesis.isSupported,
    },
    isListening: recognition.isListening,
    interimTranscript: recognition.interimTranscript,
    isSpeaking: synthesis.isSpeaking,
    handsFreeVoice,
    setHandsFreeVoice,
    // Actions
    speakRobotWelcome: () => {
      triggerIntentExpression('happy', 3500);
      speakRobotUtterance(
        "Hello! I'm DEXUS Robot. Talk to me using the microphone or wave near my ultrasonic eye!",
      );
    },
    triggerManualGreeting: () => deliverGreeting('manual'),
    sendMessage: handleRobotUserInput,
    activateMicrophone,
    stopRobotSpeaking,
    repeatLastRobotResponse,
    applyRobotPreset,
    testCurrentVoice,
    toggleMute,
    clearConversation,
    // Logs & UI
    eventLogs,
    clearEventLogs,
    themeMode,
    setThemeMode,
    activeError,
    dismissError: () => {
      setConnectionError(null);
      setUiNotice(null);
      recognition.clearError();
      synthesis.clearSpeechError();
    },
  };
}
