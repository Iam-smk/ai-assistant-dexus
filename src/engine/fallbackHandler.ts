import type { SupportedLanguage } from '../types/assistant';
import type { ConversationContext } from '../types/conversation';
import { normalizeText } from './textNormalizer';

const OUT_OF_SCOPE_PATTERNS: ReadonlyArray<{
  pattern: RegExp;
  en: string;
  ta: string;
}> = [
  {
    pattern: /\b(weather|forecast|temperature|rain|humidity)\b/i,
    en: "I don't have live weather data because I operate purely on predefined offline rules without external APIs. You can ask me for the current time, date, a joke, or say 'help' to see what I support.",
    ta: 'என்னால் நேரடி வானிலை தகவல்களை வழங்க முடியாது, ஏனெனில் நான் வரையறுக்கப்பட்ட விதிகளின் அடிப்படையில் மட்டுமே செயல்படுகிறேன். நேரம், தேதி அல்லது நகைச்சுவை கேட்கலாம்.',
  },
  {
    pattern: /\b(news|headline|stock|bitcoin|price|score|cricket|match)\b/i,
    en: "I can't fetch live news, prices, or web updates since I don't connect to search engines or external AI models. Ask 'what can you do' to see my supported commands.",
    ta: 'நேரடி செய்திகள் அல்லது இணையத் தகவல்களை என்னால் தேட முடியாது. நான் என்ன செய்ய முடியும் என்பதை அறிய "உதவி" என்று கேளுங்கள்.',
  },
  {
    pattern: /\b(calculate|solve|equation|code|program|write\s+an?\s+essay|translate)\b/i,
    en: "I'm a deterministic, rule-based voice assistant—I don't use an LLM for open-ended calculations, coding, or essays. Try asking for the time, date, motivation, or a joke!",
    ta: 'நான் விதி அடிப்படையிலான குரல் உதவியாளர் என்பதால் கணக்குகள் அல்லது கட்டுரைகளை உருவாக்க முடியாது. நேரம், தேதி, அல்லது நகைச்சுவை கேளுங்கள்!',
  },
];

const GENERAL_FALLBACKS_EN = [
  "I'm sorry, I couldn't understand that. You can ask me about DEXUS 2K26 events, registration steps, fees, eligibility, rules, committee, or contacts—or try saying 'help'.",
  "I didn't quite catch a supported command there. Try asking 'List all events', 'How to register for DEXUS?', 'Event rules', or 'What time is it?'.",
  "I'm a rule-based assistant for general voice commands and the complete DEXUS 2K26 Intercollegiate Guide. Could you rephrase your question?",
];

const GENERAL_FALLBACKS_TA = [
  'மன்னிக்கவும், நீங்கள் கூறியதை என்னால் புரிந்துகொள்ள முடியவில்லை. DEXUS 2K26 நிகழ்வுகள், பதிவு முறை, விதிகள், அல்லது "உதவி" என்று கேட்டுப் பாருங்கள்.',
  'என்னால் வரையறுக்கப்பட்ட கட்டளைகள் மற்றும் DEXUS 2K26 வழிகாட்டி தகவல்களுக்கு மட்டுமே பதிலளிக்க முடியும். "உதவி" என்று கேட்டு பாருங்கள்.',
];

export function handleFallback(
  rawInput: string,
  language: SupportedLanguage,
  context: ConversationContext,
): { text: string; responseId: string } {
  const { cleaned } = normalizeText(rawInput);

  if (!cleaned) {
    return {
      text:
        language === 'ta-IN'
          ? 'உங்கள் செய்தி காலியாக உள்ளது. தயவுசெய்து ஏதேனும் பேசுங்கள் அல்லது தட்டச்சு செய்யுங்கள்.'
          : 'It looks like your message was empty. Please speak or type a command.',
      responseId: 'fallback_empty',
    };
  }

  for (let i = 0; i < OUT_OF_SCOPE_PATTERNS.length; i += 1) {
    const rule = OUT_OF_SCOPE_PATTERNS[i];
    if (rule.pattern.test(rawInput)) {
      return {
        text: language === 'ta-IN' ? rule.ta : rule.en,
        responseId: `fallback_oos_${i}`,
      };
    }
  }

  const pool =
    language === 'ta-IN' ? GENERAL_FALLBACKS_TA : GENERAL_FALLBACKS_EN;
  const index = context.turnCount % pool.length;

  return {
    text: pool[index],
    responseId: `fallback_unknown_${index}`,
  };
}
