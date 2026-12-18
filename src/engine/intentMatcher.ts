import type { AssistantFeatures } from '../types/assistant';
import type {
  ConversationContext,
  IntentDefinition,
  IntentMatchResult,
  MatchStrategy,
} from '../types/conversation';
import { normalizeText, type NormalizedInput } from './textNormalizer';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isFeatureEnabledForIntent(
  intent: IntentDefinition,
  features?: AssistantFeatures,
): boolean {
  if (!features) return true;
  if (intent.category === 'small_talk' && !features.smallTalkEnabled) {
    return false;
  }
  if (intent.category === 'time_date' && !features.timeDateEnabled) {
    return false;
  }
  return true;
}

function isContextRequirementSatisfied(
  intent: IntentDefinition,
  context: ConversationContext,
): boolean {
  if (!intent.requiresContextIntents || intent.requiresContextIntents.length === 0) {
    return true;
  }
  if (
    context.lastIntentId &&
    intent.requiresContextIntents.includes(context.lastIntentId)
  ) {
    return true;
  }
  return context.expectedFollowUps.includes(intent.id);
}

function scoreIntent(
  intent: IntentDefinition,
  normalized: NormalizedInput,
  context: ConversationContext,
): IntentMatchResult | null {
  const { cleaned, tokens, canonicalTokens } = normalized;
  if (!cleaned) return null;

  let bestConfidence = 0;
  let strategy: MatchStrategy = 'keyword_scoring';
  const matchedTerms = new Set<string>();

  // 1. Exact and phrase matching
  for (const phrase of intent.alternativePhrases) {
    const normPhrase = normalizeText(phrase).cleaned;
    if (!normPhrase) continue;

    if (cleaned === normPhrase) {
      bestConfidence = Math.max(bestConfidence, 0.98);
      strategy = 'exact_phrase';
      matchedTerms.add(phrase);
    } else {
      const phraseBoundary = new RegExp(`(^|\\s)${escapeRegex(normPhrase)}(\\s|$)`, 'u');
      if (phraseBoundary.test(cleaned)) {
        const phraseWords = normPhrase.split(' ').length;
        const coverage = Math.min(1, phraseWords / Math.max(1, tokens.length));
        const phraseScore = 0.78 + coverage * 0.16;
        if (phraseScore > bestConfidence) {
          bestConfidence = phraseScore;
          strategy = 'exact_phrase';
        }
        matchedTerms.add(phrase);
      }
    }
  }

  // 2. Regex pattern matching
  if (intent.patterns && intent.patterns.length > 0) {
    for (const patternSource of intent.patterns) {
      try {
        const regex = new RegExp(patternSource, 'iu');
        if (regex.test(cleaned) || regex.test(normalized.raw)) {
          const patternScore = patternSource.startsWith('^') ? 0.93 : 0.87;
          if (patternScore > bestConfidence) {
            bestConfidence = patternScore;
            strategy = 'regex_pattern';
          }
          matchedTerms.add(patternSource);
        }
      } catch {
        // Ignore malformed custom regex rules from external data
      }
    }
  }

  // 3. Keyword + synonym scoring
  const tokenSet = new Set(tokens);
  const canonicalSet = new Set(canonicalTokens);
  let keywordHits = 0;

  for (const keyword of intent.keywords) {
    const normKeyword = normalizeText(keyword).cleaned;
    if (!normKeyword) continue;

    if (normKeyword.includes(' ')) {
      if (cleaned.includes(normKeyword)) {
        keywordHits += 1;
        matchedTerms.add(keyword);
      }
    } else if (tokenSet.has(normKeyword) || canonicalSet.has(normKeyword)) {
      keywordHits += 1;
      matchedTerms.add(keyword);
    }
  }

  if (keywordHits > 0) {
    const keywordDenominator = Math.max(1, Math.min(intent.keywords.length, 3));
    const recallScore = Math.min(1, keywordHits / keywordDenominator);
    const precisionScore = Math.min(1, keywordHits / Math.max(1, tokens.length));
    const keywordConfidence = 0.5 * recallScore + 0.35 * precisionScore;

    if (keywordConfidence > bestConfidence) {
      bestConfidence = keywordConfidence;
      strategy = 'keyword_scoring';
    }
  }

  // 4. Context follow-up boost
  const isExpectedFollowUp = context.expectedFollowUps.includes(intent.id);
  const hasRequiredContext =
    Boolean(intent.requiresContextIntents?.length) &&
    isContextRequirementSatisfied(intent, context);

  if (bestConfidence > 0 && (isExpectedFollowUp || hasRequiredContext)) {
    bestConfidence = Math.min(0.99, bestConfidence + 0.14);
    if (strategy === 'keyword_scoring' || hasRequiredContext) {
      strategy = 'context_followup';
    }
  }

  const threshold = intent.minConfidence ?? 0.45;
  if (bestConfidence < threshold) {
    return null;
  }

  return {
    intent,
    confidence: Number(bestConfidence.toFixed(3)),
    strategy,
    matchedTerms: Array.from(matchedTerms),
  };
}

export function matchIntent(
  rawInput: string,
  intents: IntentDefinition[],
  context: ConversationContext,
  features?: AssistantFeatures,
): IntentMatchResult | null {
  const normalized = normalizeText(rawInput);
  if (!normalized.cleaned) {
    return null;
  }

  const candidates: IntentMatchResult[] = [];

  for (const intent of intents) {
    if (!intent.enabled) continue;
    if (!isFeatureEnabledForIntent(intent, features)) continue;
    if (!isContextRequirementSatisfied(intent, context)) continue;

    const result = scoreIntent(intent, normalized, context);
    if (result) {
      candidates.push(result);
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort((a, b) => {
    const scoreA = a.confidence + a.intent.priority / 1000;
    const scoreB = b.confidence + b.intent.priority / 1000;
    return scoreB - scoreA;
  });

  return candidates[0];
}
