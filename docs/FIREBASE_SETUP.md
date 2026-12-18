# Firebase Firestore Setup Guide

Dexus Voice uses **Firebase Firestore** as a public, read-only knowledge configuration database.
No user accounts, login, or conversation storage are required.

## 1. Create a Firebase Project

1. Open the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Add a **Web App** (`</>` icon) to obtain your public Firebase configuration keys.
3. Copy `.env.example` to `.env.local` (never commit `.env.local`) and fill in:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`

## 2. Enable Firestore & Deploy Security Rules

1. In Firebase Console, go to **Build → Firestore Database → Create database** (Production mode).
2. Deploy or paste the rules from `firestore.rules` into the **Rules** tab:
   - `assistant_config`, `intents`, and `responses` allow **public reads** (`allow read: if true`).
   - **All client writes are denied** (`allow write: if false`) so visitors cannot tamper with your knowledge base.

## 3. Collection Structure

### Collection: `assistant_config`
Document ID: `default`
- `id`: `"default"`
- `assistantName`: `"Dexus"`
- `welcomeMessage`: string
- `welcomeMessagesByLanguage`: map (`en-IN`, `en-US`, `en-GB`, `ta-IN`)
- `defaultLanguage`: `"en-IN"`
- `voiceSettings`: `{ rate, pitch, volume, autoSpeak, muted }`
- `personality`: `{ tone, tagline }`
- `features`: `{ voiceInputEnabled, voiceOutputEnabled, tamilSupportEnabled, smallTalkEnabled, timeDateEnabled }`

### Collection: `intents`
One document per intent ID (e.g. `greeting_basic`, `datetime_time`):
- `id`: string
- `name`: string
- `category`: `"greeting" | "introduction" | "general" | "time_date" | "help" | "small_talk"`
- `keywords`: string[]
- `alternativePhrases`: string[]
- `patterns`: string[]
- `priority`: number
- `enabled`: boolean
- `followUpIntents`: string[] (optional)
- `requiresContextIntents`: string[] (optional)

### Collection: `responses`
One document per response ID (e.g. `resp_greet_1`, `resp_time_ta_1`):
- `id`: string
- `intentId`: string
- `text`: string (supports `{{time}}`, `{{date}}`, `{{day}}`, `{{assistantName}}`)
- `language`: `"en-IN" | "ta-IN" | ...`
- `variation`: string

## 4. Seed Initial Data

The full initial dataset is provided in [`scripts/firestoreSeed.json`](../scripts/firestoreSeed.json).
You can import it using the Firebase Admin SDK locally (outside the frontend bundle) or create the documents in Firebase Console under `assistant_config`, `intents`, and `responses`.

> **Offline / Fallback Behavior**: If Firebase environment variables are omitted or Firestore is unreachable, Dexus Voice automatically loads the built-in local rules in `src/data/` and caches them in session storage.

## 5. Optional: Enable Firebase App Check

1. In Firebase Console, go to **Build → App Check** and register your Web App with **reCAPTCHA v3**.
2. Add the reCAPTCHA v3 site key to `VITE_FIREBASE_APPCHECK_SITE_KEY` in `.env.local` and Vercel environment variables.
3. Dexus Voice automatically initializes App Check in `src/services/firebase.ts` when `VITE_FIREBASE_APPCHECK_SITE_KEY` is present.
