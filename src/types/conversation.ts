export type IntentCategory =
  | 'greeting'
  | 'introduction'
  | 'general'
  | 'time_date'
  | 'help'
  | 'small_talk'
  | 'symposium'
  | 'event'
  | 'registration'
  | 'rules'
  | 'contact'
  | 'unknown';

export type ConversationState =
  | 'idle'
  | 'greeting'
  | 'active'
  | 'awaiting_followup'
  | 'farewell';

export type InputSource = 'voice' | 'text' | 'quick-action';

export type MatchStrategy =
  | 'exact_phrase'
  | 'regex_pattern'
  | 'keyword_scoring'
  | 'context_followup'
  | 'fallback';

export interface IntentDefinition {
  id: string;
  name: string;
  category: IntentCategory;
  keywords: string[];
  alternativePhrases: string[];
  patterns?: string[];
  priority: number;
  enabled: boolean;
  followUpIntents?: string[];
  requiresContextIntents?: string[];
  minConfidence?: number;
  inlineResponses?: string[];
}

export interface ResponseEntry {
  id: string;
  intentId: string;
  text: string;
  language: string;
  variation: string;
}

export interface IntentMatchResult {
  intent: IntentDefinition;
  confidence: number;
  strategy: MatchStrategy;
  matchedTerms: string[];
}

export interface ConversationContext {
  state: ConversationState;
  lastIntentId: string | null;
  lastCategory: IntentCategory | null;
  recentIntentIds: string[];
  expectedFollowUps: string[];
  usedResponseIds: string[];
  turnCount: number;
  lastUpdatedAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  inputSource?: InputSource;
  intentId?: string;
  intentName?: string;
  category?: IntentCategory;
  confidence?: number;
  strategy?: MatchStrategy;
}

export interface EngineOutput {
  responseText: string;
  responseId: string;
  intentId: string;
  intentName: string;
  category: IntentCategory;
  confidence: number;
  strategy: MatchStrategy;
  matchedTerms: string[];
  updatedContext: ConversationContext;
}
