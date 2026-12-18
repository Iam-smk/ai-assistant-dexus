import type { ResponseEntry } from '../types/conversation';

export const DEXUS_GUIDE_RESPONSES: ResponseEntry[] = [
  // Overview & Accreditations
  {
    id: 'resp_dexus_overview_1',
    intentId: 'dexus_overview',
    language: 'en-IN',
    variation: 'overview_1',
    text: `DEXUS 2K26 is a State Level Intercollegiate Meet organized by the Department of Data Science at Ayya Nadar Janaki Ammal College (ANJAC), Sivakasi - 626124, Tamil Nadu.
Taglines: "DREAM BEYOND LIMITS, INNOVATE BEYOND IMAGINATION." and "THINK BOLD. BUILD BEYOND." (Data + Intelligence + Innovation).
Host Accreditations: Autonomous (affiliated to Madurai Kamaraj University), NAAC Re-accredited (4th cycle) 'A+' Grade with CGPA 3.48 out of 4, UGC College of Excellence & Mentor Institution, DBT STAR College Status, Ranked 72nd at National Level in NIRF 2025, DST-FIST (2024) Supported, and ISO 9001:2015 Certified.
Would you like to hear all 7 events, the event date & fee, or how to register?`,
  },
  {
    id: 'resp_dexus_overview_ta_1',
    intentId: 'dexus_overview',
    language: 'ta-IN',
    variation: 'overview_ta_1',
    text: 'DEXUS 2K26 என்பது சிவகாசி அய்ய நாடார் ஜானகி அம்மாள் கல்லூரியின் (ANJAC) Data Science துறை நடத்தும் மாநில அளவிலான கல்லூரிகளுக்கு இடையேயான தொழில்நுட்ப விழா (State Level Intercollegiate Meet). இது NAAC A+ மற்றும் NIRF 2025-ல் 72-வது இடம் பெற்ற தன்னாட்சி கல்லூரியில் டிசம்பர் 23, 2026 அன்று நடைபெறுகிறது.',
  },

  // Schedule, Venue, Fee & Hospitality
  {
    id: 'resp_dexus_schedule_fee_1',
    intentId: 'dexus_schedule_fee',
    language: 'en-IN',
    variation: 'schedule_fee_1',
    text: `Here are the DEXUS 2K26 key dates, venue, and fee details:
• Date: Wednesday, 23 December 2026 (23.12.2026)
• Venue: Ayya Nadar Janaki Ammal College (ANJAC), Sivakasi - 626124, Tamil Nadu (Dept. of Data Science)
• Team Name Reveal: Locked upon registration and automatically revealed on 23 December 2026 at 9:00 AM
• On-Spot Registration Cutoff: Closes strictly at 9:30 AM (be sure to report before 9:30 AM)
• AI Director Pre-Submission Deadline: 20 December 2026 (20.12.2026)
• Registration Fee: Rs. 200/- per participant (including 18% GST)
• Hospitality & Certificates: Lunch will be provided on 23 December 2026, and E-Certificates will be provided for winners, runners, and all participants.`,
  },
  {
    id: 'resp_dexus_schedule_fee_ta_1',
    intentId: 'dexus_schedule_fee',
    language: 'ta-IN',
    variation: 'schedule_fee_ta_1',
    text: 'DEXUS 2K26 நடைபெறும் நாள்: 23 டிசம்பர் 2026 (புதன்கிழமை), இடம்: ANJAC கல்லூரி, சிவகாசி. On-spot பதிவு காலை 9:30 மணிக்கு முடிவடையும்; Team Name காலை 9:00 மணிக்கு வெளியிடப்படும். பதிவு கட்டணம்: ஒருவருக்கு ரூ. 200/- (18% GST உட்பட). மதிய உணவு மற்றும் அனைவருக்கும் E-Certificate வழங்கப்படும்.',
  },

  // Eligibility & Combined Streams
  {
    id: 'resp_dexus_eligibility_1',
    intentId: 'dexus_eligibility',
    language: 'en-IN',
    variation: 'eligibility_1',
    text: `DEXUS 2K26 Eligibility & Participation Rules:
• Team Limit: Only one team per Department per college.
• Event Clash Rule: One student can participate in only one event to avoid time clashes.
• 4 Eligible Combined UG & PG Streams (UG and PG students in the same discipline share a single combined team per college):
  1. Computer Science: B.Sc CS & M.Sc CS
  2. Information Technology: B.Sc IT & M.Sc IT
  3. Data Science: B.Sc DS & M.Sc DS
  4. Computer Applications: BCA & MCA
If your college is not listed during online registration, you can select the Custom College option and enter its full name manually.`,
  },
  {
    id: 'resp_dexus_eligibility_ta_1',
    intentId: 'dexus_eligibility',
    language: 'ta-IN',
    variation: 'eligibility_ta_1',
    text: 'ஒரு கல்லூரியின் ஒரு துறைக்கு ஒரு அணி மட்டுமே அனுமதிக்கப்படும், மேலும் ஒரு மாணவர் ஒரு நிகழ்வில் மட்டுமே பங்கேற்க முடியும். தகுதியான துறைகள் (UG & PG இணைந்து): B.Sc/M.Sc CS, B.Sc/M.Sc IT, B.Sc/M.Sc DS, மற்றும் BCA & MCA.',
  },

  // Registration Steps
  {
    id: 'resp_dexus_registration_1',
    intentId: 'dexus_registration',
    language: 'en-IN',
    variation: 'registration_1',
    text: `Step-by-Step Website Registration Guide for DEXUS 2K26:
1. Create or Sign In to a Shared Team Account: Use one team email and password (minimum 6 characters). That email permanently binds to your College and Department upon your first registration and lets anyone in the team access Team Dashboard ("My Pass") or use "Edit Participant Names".
2. Select College & Department: Choose your college (or enter custom college name) and select your eligible UG/PG combined stream.
3. Select Events & Add Participants: Pick events from the 7 competitions (you can register multiple events at once or add more later from Team Dashboard) and enter each student's Full Name, Phone Number, and individual UG/PG programme.
4. Review Fee & Pay via UPI: Fee is Rs. 200/- per participant (incl. 18% GST). Scan the official UPI QR or pay to the official UPI ID.
5. Submit UTR & Get Registration ID: Enter your 6–40 character UPI Reference / UTR / Bank Transaction ID, accept General Rules, and submit to receive your Registration ID (format DX26-XXXXXX). All new submissions enter "Pending" status until an organizer verifies payment and marks it "Verified".`,
  },
  {
    id: 'resp_dexus_registration_ta_1',
    intentId: 'dexus_registration',
    language: 'ta-IN',
    variation: 'registration_ta_1',
    text: 'பதிவு முறை: 1) Shared Team Account (Email & Password min 6 எழுத்துகள்) உருவாக்குங்கள். 2) கல்லூரி மற்றும் தகுதியான துறையைத் தேர்ந்தெடுக்கவும். 3) நிகழ்வுகள் மற்றும் மாணவர் விவரங்களை உள்ளிடவும். 4) ஒருவருக்கு ரூ. 200/- UPI மூலம் செலுத்தி, 6–40 எழுத்து UTR எண்ணை உள்ளிட்டு DX26-XXXXXX Registration ID பெறுங்கள்.',
  },

  // Payment Policy
  {
    id: 'resp_dexus_payment_1',
    intentId: 'dexus_payment',
    language: 'en-IN',
    variation: 'payment_1',
    text: `DEXUS 2K26 Official Payment Details:
• Fee Rate: Rs. 200/- per participant (including 18% GST)
• Official UPI ID: sathiyapalaniselvam1010-1@okaxis
• Account Holder Name: DEXUS 2K26 — Dept. of Data Science, ANJAC (Branch: Sivakasi)
• Reference Requirement: Enter the 6 to 40 character UPI Reference / UTR / Bank Transaction ID on the form (only exact Rs. 200 x participant count is accepted).
• Verification Workflow: Submissions start in Pending status and are reviewed by an authorized admin before turning Verified.
• Bank Account / IFSC Note: Bank Name, Account Number, and IFSC Code are not listed on the public portal (configured by organizers in Admin Settings).`,
  },

  // General Rules (10 points)
  {
    id: 'resp_dexus_rules_1',
    intentId: 'dexus_rules',
    language: 'en-IN',
    variation: 'rules_1',
    text: `DEXUS 2K26 Official General Rules (10 Rules):
1. Only one team per Department per college.
2. One student can participate in only one event to avoid time clash.
3. UG & PG combination allowed (UG & PG CS, UG & PG DS, IT, BCA & MCA).
4. Bring your Original College ID card and Bonafide Certificate signed by HOD.
5. Registration fee is Rs. 200/- (including 18% GST) per participant.
6. On-spot registration will be closed at 9:30 AM.
7. Be on time for your respective event.
8. Any misconduct leads to immediate disqualification.
9. Judges' decision will be final.
10. E-Certificate will be provided for winners, runners, and all participants.`,
  },
  {
    id: 'resp_dexus_rules_ta_1',
    intentId: 'dexus_rules',
    language: 'ta-IN',
    variation: 'rules_ta_1',
    text: 'DEXUS 2K26 முக்கிய விதிகள்: 1) ஒரு துறைக்கு ஒரு அணி; ஒரு மாணவர் ஒரு நிகழ்வு மட்டுமே. 2) UG & PG இணைந்து பங்கேற்கலாம். 3) கல்லூரி ID Card மற்றும் HOD Bonafide Certificate கட்டாயம். 4) கட்டணம் ரூ. 200/- (18% GST உட்பட). 5) On-spot பதிவு காலை 9:30 மணிக்கு முடியும். 6) நடுவர் தீர்ப்பே இறுதியானது.',
  },

  // Mandatory Reporting Documents Checklist
  {
    id: 'resp_dexus_documents_1',
    intentId: 'dexus_documents',
    language: 'en-IN',
    variation: 'documents_1',
    text: `Mandatory On-Day Reporting Checklist (23 December 2026):
1. Original College ID Card — mandatory for every participating student.
2. Bonafide Certificate — signed by your respective Head of Department (HOD).
3. Arrival Time — report on campus before 9:30 AM (on-spot registration closes at 9:30 AM; Team Name unlocks at 9:00 AM).
4. Confirmation Details — keep your Registration ID (DX26-XXXXXX) and UPI Transaction Reference handy.
5. Event Mobile Phones — bring at least 1 smartphone per team for Treasure Hunt QR scanning, and a personal mobile phone per team for Innovator Auction live bidding.`,
  },
  {
    id: 'resp_dexus_documents_ta_1',
    intentId: 'dexus_documents',
    language: 'ta-IN',
    variation: 'documents_ta_1',
    text: 'நிகழ்வு நாளில் கட்டாயம் கொண்டு வர வேண்டியவை: 1) அனைத்து மாணவர்களின் Original College ID Card, 2) HOD கையொப்பமிட்ட Bonafide Certificate, 3) DX26-XXXXXX பதிவு எண் & UPI Reference, 4) காலை 9:30 மணிக்குள் கல்லூரிக்கு வர வேண்டும்.',
  },

  // Organizing Committee & Student Representatives
  {
    id: 'resp_dexus_committee_1',
    intentId: 'dexus_committee',
    language: 'en-IN',
    variation: 'committee_1',
    text: `DEXUS 2K26 Organizing Committee — Dept. of Data Science, ANJAC:
• Patron: Thiru. V. AYYAN KODISWARAN, B.Tech. (Correspondent)
• President: Dr. C. ASHOK, M.P.Ed., M.Phil., D.Y.Ed., Ph.D. (Principal)
• Convener: Dr. V. JAYA KUMAR, M.Sc., M.Phil., M.B.A., Ph.D. (Head of the Department)
• Organizing Secretaries: Dr. S. VIMALAJENIFER, M.Sc., M.Phil., Ph.D. & Ms. C. ABIRAMI, M.Sc., NET.
• Organizing Members: Ms. P. SATHIYA, M.C.A., NET.; Mrs. S. MUTHU SELVI, M.C.A.; Mrs. R. KIRUTHIKA, M.Sc.; Dr. G. SANGEETHA, M.Sc., M.Phil., Ph.D.
• Student Representatives (8):
  - I B.Sc DS: V. Lokesh, G. Siva Dharshini
  - II B.Sc DS: S. Manoj Kumar, K. Sri Sahana
  - I M.Sc DS: S. Swetha, P. Anusiya
  - II M.Sc DS: B. Selvamuthu Kumar, B. Durga Devi`,
  },

  // Contact Information
  {
    id: 'resp_dexus_contact_1',
    intentId: 'dexus_contact',
    language: 'en-IN',
    variation: 'contact_1',
    text: `DEXUS 2K26 Official Contact & Help Desk:
• Department Email: datascience2025anjac@gmail.com
• Query Phone Numbers: 8838776711 / 7904907825
• Venue Address: Department of Data Science, Ayya Nadar Janaki Ammal College (ANJAC), Sivakasi - 626124, Tamil Nadu
• Note on Social Handles: The website displays @dexus2k26_anjac / Dept. of Data Science — ANJAC as placeholder handles only; please use the email or phone numbers above for official queries.`,
  },
  {
    id: 'resp_dexus_contact_ta_1',
    intentId: 'dexus_contact',
    language: 'ta-IN',
    variation: 'contact_ta_1',
    text: 'DEXUS 2K26 தொடர்பு விவரங்கள்: மின்னஞ்சல் datascience2025anjac@gmail.com | தொலைபேசி எண்கள்: 8838776711 / 7904907825 | இடம்: Data Science துறை, ANJAC கல்லூரி, சிவகாசி - 626124.',
  },

  // Not Specified Transparency Notice
  {
    id: 'resp_dexus_not_specified_1',
    intentId: 'dexus_not_specified',
    language: 'en-IN',
    variation: 'not_specified_1',
    text: `To stay strictly accurate, these 5 details are NOT specified in the official DEXUS 2K26 guide/website:
1. Cash Prize / Award Amounts (only E-Certificates for winners, runners, and participants are confirmed).
2. Detailed Hour-by-Hour Event Schedule (only date 23 Dec 2026, Team Name reveal at 9:00 AM, and 9:30 AM on-spot cutoff are stated).
3. Evaluation Criteria / Scoring Rubrics (General Rule 9 states: Judges' decision will be final).
4. Public Bank Account Number, Bank Name, and IFSC Code (UPI ID sathiyapalaniselvam1010-1@okaxis is provided; bank fields are configured in Admin Settings).
5. AI Director Pre-Submission Upload Link / Email (only the 20.12.2026 deadline is stated).
Please contact the organizing desk at 8838776711 / 7904907825 or datascience2025anjac@gmail.com for any of these details.`,
  },

  // All 7 Events Overview
  {
    id: 'resp_dexus_events_all_1',
    intentId: 'dexus_events_all',
    language: 'en-IN',
    variation: 'events_all_1',
    text: `DEXUS 2K26 features 7 Intercollegiate Events (4 Technical & 3 Non-Technical):
Technical Events (4):
1. E1: PYTHON CLASH (Software Contest) — Individual (1) · 1 Hour · LeetCode-style Python-only coding in provided editor.
2. E2: HUMAN VS AI (Think Beyond AI) — Individual (1) · 1 Hour (15 mins writing) · Real-world scenario + 2 AI points; beat AI with original points + Judges Q&A.
3. E4: PROMPT WARS (AI Prompting) — Team of 2 · 2 Rounds (15 mins each) · Round 1 Prompt Snippet, Round 2 Reverse Prompting.
4. E7: AI DIRECTOR (AI Video Generation) — Individual (1) · Max 90s · Pre-submission by 20.12.2026 across 4 official video topics.

Non-Technical Events (3):
5. E3: TREASURE HUNT (Digital Detectives) — Team of 3 · Campus QR clue hunt (1 mobile phone per team).
6. E5: PIXEL PERFECT (AI Image Generation) — Team of 2 · On-spot topic & style, any AI tool, 1 final image + prompt (no Photoshop/downloads).
7. E6: INNOVATOR AUCTION (Tech Auction) — Team of 2–3 · Live mobile bidding for tech stack + solution presentation.

Ask me about any specific event by name (like "Python Clash", "Prompt Wars", or "AI Director") for its complete rules!`,
  },
  {
    id: 'resp_dexus_events_all_ta_1',
    intentId: 'dexus_events_all',
    language: 'ta-IN',
    variation: 'events_all_ta_1',
    text: 'DEXUS 2K26-ல் 7 நிகழ்வுகள் உள்ளன: Technical (4) — Python Clash (தனிநபர்), Human vs AI (தனிநபர்), Prompt Wars (2 பேர்), AI Director (தனிநபர், கடைசி தேதி 20.12.2026). Non-Technical (3) — Treasure Hunt (3 பேர்), Pixel Perfect (2 பேர்), Innovator Auction (2-3 பேர்). எந்த நிகழ்வின் முழு விவரம் வேண்டும் என்று கேளுங்கள்!',
  },

  // E1: Python Clash
  {
    id: 'resp_event_python_clash_1',
    intentId: 'event_python_clash',
    language: 'en-IN',
    variation: 'python_clash_1',
    text: `E1: PYTHON CLASH (Software Contest) — Technical: Programming & Algorithms
• Team Size: Individual (1 participant)
• Duration: 1 Hour
• Challenge: LeetCode-style problem-solving challenges focusing on logical thinking and algorithmic coding.
• Strict Rules:
  - Programming Language: PYTHON ONLY.
  - Environment: Participants must use the provided online coding editor and compiler.
  - External coding environments are strictly prohibited.`,
  },

  // E2: Human vs AI
  {
    id: 'resp_event_human_vs_ai_1',
    intentId: 'event_human_vs_ai',
    language: 'en-IN',
    variation: 'human_vs_ai_1',
    text: `E2: HUMAN VS AI (THINK BEYOND AI) — Technical: Intelligence Face-Off
• Tagline: "AI Gives the Start. Humans Take It Further!"
• Team Size: Individual (1 participant)
• Duration: 1 Hour Overall (15 Minutes Writing)
• How It Works:
  1. You receive a real-world or hypothetical problem scenario (e.g., "What if there is no electricity for 30 days?").
  2. You are also given 2 AI-generated points as a starting base.
  3. During the 15-minute writing phase, extend the solution with practical, realistic, original ideas—do NOT repeat or rephrase the 2 AI points.
  4. Judges evaluate your reasoning through a Q&A round focusing on creativity and real-world practicality.`,
  },

  // E3: Treasure Hunt
  {
    id: 'resp_event_treasure_hunt_1',
    intentId: 'event_treasure_hunt',
    language: 'en-IN',
    variation: 'treasure_hunt_1',
    text: `E3: TREASURE HUNT (Digital Detectives) — Non-Technical: QR Clue Hunt & Mystery
• Team Size: Team Event (3 members)
• Format: Fast-paced team treasure hunt combining QR clue scanning with campus-wide mystery solving.
• Gameplay: Teams scan QR codes hidden across campus clues, decode each hint, race across stations, and crack the final mystery.
• Device Requirement: Bring a mobile phone for QR scanning (1 mobile phone per team is sufficient).`,
  },

  // E4: Prompt Wars
  {
    id: 'resp_event_prompt_wars_1',
    intentId: 'event_prompt_wars',
    language: 'en-IN',
    variation: 'prompt_wars_1',
    text: `E4: PROMPT WARS (AI Prompting) — Technical: Generative AI Engineering
• Team Size: Team Event (2 members)
• Total Structure: 2 Rounds · 15 Minutes Each
  - Round 1 — Prompt Snippet (15 mins): Craft a clear, effective AI prompt tailored to a given real-world scenario or use case.
  - Round 2 — Reverse Prompting (15 mins): Inspect a given AI-generated image and recreate a closely matching image through precision prompt engineering.`,
  },

  // E5: Pixel Perfect
  {
    id: 'resp_event_pixel_perfect_1',
    intentId: 'event_pixel_perfect',
    language: 'en-IN',
    variation: 'pixel_perfect_1',
    text: `E5: PIXEL PERFECT (AI Image Generation) — Non-Technical: AI Image Generation
• Team Size: Team Event (2 members)
• Challenge: A topic and artistic style are announced on the spot; teams generate creative artwork matching both.
• Allowed Tools: Any AI image-generation tool (ChatGPT, Gemini, Copilot, etc. — free or premium).
• Submission: Submit 1 final image along with the exact AI prompt used.
• Strict Prohibitions: Downloaded images, pre-existing images, and manual editing (such as Photoshop) are strictly prohibited. Judges' decision will be final.`,
  },

  // E6: Innovator Auction
  {
    id: 'resp_event_innovator_auction_1',
    intentId: 'event_innovator_auction',
    language: 'en-IN',
    variation: 'innovator_auction_1',
    text: `E6: INNOVATOR AUCTION (Tech Auction) — Non-Technical: Strategy & Tech Innovation
• Team Size: Team Event (2–3 members)
• Device Requirement: Personal mobile phone is required to access the official auction website and place live bids.
• 4-Step Event Flow:
  1. Problem Statement: Teams receive a challenge on the spot.
  2. Technology Auction: Technologies are displayed on the main screen; teams bid live via their mobile phones to acquire tools.
  3. Solution Planning: Design a practical, innovative solution using only your acquired technology stack.
  4. Presentation: Pitch and explain your final solution to the judges.`,
  },

  // E7: AI Director
  {
    id: 'resp_event_ai_director_1',
    intentId: 'event_ai_director',
    language: 'en-IN',
    variation: 'ai_director_1',
    text: `E7: AI DIRECTOR (AI Video Generation) — Technical: AI Video Creation
• Team Size: Individual ONLY (1 participant)
• Video Duration: Maximum 90 Seconds
• Pre-Submission Deadline: 20.12.2026 (prior to the main event date on 23.12.2026)
• 4 Official Video Topics (choose any 1):
  1. "Earth was Never Home."
  2. "The Last Human."
  3. "When AI Learned to Dream."
  4. "The Perfect World"
• Creation Rules: Generate an original AI video using AI tools; pre-existing videos or downloaded movie clips are strictly prohibited.
• Upload Note: The exact upload portal link or email destination is not specified on the website—please contact 8838776711 / 7904907825 or datascience2025anjac@gmail.com.`,
  },
];
