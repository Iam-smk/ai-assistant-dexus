export interface NormalizedInput {
  raw: string;
  cleaned: string;
  tokens: string[];
  canonicalTokens: string[];
}

const CONTRACTIONS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bwhat's\b/giu, 'what is'],
  [/\bwho's\b/giu, 'who is'],
  [/\bhow's\b/giu, 'how is'],
  [/\bit's\b/giu, 'it is'],
  [/\bthat's\b/giu, 'that is'],
  [/\bi'm\b/giu, 'i am'],
  [/\byou're\b/giu, 'you are'],
  [/\btoday's\b/giu, 'todays'],
  [/\btomorrow's\b/giu, 'tomorrows'],
  [/\bcan't\b/giu, 'cannot'],
  [/\bdon't\b/giu, 'do not'],
  [/\bwon't\b/giu, 'will not'],
  [/\bwhats\b/giu, 'what is'],
  [/\bhows\b/giu, 'how is'],
];

const SYNONYM_MAP: Readonly<Record<string, string>> = {
  hiya: 'hi',
  howdy: 'hello',
  greetings: 'hello',
  thx: 'thanks',
  ty: 'thanks',
  cya: 'goodbye',
  goodnight: 'night',
  colour: 'color',
  favourite: 'favorite',
  humour: 'humor',
  humorous: 'funny',
  hilarious: 'funny',
  comedy: 'joke',
  jokes: 'joke',
  inspirational: 'motivation',
  motivating: 'motivation',
  capabilities: 'features',
  commands: 'help',
  assist: 'help',
  assistance: 'help',
  versus: 'vs',
  bonafied: 'bonafide',
  fees: 'fee',
  charges: 'fee',
  enroll: 'register',
  enrollment: 'register',
  signup: 'register',
  contests: 'events',
  competitions: 'events',
  competition: 'event',
  contest: 'event',
  dept: 'department',
  departments: 'department',
  timings: 'schedule',
  timetable: 'schedule',
  certificates: 'certificate',
  organisers: 'organizers',
  coordinators: 'organizers',
};

export function normalizeText(input: string): NormalizedInput {
  const raw = input.normalize('NFC').trim();
  let expanded = raw.toLowerCase();

  for (const [pattern, replacement] of CONTRACTIONS) {
    expanded = expanded.replace(pattern, replacement);
  }

  // Keep Unicode letters, combining marks (essential for Tamil), digits, and spaces
  const cleaned = expanded
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const tokens = cleaned.length > 0 ? cleaned.split(' ') : [];
  const canonicalTokens = tokens.map((token) => SYNONYM_MAP[token] ?? token);

  return {
    raw,
    cleaned,
    tokens,
    canonicalTokens,
  };
}
