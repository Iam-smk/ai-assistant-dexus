import type { AssistantConfig, SupportedLanguage } from '../types/assistant';
import type {
  ConversationContext,
  IntentDefinition,
  ResponseEntry,
} from '../types/conversation';
import {
  formatCurrentDate,
  formatCurrentDay,
  formatCurrentTime,
  formatTomorrowDate,
  getGreetingPeriod,
  getTamilGreetingPeriod,
} from '../utils/dateTime';

function filterResponsesByLanguage(
  candidates: ResponseEntry[],
  language: SupportedLanguage,
): ResponseEntry[] {
  const exactLang = candidates.filter(
    (entry) => entry.language.toLowerCase() === language.toLowerCase(),
  );
  if (exactLang.length > 0) return exactLang;

  const baseLang = language.split('-')[0].toLowerCase();
  const baseMatches = candidates.filter((entry) =>
    entry.language.toLowerCase().startsWith(baseLang),
  );
  if (baseMatches.length > 0) return baseMatches;

  // Fallback to English if Tamil or another language lacks a specific response entry
  const englishMatches = candidates.filter((entry) =>
    entry.language.toLowerCase().startsWith('en'),
  );
  if (englishMatches.length > 0) return englishMatches;

  return candidates;
}

export function interpolateResponseTemplate(
  template: string,
  config: AssistantConfig,
  language: SupportedLanguage,
  now: Date,
): string {
  const tomorrow = formatTomorrowDate(language, now);
  const greetingPeriod =
    language === 'ta-IN'
      ? getTamilGreetingPeriod(now)
      : getGreetingPeriod(now);

  const replacements: Record<string, string> = {
    '{{assistantName}}': config.assistantName,
    '{{time}}': formatCurrentTime(language, now),
    '{{date}}': formatCurrentDate(language, now),
    '{{day}}': formatCurrentDay(language, now),
    '{{tomorrowDate}}': tomorrow.dateText,
    '{{tomorrowDay}}': tomorrow.dayText,
    '{{greetingPeriod}}': greetingPeriod,
  };

  let output = template;
  for (const [token, value] of Object.entries(replacements)) {
    output = output.split(token).join(value);
  }
  return output;
}

export function selectResponse(
  intent: IntentDefinition,
  responses: ResponseEntry[],
  config: AssistantConfig,
  language: SupportedLanguage,
  context: ConversationContext,
  now: Date = new Date(),
): { text: string; responseId: string } {
  const intentResponses = responses.filter(
    (entry) => entry.intentId === intent.id,
  );

  let pool = filterResponsesByLanguage(intentResponses, language);

  if (pool.length === 0 && intent.inlineResponses?.length) {
    pool = intent.inlineResponses.map((text, index) => ({
      id: `${intent.id}_inline_${index}`,
      intentId: intent.id,
      text,
      language,
      variation: `inline_${index}`,
    }));
  }

  if (pool.length === 0) {
    return {
      text: `I recognized "${intent.name}", but no response template is configured for it yet.`,
      responseId: `${intent.id}_missing`,
    };
  }

  // Prefer variations not recently spoken in the current session
  const unused = pool.filter(
    (entry) => !context.usedResponseIds.includes(entry.id),
  );
  const selectionPool = unused.length > 0 ? unused : pool;
  const chosen = selectionPool[context.turnCount % selectionPool.length];

  return {
    text: interpolateResponseTemplate(chosen.text, config, language, now),
    responseId: chosen.id,
  };
}
