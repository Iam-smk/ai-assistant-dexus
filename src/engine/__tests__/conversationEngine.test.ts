import { describe, expect, it } from 'vitest';
import { DEFAULT_ASSISTANT_CONFIG } from '../../data/defaultConfig';
import { DEFAULT_INTENTS } from '../../data/defaultIntents';
import { DEFAULT_RESPONSES } from '../../data/defaultResponses';
import { createInitialContext } from '../contextManager';
import { processConversationTurn } from '../conversationManager';

const FIXED_DATE = new Date('2026-12-18T10:30:00');

function runTurn(
  userText: string,
  context = createInitialContext(),
  language: 'en-IN' | 'ta-IN' = 'en-IN',
) {
  return processConversationTurn({
    userText,
    intents: DEFAULT_INTENTS,
    responses: DEFAULT_RESPONSES,
    config: DEFAULT_ASSISTANT_CONFIG,
    language,
    context,
    now: FIXED_DATE,
  });
}

describe('Rule-based Conversation Engine', () => {
  it('matches greetings and rotates responses naturally across turns', () => {
    const ctx0 = createInitialContext();
    const r1 = runTurn('Hello!', ctx0);
    expect(r1.intentId).toBe('greeting_basic');
    expect(r1.confidence).toBeGreaterThanOrEqual(0.8);

    const r2 = runTurn('Hi there', r1.updatedContext);
    expect(r2.intentId).toBe('greeting_basic');
    expect(r2.responseId).not.toBe(r1.responseId);
  });

  it('handles time-of-day greetings', () => {
    const r = runTurn('Good morning Dexus');
    expect(r.intentId).toBe('greeting_morning');
    expect(r.responseText).toMatch(/morning/i);
  });

  it('handles multi-turn conversation flow (greeting -> identity -> capabilities -> thank you)', () => {
    let ctx = createInitialContext();

    const t1 = runTurn('Hello', ctx);
    expect(t1.category).toBe('greeting');
    ctx = t1.updatedContext;

    const t2 = runTurn("What's your name?", ctx);
    expect(t2.intentId).toBe('intro_identity');
    expect(t2.responseText).toContain('Dexus');
    ctx = t2.updatedContext;

    const t3 = runTurn('What can you do?', ctx);
    expect(t3.intentId).toBe('intro_capabilities');
    ctx = t3.updatedContext;

    const t4 = runTurn('Thank you', ctx);
    expect(t4.intentId).toBe('general_thank_you');
  });

  it('uses real Date formatting for time, date, day, and tomorrow follow-ups', () => {
    const timeTurn = runTurn('What time is it?');
    expect(timeTurn.intentId).toBe('datetime_time');
    expect(timeTurn.responseText).toMatch(/10:30/i);

    const dateTurn = runTurn("What is today's date?", timeTurn.updatedContext);
    expect(dateTurn.intentId).toBe('datetime_date');
    expect(dateTurn.responseText).toContain('2026');
    expect(dateTurn.responseText).toContain('December');

    const dayTurn = runTurn('What day is today?', dateTurn.updatedContext);
    expect(dayTurn.intentId).toBe('datetime_day');
    expect(dayTurn.responseText).toContain('Friday');

    const tomorrowTurn = runTurn('What about tomorrow?', dayTurn.updatedContext);
    expect(tomorrowTurn.intentId).toBe('datetime_tomorrow');
    expect(tomorrowTurn.responseText).toContain('Saturday');
  });

  it('handles context-aware joke follow-ups ("tell me a joke" -> "yes" / "another one")', () => {
    const joke1 = runTurn('Tell me a joke');
    expect(joke1.intentId).toBe('smalltalk_joke');

    const joke2 = runTurn('Yes', joke1.updatedContext);
    expect(joke2.intentId).toBe('smalltalk_joke_more');
    expect(joke2.strategy).toBe('context_followup');

    const joke3 = runTurn('Another one', joke2.updatedContext);
    expect(joke3.intentId).toBe('smalltalk_joke_more');
    expect(joke3.responseId).not.toBe(joke2.responseId);
  });

  it('does not trigger context-only follow-up intents without prior context', () => {
    const fresh = runTurn('Another one', createInitialContext());
    expect(fresh.intentId).toBe('unknown');
  });

  it('returns polite fallback for unknown or out-of-scope inputs without hallucinating', () => {
    const unknown = runTurn('xyzzy blorp quantum toaster');
    expect(unknown.intentId).toBe('unknown');
    expect(unknown.category).toBe('unknown');
    expect(unknown.responseText).toMatch(/couldn't understand|supported/i);

    const weather = runTurn('What is the weather in Chennai?');
    expect(weather.intentId).toBe('unknown');
    expect(weather.responseText).toMatch(/live weather|offline rules/i);
  });

  it('handles empty input gracefully', () => {
    const empty = runTurn('   ');
    expect(empty.intentId).toBe('unknown');
    expect(empty.responseId).toBe('fallback_empty');
  });

  it('supports Tamil (ta-IN) intents and responses', () => {
    const taGreet = runTurn('வணக்கம்', createInitialContext(), 'ta-IN');
    expect(taGreet.intentId).toBe('greeting_basic');
    expect(taGreet.responseId).toBe('resp_greet_ta_1');

    const taTime = runTurn('நேரம் என்ன', taGreet.updatedContext, 'ta-IN');
    expect(taTime.intentId).toBe('datetime_time');
    expect(taTime.responseId).toBe('resp_time_ta_1');
  });
});
