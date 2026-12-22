import type { IotGreetingItem } from '../types/iot';

export const IOT_ROBOT_GREETINGS: readonly IotGreetingItem[] = [
  {
    id: 'greet_iot_1',
    text: 'Hey dude! Welcome to DEXUS.',
    asksName: false,
  },
  {
    id: 'greet_iot_2',
    text: 'Hello! Welcome to DEXUS.',
    asksName: false,
  },
  {
    id: 'greet_iot_3',
    text: "Hey! I'm DEXUS. Who's there?",
    asksName: true,
  },
  {
    id: 'greet_iot_4',
    text: 'Hey dude! Nice to meet you at DEXUS.',
    asksName: false,
  },
  {
    id: 'greet_iot_5',
    text: "Hey! Someone is here. What's your name?",
    asksName: true,
  },
  {
    id: 'greet_iot_6',
    text: "Welcome to DEXUS! I'm your friendly DEXUS robot.",
    asksName: false,
  },
  {
    id: 'greet_iot_7',
    text: 'Hello there! Welcome to DEXUS. How can I help you today?',
    asksName: false,
  },
  {
    id: 'greet_iot_8',
    text: 'Hey dude! Glad you stopped by—ask me anything about DEXUS!',
    asksName: false,
  },
];

export function pickRandomNonRepeatingGreeting(
  lastGreetingId: string | null,
  randomFn: () => number = Math.random,
): IotGreetingItem {
  const candidates =
    IOT_ROBOT_GREETINGS.length > 1 && lastGreetingId
      ? IOT_ROBOT_GREETINGS.filter((item) => item.id !== lastGreetingId)
      : IOT_ROBOT_GREETINGS;

  const idx = Math.floor(randomFn() * candidates.length);
  return candidates[Math.min(candidates.length - 1, Math.max(0, idx))];
}
