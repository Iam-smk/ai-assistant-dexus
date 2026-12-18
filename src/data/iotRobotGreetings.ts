import type { IotGreetingItem } from '../types/iot';

export const IOT_ROBOT_GREETINGS: readonly IotGreetingItem[] = [
  {
    id: 'greet_iot_1',
    text: "Hey! I'm DEXUS. Who's there?",
    asksName: true,
  },
  {
    id: 'greet_iot_2',
    text: 'Hello there! Welcome to DEXUS.',
    asksName: false,
  },
  {
    id: 'greet_iot_3',
    text: "Hey! Someone is here. What's your name?",
    asksName: true,
  },
  {
    id: 'greet_iot_4',
    text: "Greetings! I'm DEXUS. Nice to meet you.",
    asksName: false,
  },
  {
    id: 'greet_iot_5',
    text: 'Oh! I see someone approaching. How are you?',
    asksName: false,
  },
  {
    id: 'greet_iot_6',
    text: "Welcome! I'm your friendly DEXUS robot.",
    asksName: false,
  },
  {
    id: 'greet_iot_7',
    text: 'Hey there! What brings you here today?',
    asksName: false,
  },
  {
    id: 'greet_iot_8',
    text: "Hello! Come closer. Let's have a conversation.",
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
