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

  it('guides completely on DEXUS 2K26 overview, date, fee, lunch, and eligibility', () => {
    const overview = runTurn('Tell me about DEXUS 2K26');
    expect(overview.intentId).toBe('dexus_overview');
    expect(overview.responseText).toContain('Ayya Nadar Janaki Ammal College');
    expect(overview.responseText).toContain('NIRF 2025');

    const schedule = runTurn('What is the date of DEXUS?', overview.updatedContext);
    expect(schedule.intentId).toBe('dexus_schedule_fee');
    expect(schedule.responseText).toContain('23 December 2026');
    expect(schedule.responseText).toContain('9:30 AM');

    const lunch = runTurn('Is lunch provided at the event?', schedule.updatedContext);
    expect(lunch.intentId).toBe('dexus_schedule_fee');
    expect(lunch.responseText).toContain('Lunch will be provided');

    const eligibility = runTurn('Can UG and PG combine into one team?');
    expect(eligibility.intentId).toBe('dexus_eligibility');
    expect(eligibility.responseText).toContain('BCA & MCA');
    expect(eligibility.responseText).toMatch(
      /one student can participate in only one event/i,
    );
  });

  it('guides on registration steps, UPI payment, rules, documents, committee, and contacts', () => {
    const reg = runTurn('How do I register for DEXUS?');
    expect(reg.intentId).toBe('dexus_registration');
    expect(reg.responseText).toContain('My Pass');
    expect(reg.responseText).toContain('DX26-XXXXXX');

    const pay = runTurn('What is the official UPI ID?', reg.updatedContext);
    expect(pay.intentId).toBe('dexus_payment');
    expect(pay.responseText).toContain('sathiyapalaniselvam1010-1@okaxis');

    const rules = runTurn('What are the general rules?');
    expect(rules.intentId).toBe('dexus_rules');
    expect(rules.responseText).toContain('E-Certificates');

    const docs = runTurn('What documents should I bring?');
    expect(docs.intentId).toBe('dexus_documents');
    expect(docs.responseText).toContain('Bonafide Certificate');
    expect(docs.responseText).toContain('Original College ID Card');

    const committee = runTurn('Who are the organizing committee members?');
    expect(committee.intentId).toBe('dexus_committee');
    expect(committee.responseText).toContain('Dr. V. JAYA KUMAR');
    expect(committee.responseText).toContain('V. Lokesh');

    const contact = runTurn('What is the contact phone number?');
    expect(contact.intentId).toBe('dexus_contact');
    expect(contact.responseText).toContain('datascience2025anjac@gmail.com');
    expect(contact.responseText).toContain('8838776711');
  });

  it('lists all 7 events and gives detailed rules for every specific event', () => {
    const allEvents = runTurn('List all 7 events');
    expect(allEvents.intentId).toBe('dexus_events_all');
    expect(allEvents.responseText).toContain('PYTHON CLASH');
    expect(allEvents.responseText).toContain('AI DIRECTOR');

    const e1 = runTurn('Tell me about Python Clash', allEvents.updatedContext);
    expect(e1.intentId).toBe('event_python_clash');
    expect(e1.responseText).toContain('PYTHON ONLY');

    const e2 = runTurn('Human versus AI rules', e1.updatedContext);
    expect(e2.intentId).toBe('event_human_vs_ai');
    expect(e2.responseText).toContain('15 Minutes Writing');

    const e3 = runTurn('How does Treasure Hunt work?');
    expect(e3.intentId).toBe('event_treasure_hunt');
    expect(e3.responseText).toContain('3 members');

    const e4 = runTurn('Prompt Wars details');
    expect(e4.intentId).toBe('event_prompt_wars');
    expect(e4.responseText).toContain('Reverse Prompting');

    const e5 = runTurn('Rules for Pixel Perfect');
    expect(e5.intentId).toBe('event_pixel_perfect');
    expect(e5.responseText).toContain('Photoshop');

    const e6 = runTurn('Tell me about Innovator Auction');
    expect(e6.intentId).toBe('event_innovator_auction');
    expect(e6.responseText).toContain('2–3 members');

    const e7 = runTurn('What are the official AI Director topics?');
    expect(e7.intentId).toBe('event_ai_director');
    expect(e7.responseText).toContain('20.12.2026');
    expect(e7.responseText).toContain('When AI Learned to Dream.');
  });

  it('handles unpublished website details honestly without fabricating answers', () => {
    const prize = runTurn('What is the cash prize amount?');
    expect(prize.intentId).toBe('dexus_not_specified');
    expect(prize.responseText).toContain('NOT specified');
    expect(prize.responseText).toContain('8838776711');

    const rubric = runTurn('What is the scoring rubric?');
    expect(rubric.intentId).toBe('dexus_not_specified');
  });

  it('supports Tamil queries for DEXUS 2K26 guidance', () => {
    const taEvents = runTurn('என்ன நிகழ்வுகள் உள்ளன', createInitialContext(), 'ta-IN');
    expect(taEvents.intentId).toBe('dexus_events_all');
    expect(taEvents.responseId).toBe('resp_dexus_events_all_ta_1');
  });
});
