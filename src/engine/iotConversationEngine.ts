import { processConversationTurn } from './conversationManager';
import { IOT_ROBOT_INTENTS } from '../data/iotRobotIntents';
import { IOT_ROBOT_RESPONSES } from '../data/iotRobotResponses';
import type { AssistantConfig, SupportedLanguage } from '../types/assistant';
import type {
  ConversationContext,
  EngineOutput,
  IntentDefinition,
  ResponseEntry,
} from '../types/conversation';
import type { RobotVoicePreset } from '../types/iot';

const NAME_PATTERNS = [
  /^(?:hi|hello|hey)?[\s,]*(?:i\s+am|i'm|im|my\s+name\s+is|this\s+is|call\s+me)\s+([\p{L}][\p{L}'-]{1,24}(?:\s+[\p{L}][\p{L}'-]{1,24})?)$/iu,
  /\b(?:my\s+name\s+is|call\s+me)\s+([\p{L}][\p{L}'-]{1,24}(?:\s+[\p{L}][\p{L}'-]{1,24})?)/iu,
];

const RESERVED_NON_NAMES = new Set([
  'fine',
  'good',
  'great',
  'okay',
  'ok',
  'happy',
  'here',
  'ready',
  'sorry',
  'tired',
  'busy',
  'human',
  'robot',
  'student',
  'back',
  'asking',
  'yes',
  'no',
  'hello',
  'hi',
  'hey',
  'help',
  'thanks',
  'bye',
  'goodbye',
]);

function capitalizeName(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function extractVisitorName(rawInput: string): string | null {
  const cleaned = rawInput
    .trim()
    .replace(/[.!?]+$/g, '')
    .trim();
  if (!cleaned) return null;

  for (const pattern of NAME_PATTERNS) {
    const match = pattern.exec(cleaned);
    if (match?.[1]) {
      const candidate = match[1].trim();
      const firstWord = candidate.split(/\s+/)[0].toLowerCase();
      if (!RESERVED_NON_NAMES.has(firstWord)) {
        return capitalizeName(candidate);
      }
    }
  }

  return null;
}

export interface ProcessRobotTurnInput {
  userText: string;
  baseIntents: IntentDefinition[];
  baseResponses: ResponseEntry[];
  config: AssistantConfig;
  language: SupportedLanguage;
  context: ConversationContext;
  visitorName: string | null;
  awaitingName: boolean;
  now?: Date;
}

export interface ProcessRobotTurnOutput {
  engineOutput: EngineOutput;
  visitorName: string | null;
  stopSpeechRequested: boolean;
}

export function processRobotConversationTurn(
  input: ProcessRobotTurnInput,
): ProcessRobotTurnOutput {
  const {
    userText,
    baseIntents,
    baseResponses,
    config,
    language,
    context,
    visitorName,
    awaitingName,
    now = new Date(),
  } = input;

  const extractedName = extractVisitorName(userText);
  let nextVisitorName = extractedName ?? visitorName;

  const mergedIntents = [...IOT_ROBOT_INTENTS, ...baseIntents];
  const mergedResponses = [...IOT_ROBOT_RESPONSES, ...baseResponses];

  const engineOutput = processConversationTurn({
    userText,
    intents: mergedIntents,
    responses: mergedResponses,
    config,
    language,
    context,
    now,
  });

  // Handle single- or two-word bare name responses when the robot just asked "Who's there?" / "What's your name?"
  if (
    awaitingName &&
    !extractedName &&
    engineOutput.intentId === 'unknown'
  ) {
    const trimmedWords = userText
      .trim()
      .replace(/[.!?]+$/g, '')
      .split(/\s+/)
      .filter(Boolean);
    if (
      trimmedWords.length >= 1 &&
      trimmedWords.length <= 2 &&
      trimmedWords.every((w) => /^[\p{L}][\p{L}'-]{1,20}$/u.test(w)) &&
      !RESERVED_NON_NAMES.has(trimmedWords[0].toLowerCase())
    ) {
      nextVisitorName = capitalizeName(trimmedWords.join(' '));
      return {
        engineOutput: {
          ...engineOutput,
          intentId: 'iot_introduce_name',
          intentName: 'Visitor Name Introduction',
          category: 'introduction',
          confidence: 0.9,
          strategy: 'context_followup',
          responseId: 'resp_iot_intro_name_1',
          responseText: `Hey ${nextVisitorName}! Nice to meet you. Welcome to DEXUS. How can I help you today?`,
        },
        visitorName: nextVisitorName,
        stopSpeechRequested: false,
      };
    }
  }

  // Handle case where user asks "What is my name?" before introducing themselves
  if (engineOutput.intentId === 'iot_remembered_name' && !nextVisitorName) {
    return {
      engineOutput: {
        ...engineOutput,
        responseText:
          "I haven't learned your name yet! Tell me \"I'm\" followed by your name, and I'll remember it during our session.",
      },
      visitorName: null,
      stopSpeechRequested: false,
    };
  }

  // If intro intent matched without extractable name (e.g. edge phrase), fallback gracefully
  if (engineOutput.intentId === 'iot_introduce_name' && !nextVisitorName) {
    return {
      engineOutput: {
        ...engineOutput,
        responseText:
          'Nice to meet you! Welcome to DEXUS. Feel free to ask me about DEXUS 2K26 events or say "tell me a joke".',
      },
      visitorName,
      stopSpeechRequested: false,
    };
  }

  const finalText = nextVisitorName
    ? engineOutput.responseText.split('{{visitorName}}').join(nextVisitorName)
    : engineOutput.responseText;

  return {
    engineOutput: {
      ...engineOutput,
      responseText: finalText,
    },
    visitorName: nextVisitorName,
    stopSpeechRequested: engineOutput.intentId === 'iot_stop_speaking',
  };
}

export function formatTextForRobotSpeech(
  text: string,
  pauseStyle: RobotVoicePreset['pauseStyle'],
): string {
  if (pauseStyle === 'deliberate') {
    return text.replace(/([.!?])\s+/g, '$1 ... ');
  }
  return text;
}
