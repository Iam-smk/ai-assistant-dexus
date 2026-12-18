import type { ResponseEntry } from '../types/conversation';
import { DEXUS_GUIDE_RESPONSES } from './dexusGuideResponses';

export const DEFAULT_RESPONSES: ResponseEntry[] = [
  // Greeting Basic
  {
    id: 'resp_greet_1',
    intentId: 'greeting_basic',
    text: "Hello! It's great to hear from you. How can I help you today?",
    language: 'en-IN',
    variation: 'friendly_1',
  },
  {
    id: 'resp_greet_2',
    intentId: 'greeting_basic',
    text: "Hi there! I'm {{assistantName}}, ready whenever you are. Would you like to check the time, hear a joke, or see what I can do?",
    language: 'en-IN',
    variation: 'friendly_2',
  },
  {
    id: 'resp_greet_3',
    intentId: 'greeting_basic',
    text: 'Hey! Nice to connect with you. Ask me for the time, date, a joke, or say help to explore my commands.',
    language: 'en-IN',
    variation: 'friendly_3',
  },
  {
    id: 'resp_greet_ta_1',
    intentId: 'greeting_basic',
    text: 'வணக்கம்! நான் {{assistantName}}. இன்று நான் உங்களுக்கு எப்படி உதவலாம்?',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // Greeting Morning
  {
    id: 'resp_morning_1',
    intentId: 'greeting_morning',
    text: 'Good morning! Hope your day starts off wonderfully. It is currently {{time}}. How can I assist you?',
    language: 'en-IN',
    variation: 'morning_1',
  },
  {
    id: 'resp_morning_2',
    intentId: 'greeting_morning',
    text: 'A very good morning to you! Ready to help with the time, date, or a quick motivational boost.',
    language: 'en-IN',
    variation: 'morning_2',
  },
  {
    id: 'resp_morning_ta_1',
    intentId: 'greeting_morning',
    text: 'இனிய காலை வணக்கம்! இப்போது நேரம் {{time}}. நான் உங்களுக்கு என்ன உதவ வேண்டும்?',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // Greeting Afternoon
  {
    id: 'resp_afternoon_1',
    intentId: 'greeting_afternoon',
    text: 'Good afternoon! How is your day going so far? Let me know how I can help.',
    language: 'en-IN',
    variation: 'afternoon_1',
  },
  {
    id: 'resp_afternoon_2',
    intentId: 'greeting_afternoon',
    text: 'Good afternoon! It is {{time}} on {{day}}. What can I do for you?',
    language: 'en-IN',
    variation: 'afternoon_2',
  },
  {
    id: 'resp_afternoon_ta_1',
    intentId: 'greeting_afternoon',
    text: 'இனிய மதிய வணக்கம்! நான் உங்களுக்கு எப்படி உதவலாம்?',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // Greeting Evening
  {
    id: 'resp_evening_1',
    intentId: 'greeting_evening',
    text: 'Good evening! I hope you had a productive day. How can I assist you tonight?',
    language: 'en-IN',
    variation: 'evening_1',
  },
  {
    id: 'resp_evening_2',
    intentId: 'greeting_evening',
    text: 'Good evening! Feel free to ask for the time, date, a joke to unwind, or say help for all commands.',
    language: 'en-IN',
    variation: 'evening_2',
  },
  {
    id: 'resp_evening_ta_1',
    intentId: 'greeting_evening',
    text: 'இனிய மாலை வணக்கம்! இன்று உங்களுக்கு நான் எவ்வாறு உதவலாம்?',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // Introduction - Identity
  {
    id: 'resp_intro_id_1',
    intentId: 'intro_identity',
    text: "I'm {{assistantName}}, a voice-based assistant built with deterministic, rule-based conversation logic. You can talk to me using your microphone or type your messages.",
    language: 'en-IN',
    variation: 'identity_1',
  },
  {
    id: 'resp_intro_id_2',
    intentId: 'intro_identity',
    text: 'My name is {{assistantName}}. I run on predefined intent recognition and browser speech APIs—no external generative AI—so my responses are fast, predictable, and privacy-friendly.',
    language: 'en-IN',
    variation: 'identity_2',
  },
  {
    id: 'resp_intro_id_ta_1',
    intentId: 'intro_identity',
    text: 'நான் {{assistantName}}, விதி அடிப்படையிலான குரல் உதவியாளர். நீங்கள் மைக்ரோஃபோன் அல்லது உரை மூலம் என்னுடன் பேசலாம்.',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // Introduction - Capabilities
  {
    id: 'resp_intro_cap_1',
    intentId: 'intro_capabilities',
    text: 'I am your DEXUS 2K26 Intercollegiate Guide and rule-based voice assistant! I can explain all 7 DEXUS events (Python Clash, Human vs AI, Treasure Hunt, Prompt Wars, Pixel Perfect, Innovator Auction, AI Director), registration & UPI payment steps, eligibility, mandatory documents, committee & contacts—plus tell live time/date and share jokes or motivation.',
    language: 'en-IN',
    variation: 'cap_1',
  },
  {
    id: 'resp_intro_cap_2',
    intentId: 'intro_capabilities',
    text: 'Using predefined conversation rules (no LLM), I guide participants completely on DEXUS 2K26 at ANJAC Sivakasi—event rules, team sizes, deadlines, Rs. 200/- fee & UPI flow, Bonafide/ID checklist—and also handle greetings, live clock/calendar queries, and small talk. Would you like to hear all 7 events or how to register?',
    language: 'en-IN',
    variation: 'cap_2',
  },
  {
    id: 'resp_intro_cap_ta_1',
    intentId: 'intro_capabilities',
    text: 'நான் DEXUS 2K26 கல்லூரிகளுக்கு இடையேயான விழாவின் முழு வழிகாட்டி மற்றும் விதி அடிப்படையிலான குரல் உதவியாளர். 7 நிகழ்வுகள், பதிவு முறை, கட்டணம், விதிகள், மற்றும் நேரம்/தேதி, நகைச்சுவை போன்றவற்றில் உதவ முடியும்.',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // General - How Are You
  {
    id: 'resp_how_1',
    intentId: 'general_how_are_you',
    text: "I'm doing great, thank you for asking! All my conversation rules are running smoothly. How can I help you today?",
    language: 'en-IN',
    variation: 'how_1',
  },
  {
    id: 'resp_how_2',
    intentId: 'general_how_are_you',
    text: "I'm doing wonderfully and ready to listen! Would you like to check the time or hear something fun?",
    language: 'en-IN',
    variation: 'how_2',
  },
  {
    id: 'resp_how_ta_1',
    intentId: 'general_how_are_you',
    text: 'நான் நன்றாக இருக்கிறேன், கேட்டதற்கு நன்றி! உங்களுக்கு நான் என்ன உதவ வேண்டும்?',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // General - What Doing
  {
    id: 'resp_what_doing_1',
    intentId: 'general_what_doing',
    text: "I'm right here listening and waiting for your next command! Ask me for the time, date, or a quick joke anytime.",
    language: 'en-IN',
    variation: 'doing_1',
  },
  {
    id: 'resp_what_doing_2',
    intentId: 'general_what_doing',
    text: 'Just keeping my voice synthesizer warmed up and ready to assist you.',
    language: 'en-IN',
    variation: 'doing_2',
  },

  // General - Are You There
  {
    id: 'resp_there_1',
    intentId: 'general_are_you_there',
    text: "Yes, I'm right here and listening! What would you like to do?",
    language: 'en-IN',
    variation: 'there_1',
  },
  {
    id: 'resp_there_2',
    intentId: 'general_are_you_there',
    text: 'Loud and clear! I am active and ready for your command.',
    language: 'en-IN',
    variation: 'there_2',
  },

  // General - Nice To Meet You
  {
    id: 'resp_meet_1',
    intentId: 'general_nice_to_meet',
    text: "It's very nice to meet you too! I'm glad to be your voice assistant today.",
    language: 'en-IN',
    variation: 'meet_1',
  },
  {
    id: 'resp_meet_2',
    intentId: 'general_nice_to_meet',
    text: 'The pleasure is all mine! Feel free to ask me anything from my supported commands.',
    language: 'en-IN',
    variation: 'meet_2',
  },

  // General - Thank You
  {
    id: 'resp_thanks_1',
    intentId: 'general_thank_you',
    text: "You're welcome! I'm always ready to help.",
    language: 'en-IN',
    variation: 'thanks_1',
  },
  {
    id: 'resp_thanks_2',
    intentId: 'general_thank_you',
    text: 'My pleasure! Let me know anytime you need anything else.',
    language: 'en-IN',
    variation: 'thanks_2',
  },
  {
    id: 'resp_thanks_ta_1',
    intentId: 'general_thank_you',
    text: 'மகிழ்ச்சி! எப்போது வேண்டுமானாலும் என்னிடம் கேட்கலாம்.',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // General - Good Night
  {
    id: 'resp_night_1',
    intentId: 'general_good_night',
    text: 'Good night! Rest well, and feel free to talk to me again tomorrow.',
    language: 'en-IN',
    variation: 'night_1',
  },
  {
    id: 'resp_night_2',
    intentId: 'general_good_night',
    text: 'Wishing you a peaceful night and sweet dreams! Goodbye for now.',
    language: 'en-IN',
    variation: 'night_2',
  },

  // General - Goodbye
  {
    id: 'resp_bye_1',
    intentId: 'general_goodbye',
    text: 'Goodbye! Have a wonderful rest of your day. Come back anytime you need me.',
    language: 'en-IN',
    variation: 'bye_1',
  },
  {
    id: 'resp_bye_2',
    intentId: 'general_goodbye',
    text: 'See you later! Thanks for chatting with {{assistantName}}.',
    language: 'en-IN',
    variation: 'bye_2',
  },
  {
    id: 'resp_bye_ta_1',
    intentId: 'general_goodbye',
    text: 'போய் வாருங்கள்! மீண்டும் சந்திப்போம்.',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // General - Affirmative / Negative follow-ups
  {
    id: 'resp_affirm_1',
    intentId: 'general_affirmative',
    text: 'Great! You can ask me things like: "What time is it?", "What is today\'s date?", "Tell me a joke", or "Motivate me".',
    language: 'en-IN',
    variation: 'affirm_1',
  },
  {
    id: 'resp_neg_1',
    intentId: 'general_negative',
    text: "No problem at all! I'll be right here whenever you need anything.",
    language: 'en-IN',
    variation: 'neg_1',
  },

  // Time & Date
  {
    id: 'resp_time_1',
    intentId: 'datetime_time',
    text: 'The current time is {{time}}.',
    language: 'en-IN',
    variation: 'time_1',
  },
  {
    id: 'resp_time_2',
    intentId: 'datetime_time',
    text: 'Right now, it is {{time}}.',
    language: 'en-IN',
    variation: 'time_2',
  },
  {
    id: 'resp_time_ta_1',
    intentId: 'datetime_time',
    text: 'இப்போது நேரம் {{time}}.',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  {
    id: 'resp_date_1',
    intentId: 'datetime_date',
    text: "Today's date is {{date}} ({{day}}).",
    language: 'en-IN',
    variation: 'date_1',
  },
  {
    id: 'resp_date_2',
    intentId: 'datetime_date',
    text: 'Today is {{day}}, {{date}}.',
    language: 'en-IN',
    variation: 'date_2',
  },
  {
    id: 'resp_date_ta_1',
    intentId: 'datetime_date',
    text: 'இன்றைய தேதி {{date}}, {{day}}.',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  {
    id: 'resp_day_1',
    intentId: 'datetime_day',
    text: 'Today is {{day}}, {{date}}.',
    language: 'en-IN',
    variation: 'day_1',
  },
  {
    id: 'resp_day_ta_1',
    intentId: 'datetime_day',
    text: 'இன்று {{day}}.',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  {
    id: 'resp_tomorrow_1',
    intentId: 'datetime_tomorrow',
    text: 'Tomorrow will be {{tomorrowDay}}, {{tomorrowDate}}.',
    language: 'en-IN',
    variation: 'tomorrow_1',
  },

  // Help
  {
    id: 'resp_help_1',
    intentId: 'help_commands',
    text: `Here is everything you can ask me:
• DEXUS 2K26 Guide: "About DEXUS 2K26", "List all 7 events", specific events ("Python Clash", "Human vs AI", "Treasure Hunt", "Prompt Wars", "Pixel Perfect", "Innovator Auction", "AI Director"), "How to register", "UPI payment details", "Eligibility", "General rules", "Documents required", "Organizing committee", "Contact details", and "Cash prize / what is not specified".
• Everyday Voice Commands: Greetings ("Hello"), Time & Date ("What time is it?", "Today's date"), and Small Talk ("Tell me a joke", "Motivate me", "Fun fact").`,
    language: 'en-IN',
    variation: 'help_1',
  },
  {
    id: 'resp_help_ta_1',
    intentId: 'help_commands',
    text: 'நீங்கள் என்னிடம் "DEXUS என்றால் என்ன?", "நிகழ்வுகள்", "பதிவு முறை", "விதிகள்", "ஆவணங்கள்", "தொடர்பு" மற்றும் நேரம், தேதி, நகைச்சுவை போன்றவற்றைக் கேட்கலாம்.',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // Small Talk - Jokes
  {
    id: 'resp_joke_1',
    intentId: 'smalltalk_joke',
    text: 'Why do programmers prefer dark mode? Because light attracts bugs! Want to hear another one?',
    language: 'en-IN',
    variation: 'joke_1',
  },
  {
    id: 'resp_joke_2',
    intentId: 'smalltalk_joke',
    text: 'Why did the developer go broke? Because they used up all their cache! Would you like another joke?',
    language: 'en-IN',
    variation: 'joke_2',
  },
  {
    id: 'resp_joke_3',
    intentId: 'smalltalk_joke',
    text: 'What do you call a bear with no teeth? A gummy bear! Say "another one" if you want more.',
    language: 'en-IN',
    variation: 'joke_3',
  },
  {
    id: 'resp_joke_4',
    intentId: 'smalltalk_joke',
    text: 'I told my computer I needed a break, and now it will not stop sending me KitKat ads. Want another one?',
    language: 'en-IN',
    variation: 'joke_4',
  },
  {
    id: 'resp_joke_ta_1',
    intentId: 'smalltalk_joke',
    text: 'கணினிக்கு ஏன் குளிர் அதிகமாக இருக்கும்? ஏனென்றால் அதில் எப்போதும் விண்டோஸ் திறந்திருக்கும்!',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // Small Talk - More Jokes
  {
    id: 'resp_joke_more_1',
    intentId: 'smalltalk_joke_more',
    text: 'Here is another one: Why do Java developers wear glasses? Because they cannot C sharp!',
    language: 'en-IN',
    variation: 'joke_more_1',
  },
  {
    id: 'resp_joke_more_2',
    intentId: 'smalltalk_joke_more',
    text: 'Sure! Parallel lines have so much in common—it is a shame they will never meet.',
    language: 'en-IN',
    variation: 'joke_more_2',
  },
  {
    id: 'resp_joke_more_3',
    intentId: 'smalltalk_joke_more',
    text: 'Why was the math book sad? Because it had too many problems!',
    language: 'en-IN',
    variation: 'joke_more_3',
  },

  // Small Talk - Motivation
  {
    id: 'resp_motivation_1',
    intentId: 'smalltalk_motivation',
    text: 'Every big achievement starts with one small, consistent step forward. Keep going—you are making real progress!',
    language: 'en-IN',
    variation: 'mot_1',
  },
  {
    id: 'resp_motivation_2',
    intentId: 'smalltalk_motivation',
    text: 'Focus on progress, not perfection. Even a tiny step today puts you ahead of yesterday.',
    language: 'en-IN',
    variation: 'mot_2',
  },
  {
    id: 'resp_motivation_3',
    intentId: 'smalltalk_motivation',
    text: 'Believe in your ability to figure things out one problem at a time. You have got this!',
    language: 'en-IN',
    variation: 'mot_3',
  },
  {
    id: 'resp_motivation_ta_1',
    intentId: 'smalltalk_motivation',
    text: 'சிறிய முயற்சிகள் கூட பெரிய வெற்றிகளுக்கு அடித்தளமாகும். தொடர்ந்து முன்னேறுங்கள்!',
    language: 'ta-IN',
    variation: 'tamil_1',
  },

  // Small Talk - Fun Fact
  {
    id: 'resp_fact_1',
    intentId: 'smalltalk_fun_fact',
    text: 'Fun fact: Honey never spoils. Archaeologists have found pots of honey in ancient tombs that are over 3,000 years old and still edible!',
    language: 'en-IN',
    variation: 'fact_1',
  },
  {
    id: 'resp_fact_2',
    intentId: 'smalltalk_fun_fact',
    text: 'Fun fact: Octopuses have three hearts—two pump blood to the gills, and one pumps it to the rest of the body.',
    language: 'en-IN',
    variation: 'fact_2',
  },
  {
    id: 'resp_fact_3',
    intentId: 'smalltalk_fun_fact',
    text: 'Fun fact: The human voice travels through air at roughly 343 meters per second at room temperature.',
    language: 'en-IN',
    variation: 'fact_3',
  },

  // Small Talk - Favorite Color
  {
    id: 'resp_color_1',
    intentId: 'smalltalk_favorite_color',
    text: 'I am quite fond of electric cyan and deep indigo—they make my voice wave glow nicely!',
    language: 'en-IN',
    variation: 'color_1',
  },

  // Small Talk - Age
  {
    id: 'resp_age_1',
    intentId: 'smalltalk_age',
    text: 'As software, I do not age in human years—I stay forever fresh whenever you open this page!',
    language: 'en-IN',
    variation: 'age_1',
  },

  // Small Talk - Compliment
  {
    id: 'resp_compliment_1',
    intentId: 'smalltalk_compliment',
    text: 'Thank you so much! That is very kind of you to say. How else can I assist you?',
    language: 'en-IN',
    variation: 'comp_1',
  },
  {
    id: 'resp_compliment_2',
    intentId: 'smalltalk_compliment',
    text: "Glad you think so! I'm always here when you want to chat.",
    language: 'en-IN',
    variation: 'comp_2',
  },
  ...DEXUS_GUIDE_RESPONSES,
];
