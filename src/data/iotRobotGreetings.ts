import type { IotGreetingItem } from '../types/iot';

export const IOT_ROBOT_GREETINGS: readonly IotGreetingItem[] = [
  {
    id: 'greet_iot_1',
    text: 'வணக்கம்! Welcome to DEXUS.',
    spokenTamilText: 'வணக்கம்! Welcome to DEXUS.',
    fallbackEnglishText: 'Vanakkam! Welcome to DEXUS.',
    preferNaturalTamil: true,
    asksName: false,
  },
  {
    id: 'greet_iot_2',
    text: 'வணக்கம்! Welcome to DEXUS 2K26.',
    spokenTamilText: 'வணக்கம்! Welcome to DEXUS 2K26.',
    fallbackEnglishText: 'Vanakkam! Welcome to DEXUS 2K26.',
    preferNaturalTamil: true,
    asksName: false,
  },
  {
    id: 'greet_iot_3',
    text: 'வணக்கம்! Welcome to DEXUS. How can I help you?',
    spokenTamilText: 'வணக்கம்! Welcome to DEXUS. இன்று நான் எப்படி உதவலாம்?',
    fallbackEnglishText: 'Vanakkam! Welcome to DEXUS. How can I help you?',
    preferNaturalTamil: true,
    asksName: false,
  },
  {
    id: 'greet_iot_4',
    text: 'வணக்கம்! Welcome to DEXUS. Nice to meet you!',
    spokenTamilText: 'வணக்கம்! Welcome to DEXUS. உங்களைச் சந்தித்ததில் மகிழ்ச்சி!',
    fallbackEnglishText: 'Vanakkam! Welcome to DEXUS. Nice to meet you!',
    preferNaturalTamil: true,
    asksName: false,
  },
  {
    id: 'greet_iot_5',
    text: "வணக்கம்! Welcome to DEXUS. What's your name?",
    spokenTamilText: 'வணக்கம்! Welcome to DEXUS. உங்கள் பெயர் என்ன?',
    fallbackEnglishText: "Vanakkam! Welcome to DEXUS. What's your name?",
    preferNaturalTamil: true,
    asksName: true,
  },
  {
    id: 'greet_iot_6',
    text: 'வணக்கம் நண்பா! Welcome to DEXUS.',
    spokenTamilText: 'வணக்கம் நண்பா! Welcome to DEXUS.',
    fallbackEnglishText: 'Vanakkam nanba! Welcome to DEXUS.',
    preferNaturalTamil: true,
    asksName: false,
  },
  {
    id: 'greet_iot_7',
    text: 'Hey dude! Welcome to DEXUS.',
    asksName: false,
  },
  {
    id: 'greet_iot_8',
    text: 'Hello! Welcome to DEXUS.',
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
