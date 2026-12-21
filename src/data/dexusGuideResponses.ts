import type { ResponseEntry } from '../types/conversation';

export const DEXUS_GUIDE_RESPONSES: ResponseEntry[] = [
  // Overview & Accreditations
  {
    id: 'resp_dexus_overview_1',
    intentId: 'dexus_overview',
    language: 'en-IN',
    variation: 'overview_1',
    text: `DEXUS 2K26 is a State Level Intercollegiate Meet hosted by the Department of Data Science at Ayya Nadar Janaki Ammal College (ANJAC) in Sivakasi, Tamil Nadu, inspired by the motto "Dream beyond limits, innovate beyond imagination" and "Think bold, build beyond." The host institution is an autonomous college affiliated to Madurai Kamaraj University, NAAC re-accredited with an A+ Grade (CGPA 3.48 out of 4), a UGC College of Excellence and Mentor Institution, DBT STAR College, DST-FIST supported, ISO 9001:2015 certified, and ranked 72nd nationally in NIRF 2025. To help you plan your visit, just ask me about the 7 events, the schedule and fee, or how to register your team.`,
  },
  {
    id: 'resp_dexus_overview_ta_1',
    intentId: 'dexus_overview',
    language: 'ta-IN',
    variation: 'overview_ta_1',
    text: 'DEXUS 2K26 என்பது சிவகாசி அய்ய நாடார் ஜானகி அம்மாள் கல்லூரியின் (ANJAC) Data Science துறை நடத்தும் மாநில அளவிலான கல்லூரிகளுக்கு இடையேயான தொழில்நுட்ப விழா. இது NAAC A+ மற்றும் NIRF 2025-ல் 72-வது இடம் பெற்ற தன்னாட்சி கல்லூரியில் 23 டிசம்பர் 2026 அன்று நடைபெறுகிறது. நிகழ்வுகள் அல்லது பதிவு முறையைக் கேளுங்கள், நான் வழிகாட்டுகிறேன்.',
  },

  // Schedule, Venue, Fee & Hospitality
  {
    id: 'resp_dexus_schedule_fee_1',
    intentId: 'dexus_schedule_fee',
    language: 'en-IN',
    variation: 'schedule_fee_1',
    text: `DEXUS 2K26 will take place on Wednesday, 23 December 2026 at Ayya Nadar Janaki Ammal College (ANJAC) in Sivakasi. On event morning, team names unlock automatically at 9:00 AM and on-spot registration closes strictly at 9:30 AM, so plan to arrive before 9:30 AM. If anyone in your team is joining AI Director, remember its video pre-submission deadline is earlier on 20.12.2026. The registration fee is Rs. 200 per participant including 18% GST. Lunch will be provided on campus on 23 December 2026, and E-Certificates are awarded to winners, runners, and all participants. Would you like me to walk you through the registration steps next?`,
  },
  {
    id: 'resp_dexus_schedule_fee_ta_1',
    intentId: 'dexus_schedule_fee',
    language: 'ta-IN',
    variation: 'schedule_fee_ta_1',
    text: 'DEXUS 2K26 விழா 23 டிசம்பர் 2026 அன்று சிவகாசி ANJAC கல்லூரியில் நடைபெறும். காலை 9:00 மணிக்கு உங்கள் Team Name வெளியிடப்படும், மற்றும் 9:30 மணிக்கு On-spot பதிவு முடிந்துவிடும் என்பதால் 9:30 மணிக்குள் வந்து சேருங்கள். கட்டணம் ஒருவருக்கு ரூ. 200 (18% GST உட்பட). மதிய உணவும் E-Certificate-உம் அனைவருக்கும் வழங்கப்படும்.',
  },

  // Eligibility & Combined Streams
  {
    id: 'resp_dexus_eligibility_1',
    intentId: 'dexus_eligibility',
    language: 'en-IN',
    variation: 'eligibility_1',
    text: `Every college can send only one team per department, and one student can participate in only one event so there are no time clashes during the meet. UG and PG students from the same discipline combine into one shared team under four eligible streams: Computer Science (B.Sc CS & M.Sc CS), Information Technology (B.Sc IT & M.Sc IT), Data Science (B.Sc DS & M.Sc DS), and Computer Applications (BCA & MCA). If your college name does not appear in the portal list, simply pick the Custom College option and type it in when registering.`,
  },
  {
    id: 'resp_dexus_eligibility_ta_1',
    intentId: 'dexus_eligibility',
    language: 'ta-IN',
    variation: 'eligibility_ta_1',
    text: 'ஒரு கல்லூரியின் ஒரு துறைக்கு ஒரு அணி மட்டுமே பங்கேற்கலாம், மேலும் நேர மோதலைத் தவிர்க்க ஒரு மாணவர் ஒரு நிகழ்வில் மட்டுமே கலந்துகொள்ள முடியும். தகுதியான துறைகள் (UG & PG இணைந்து): B.Sc/M.Sc CS, B.Sc/M.Sc IT, B.Sc/M.Sc DS, மற்றும் BCA & MCA.',
  },

  // Registration Steps
  {
    id: 'resp_dexus_registration_1',
    intentId: 'dexus_registration',
    language: 'en-IN',
    variation: 'registration_1',
    text: `To register for DEXUS 2K26, start by creating or signing into one Shared Team Account using a team email and a password of at least 6 characters—that email permanently links to your College and Department so anyone on your team can open Team Dashboard ("My Pass") or update participant names anytime using "Edit Participant Names". Next, pick your college (or enter a custom college name), choose your combined UG/PG stream, select events from the 7 competitions, and fill in each participant's full name, phone number, and UG or PG programme. After reviewing the Rs. 200 per participant fee, pay via the official UPI QR or ID, enter your 6 to 40 character UPI or UTR reference, accept the rules, and submit to get your DX26-XXXXXX Registration ID. Your pass starts in Pending status until the organizers verify your payment and mark it Verified.`,
  },
  {
    id: 'resp_dexus_registration_ta_1',
    intentId: 'dexus_registration',
    language: 'ta-IN',
    variation: 'registration_ta_1',
    text: 'பதிவு செய்ய, முதலில் உங்கள் அணிக்கு ஒரு Shared Team Account (Email மற்றும் குறைந்தபட்சம் 6 எழுத்து Password) உருவாக்குங்கள். பிறகு உங்கள் கல்லூரி, துறை, நிகழ்வுகள் மற்றும் மாணவர்களின் விவரங்களை உள்ளிடுங்கள். ஒருவருக்கு ரூ. 200 கட்டணத்தை UPI மூலம் செலுத்தி, 6–40 எழுத்து UTR எண்ணைச் சமர்ப்பித்தால் DX26-XXXXXX Registration ID கிடைக்கும்.',
  },

  // Payment Policy
  {
    id: 'resp_dexus_payment_1',
    intentId: 'dexus_payment',
    language: 'en-IN',
    variation: 'payment_1',
    text: `When paying your Rs. 200 per participant registration fee (which includes 18% GST), send the exact total for your participant count via UPI to sathiyapalaniselvam1010-1@okaxis under DEXUS 2K26 — Dept. of Data Science, ANJAC (Sivakasi), or scan the official QR code on the registration page. Keep your 6 to 40 character UPI Reference or UTR transaction ID ready to enter on the form—once submitted, the status stays Pending until an organizer verifies the transaction and marks it Verified. Note that the bank account number, bank name, and IFSC code are not displayed publicly on the portal.`,
  },

  // General Rules
  {
    id: 'resp_dexus_rules_1',
    intentId: 'dexus_rules',
    language: 'en-IN',
    variation: 'rules_1',
    text: `Here is what you need to keep in mind for a smooth day at DEXUS 2K26: your college can enter only one team per department (with UG and PG students allowed to combine across CS, DS, IT, and BCA & MCA), and each student can take part in just one event to avoid schedule clashes. Everyone must pay the Rs. 200 fee (including 18% GST) per participant and carry their Original College ID card along with a Bonafide Certificate signed by their HOD. Make sure to reach campus and complete reporting before on-spot registration closes at 9:30 AM, show up on time for your event, and maintain good conduct—judges' decisions are final, and E-Certificates will be awarded to winners, runners, and all participants.`,
  },
  {
    id: 'resp_dexus_rules_ta_1',
    intentId: 'dexus_rules',
    language: 'ta-IN',
    variation: 'rules_ta_1',
    text: 'விழாவிற்கு வரும்போது ஒவ்வொரு துறைக்கும் ஒரு அணி மற்றும் ஒரு மாணவருக்கு ஒரு நிகழ்வு மட்டுமே என்பதைக் கவனத்தில் கொள்ளுங்கள். அனைவரும் Original College ID Card மற்றும் HOD Bonafide Certificate கொண்டு வர வேண்டும். காலை 9:30 மணிக்குள் பதிவு செய்து நேரத்திற்கு நிகழ்வில் பங்கேற்கவும்; நடுவர்களின் தீர்ப்பே இறுதியானது.',
  },

  // Mandatory Reporting Documents Checklist
  {
    id: 'resp_dexus_documents_1',
    intentId: 'dexus_documents',
    language: 'en-IN',
    variation: 'documents_1',
    text: `Before leaving for ANJAC Sivakasi on 23 December 2026, make sure every student carries their Original College ID Card and a Bonafide Certificate signed by your Head of Department (HOD), and keep your DX26-XXXXXX Registration ID and UPI transaction reference saved on your phone. Aim to reach the venue before 9:30 AM since on-spot registration closes at 9:30 AM and team names unlock at 9:00 AM. Also, pack a smartphone if your team enters Treasure Hunt (one phone per team for QR clues) or Innovator Auction (a personal mobile phone for live bidding).`,
  },
  {
    id: 'resp_dexus_documents_ta_1',
    intentId: 'dexus_documents',
    language: 'ta-IN',
    variation: 'documents_ta_1',
    text: '23 டிசம்பர் அன்று வரும்போது அனைத்து மாணவர்களின் Original College ID Card, HOD கையொப்பமிட்ட Bonafide Certificate, மற்றும் உங்கள் DX26-XXXXXX பதிவு எண் / UPI Reference ஆகியவற்றைக் கண்டிப்பாகக் கொண்டு வாருங்கள். காலை 9:30 மணிக்கு முன் கல்லூரிக்கு வர வேண்டும்.',
  },

  // Organizing Committee & Student Representatives
  {
    id: 'resp_dexus_committee_1',
    intentId: 'dexus_committee',
    language: 'en-IN',
    variation: 'committee_1',
    text: `DEXUS 2K26 is hosted by the Department of Data Science at ANJAC under the leadership of Patron Thiru. V. AYYAN KODISWARAN (Correspondent), President Dr. C. ASHOK (Principal), and Convener Dr. V. JAYA KUMAR (Head of the Department), alongside Organizing Secretaries Dr. S. VIMALAJENIFER and Ms. C. ABIRAMI, and Organizing Members Ms. P. SATHIYA, Mrs. S. MUTHU SELVI, Mrs. R. KIRUTHIKA, and Dr. G. SANGEETHA. For student coordination, you can also reach the Student Representatives: V. Lokesh and G. Siva Dharshini (I B.Sc DS), S. Manoj Kumar and K. Sri Sahana (II B.Sc DS), S. Swetha and P. Anusiya (I M.Sc DS), and B. Selvamuthu Kumar and B. Durga Devi (II M.Sc DS).`,
  },

  // Contact Information
  {
    id: 'resp_dexus_contact_1',
    intentId: 'dexus_contact',
    language: 'en-IN',
    variation: 'contact_1',
    text: `If you need help with registration or event clarifications, you can call the organizing desk on 8838776711 or 7904907825, or email datascience2025anjac@gmail.com. The event takes place at the Department of Data Science, Ayya Nadar Janaki Ammal College (ANJAC), Sivakasi - 626124, Tamil Nadu. Keep in mind that the social handles shown on the site (@dexus2k26_anjac) are just placeholders, so always use the phone numbers or email for official inquiries.`,
  },
  {
    id: 'resp_dexus_contact_ta_1',
    intentId: 'dexus_contact',
    language: 'ta-IN',
    variation: 'contact_ta_1',
    text: 'ஏதேனும் சந்தேகங்களுக்கு 8838776711 அல்லது 7904907825 என்ற எண்களில் அழைக்கலாம், அல்லது datascience2025anjac@gmail.com என்ற மின்னஞ்சலில் தொடர்பு கொள்ளலாம்.',
  },

  // Not Specified Transparency Notice
  {
    id: 'resp_dexus_not_specified_1',
    intentId: 'dexus_not_specified',
    language: 'en-IN',
    variation: 'not_specified_1',
    text: `To be completely upfront with you, five specific details are NOT specified in the official DEXUS 2K26 website guide: cash prize amounts (only E-Certificates for winners, runners, and participants are confirmed), the detailed hour-by-hour timetable, the scoring rubrics (judges' decision is final), public bank account or IFSC numbers (since UPI ID sathiyapalaniselvam1010-1@okaxis is used), and the exact AI Director video upload link or email. For any of those updates, I recommend calling the help desk directly at 8838776711 or 7904907825, or emailing datascience2025anjac@gmail.com.`,
  },

  // All 7 Events Overview
  {
    id: 'resp_dexus_events_all_1',
    intentId: 'dexus_events_all',
    language: 'en-IN',
    variation: 'events_all_1',
    text: `DEXUS 2K26 brings together seven exciting competitions—four technical and three non-technical! On the technical side, solo participants can test their coding skills in PYTHON CLASH or outthink generative models in HUMAN VS AI, teams of two can battle through PROMPT WARS, and solo creators can submit a 90-second video early for AI DIRECTOR by 20.12.2026. If you prefer non-technical events, gather three teammates for the campus QR TREASURE HUNT, pair up for PIXEL PERFECT AI art, or team up with 2 to 3 members for live mobile bidding in INNOVATOR AUCTION. Tell me the name of whichever event catches your interest, and I'll guide you through its exact rules!`,
  },
  {
    id: 'resp_dexus_events_all_ta_1',
    intentId: 'dexus_events_all',
    language: 'ta-IN',
    variation: 'events_all_ta_1',
    text: 'DEXUS 2K26-ல் 7 நிகழ்வுகள் உள்ளன! Technical பிரிவில் Python Clash, Human vs AI, Prompt Wars மற்றும் AI Director ஆகியவையும், Non-Technical பிரிவில் Treasure Hunt, Pixel Perfect மற்றும் Innovator Auction ஆகியவையும் நடைபெறுகின்றன. எந்த நிகழ்வைப் பற்றி தெரிந்துகொள்ள வேண்டும் என்று பெயரைச் சொல்லுங்கள், நான் விரிவாக வழிகாட்டுகிறேன்.',
  },

  // E1: Python Clash
  {
    id: 'resp_event_python_clash_1',
    intentId: 'event_python_clash',
    language: 'en-IN',
    variation: 'python_clash_1',
    text: `PYTHON CLASH is our one-hour individual coding contest where you'll solve LeetCode-style algorithmic problems. You must write all your solutions in PYTHON ONLY using the provided online editor and compiler—external IDEs or outside coding tools aren't permitted, so brush up on logic and pure Python before stepping in!`,
  },

  // E2: Human vs AI
  {
    id: 'resp_event_human_vs_ai_1',
    intentId: 'event_human_vs_ai',
    language: 'en-IN',
    variation: 'human_vs_ai_1',
    text: `HUMAN VS AI (Think Beyond AI) is a solo, one-hour challenge built around the motto "AI Gives the Start, Humans Take It Further!" You'll receive a real-world scenario—like imagining 30 days without electricity—along with two starter ideas from AI, then spend a 15 Minutes Writing round developing original, practical ideas without repeating or rephrasing the AI's points, followed by Q&A with the judges.`,
  },

  // E3: Treasure Hunt
  {
    id: 'resp_event_treasure_hunt_1',
    intentId: 'event_treasure_hunt',
    language: 'en-IN',
    variation: 'treasure_hunt_1',
    text: `TREASURE HUNT (Digital Detectives) is a lively team competition for 3 members where you race across campus scanning QR clues, decoding riddles, and cracking the final mystery together. You only need to bring one smartphone per team for scanning the QR codes.`,
  },

  // E4: Prompt Wars
  {
    id: 'resp_event_prompt_wars_1',
    intentId: 'event_prompt_wars',
    language: 'en-IN',
    variation: 'prompt_wars_1',
    text: `PROMPT WARS is a two-member technical showdown split into two quick 15-minute rounds. In the first round, Prompt Snippet, your team writes an effective AI prompt for a given real-world scenario; in the second round, Reverse Prompting, you examine an AI-generated image and engineer a prompt that recreates it as closely as possible.`,
  },

  // E5: Pixel Perfect
  {
    id: 'resp_event_pixel_perfect_1',
    intentId: 'event_pixel_perfect',
    language: 'en-IN',
    variation: 'pixel_perfect_1',
    text: `PIXEL PERFECT is a creative non-technical contest for teams of 2 members. You'll be given an on-the-spot topic and image style, and you can use any AI image tool—like ChatGPT, Gemini, or Copilot—to craft one final artwork and submit it along with your prompt. Just make sure everything is freshly AI-generated, because downloaded images and manual Photoshop editing are strictly prohibited.`,
  },

  // E6: Innovator Auction
  {
    id: 'resp_event_innovator_auction_1',
    intentId: 'event_innovator_auction',
    language: 'en-IN',
    variation: 'innovator_auction_1',
    text: `INNOVATOR AUCTION is a strategic tech-innovation challenge for teams of 2–3 members, and you'll need to bring a personal mobile phone to join the live auction portal. First you get a problem statement on the spot, then you bid live via your phone on technologies shown on the main screen, design a solution using only the tech you won, and pitch it to the judges.`,
  },

  // E7: AI Director
  {
    id: 'resp_event_ai_director_1',
    intentId: 'event_ai_director',
    language: 'en-IN',
    variation: 'ai_director_1',
    text: `AI DIRECTOR is an individual AI filmmaking event where you create an original AI-generated video of up to 90 seconds—without using pre-existing footage or movie clips—choosing one of four official topics: "Earth was Never Home.", "The Last Human.", "When AI Learned to Dream.", or "The Perfect World". Remember that its pre-submission deadline is 20.12.2026 (before the main event day), and since the portal hasn't published the exact upload link yet, contact the coordinators at 8838776711 or 7904907825 before submitting.`,
  },
];
