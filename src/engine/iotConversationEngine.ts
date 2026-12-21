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
import type { OledEyeExpression, RobotVoicePreset } from '../types/iot';

const REQUESTED_EMOTION_REGEX =
  /\b(idle|happy|excited|love|wink|cool|sad|angry|curious|surprised|sleepy|error)\b/iu;

export function extractRequestedEmotion(
  rawInput: string,
): OledEyeExpression | null {
  const match = REQUESTED_EMOTION_REGEX.exec(rawInput);
  if (!match?.[1]) return null;
  return match[1].toLowerCase() as OledEyeExpression;
}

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
  'sad',
  'angry',
  'upset',
  'lonely',
  'cool',
  'excited',
  'sleepy',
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
  suggestedExpression: OledEyeExpression;
}

function resolveSuggestedExpression(
  intentId: string,
  category: string,
  userText: string,
): OledEyeExpression {
  if (intentId === 'iot_show_emotion') {
    return extractRequestedEmotion(userText) ?? 'happy';
  }
  if (
    intentId === 'iot_love_you' ||
    intentId === 'smalltalk_compliment' ||
    intentId === 'general_thank_you' ||
    intentId === 'general_nice_to_meet'
  ) {
    return 'love';
  }
  if (intentId === 'iot_sad_comfort') {
    return 'sad';
  }
  if (intentId === 'iot_rude_or_angry') {
    return 'angry';
  }
  if (intentId === 'iot_cool_wink') {
    return /\bwink\b/iu.test(userText) ? 'wink' : 'cool';
  }
  if (intentId === 'smalltalk_joke' || intentId === 'smalltalk_joke_more') {
    return 'wink';
  }
  if (intentId === 'smalltalk_motivation' || intentId === 'iot_fun_interaction') {
    return 'excited';
  }
  if (intentId === 'general_goodbye' || intentId === 'general_good_night') {
    return 'sleepy';
  }
  if (intentId === 'unknown') {
    return 'curious';
  }
  if (
    category === 'greeting' ||
    intentId === 'iot_introduce_name' ||
    intentId === 'iot_remembered_name'
  ) {
    return 'happy';
  }
  return 'speaking';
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
        suggestedExpression: 'happy',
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
      suggestedExpression: 'curious',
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
      suggestedExpression: 'happy',
    };
  }

  let responseText = nextVisitorName
    ? engineOutput.responseText.split('{{visitorName}}').join(nextVisitorName)
    : engineOutput.responseText;

  const suggestedExpression = resolveSuggestedExpression(
    engineOutput.intentId,
    engineOutput.category,
    userText,
  );

  if (engineOutput.intentId === 'iot_cool_wink') {
    responseText =
      suggestedExpression === 'wink'
        ? 'Right back at you! Here is a playful DEXUS robot wink.'
        : 'Looking sharp! Putting on my cool robot shades just for you.';
  } else if (engineOutput.intentId === 'iot_show_emotion') {
    responseText = `Switching my OLED eyes to ${suggestedExpression} mode for you!`;
  }

  return {
    engineOutput: {
      ...engineOutput,
      responseText,
    },
    visitorName: nextVisitorName,
    stopSpeechRequested: engineOutput.intentId === 'iot_stop_speaking',
    suggestedExpression,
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
