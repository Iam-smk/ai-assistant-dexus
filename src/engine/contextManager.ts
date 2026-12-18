import type {
  ConversationContext,
  ConversationState,
  IntentDefinition,
} from '../types/conversation';

export function createInitialContext(): ConversationContext {
  return {
    state: 'idle',
    lastIntentId: null,
    lastCategory: null,
    recentIntentIds: [],
    expectedFollowUps: [],
    usedResponseIds: [],
    turnCount: 0,
    lastUpdatedAt: Date.now(),
  };
}

function deriveNextState(intent: IntentDefinition | null): ConversationState {
  if (!intent) return 'active';

  if (intent.category === 'greeting') {
    return 'greeting';
  }
  if (intent.id === 'general_goodbye' || intent.id === 'general_good_night') {
    return 'farewell';
  }
  if (intent.followUpIntents && intent.followUpIntents.length > 0) {
    return 'awaiting_followup';
  }
  return 'active';
}

export function updateConversationContext(
  previous: ConversationContext,
  matchedIntent: IntentDefinition | null,
  responseId: string,
  now: number = Date.now(),
): ConversationContext {
  const nextRecent = matchedIntent
    ? [...previous.recentIntentIds, matchedIntent.id].slice(-10)
    : previous.recentIntentIds;

  const nextUsedResponses = responseId
    ? [...previous.usedResponseIds, responseId].slice(-24)
    : previous.usedResponseIds;

  return {
    state: deriveNextState(matchedIntent),
    lastIntentId: matchedIntent ? matchedIntent.id : previous.lastIntentId,
    lastCategory: matchedIntent ? matchedIntent.category : previous.lastCategory,
    recentIntentIds: nextRecent,
    expectedFollowUps: matchedIntent?.followUpIntents ?? [],
    usedResponseIds: nextUsedResponses,
    turnCount: previous.turnCount + 1,
    lastUpdatedAt: now,
  };
}
