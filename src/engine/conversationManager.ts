import type { AssistantConfig, SupportedLanguage } from '../types/assistant';
import type {
  ConversationContext,
  EngineOutput,
  IntentDefinition,
  ResponseEntry,
} from '../types/conversation';
import { updateConversationContext } from './contextManager';
import { handleFallback } from './fallbackHandler';
import { matchIntent } from './intentMatcher';
import { selectResponse } from './responseEngine';

export interface ProcessTurnInput {
  userText: string;
  intents: IntentDefinition[];
  responses: ResponseEntry[];
  config: AssistantConfig;
  language: SupportedLanguage;
  context: ConversationContext;
  now?: Date;
}

function resolveContextualIntent(
  matchedIntentId: string,
  intents: IntentDefinition[],
  context: ConversationContext,
): IntentDefinition | null {
  // If user confirms ("yes", "sure") right after hearing a joke, continue with another joke
  if (
    matchedIntentId === 'general_affirmative' &&
    (context.lastIntentId === 'smalltalk_joke' ||
      context.lastIntentId === 'smalltalk_joke_more')
  ) {
    return (
      intents.find((item) => item.id === 'smalltalk_joke_more' && item.enabled) ??
      null
    );
  }

  // If user confirms right after capability overview, show help commands
  if (
    matchedIntentId === 'general_affirmative' &&
    context.lastIntentId === 'intro_capabilities'
  ) {
    return (
      intents.find((item) => item.id === 'help_commands' && item.enabled) ?? null
    );
  }

  return null;
}

export function processConversationTurn(input: ProcessTurnInput): EngineOutput {
  const {
    userText,
    intents,
    responses,
    config,
    language,
    context,
    now = new Date(),
  } = input;

  const match = matchIntent(userText, intents, context, config.features);

  if (!match) {
    const fallback = handleFallback(userText, language, context);
    const updatedContext = updateConversationContext(
      context,
      null,
      fallback.responseId,
      now.getTime(),
    );

    return {
      responseText: fallback.text,
      responseId: fallback.responseId,
      intentId: 'unknown',
      intentName: 'Unknown Intent',
      category: 'unknown',
      confidence: 0,
      strategy: 'fallback',
      matchedTerms: [],
      updatedContext,
    };
  }

  const contextualOverride = resolveContextualIntent(
    match.intent.id,
    intents,
    context,
  );
  const effectiveIntent = contextualOverride ?? match.intent;
  const effectiveStrategy = contextualOverride
    ? 'context_followup'
    : match.strategy;

  const selected = selectResponse(
    effectiveIntent,
    responses,
    config,
    language,
    context,
    now,
  );

  const updatedContext = updateConversationContext(
    context,
    effectiveIntent,
    selected.responseId,
    now.getTime(),
  );

  return {
    responseText: selected.text,
    responseId: selected.responseId,
    intentId: effectiveIntent.id,
    intentName: effectiveIntent.name,
    category: effectiveIntent.category,
    confidence: match.confidence,
    strategy: effectiveStrategy,
    matchedTerms: match.matchedTerms,
    updatedContext,
  };
}
