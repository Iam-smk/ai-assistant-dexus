# Dexus Voice — Rule-Based Voice AI Assistant

A modern, public, deterministic voice-based conversational assistant built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Browser Web Speech API**, and **Firebase Firestore**.

> **Zero LLMs / Zero Generative AI APIs**: All understanding and responses are powered by a deterministic, rule-based intent matching and conversation state engine. No login or user account is required.

## Features

- **Voice Input & Output**: Browser `SpeechRecognition` and `SpeechSynthesis` with live transcript preview, dynamic system voice detection, speech speed/pitch/volume sliders, auto-speak, mute, stop, and repeat controls.
- **Deterministic Intent Engine**: Text normalization, contraction expansion, synonym mapping, phrase matching, regex rules, weighted keyword scoring, confidence thresholds, and multi-turn conversation context tracking.
- **Supported Categories**: Greetings (including time-of-day), Introduction & Capabilities, General Conversation, Live Time & Date (via JS `Date`), Help & Commands, Small Talk (jokes with follow-up context, motivation, fun facts), and polite Unknown/Out-of-scope fallbacks.
- **Language Support**: `en-IN` (default), `en-US`, `en-GB`, and `ta-IN` (Tamil) intents, responses, and voice configuration.
- **Firebase Firestore Knowledge Base**: Reads `assistant_config`, `intents`, and `responses` with session caching, optional Firebase App Check, public read-only security rules, and seamless local fallback.

## Project Structure

```text
src/
  components/
    AssistantAvatar/      # State-driven animated orb & status badge
    AssistantControls/    # Text input, repeat, stop, mute, clear controls
    ChatWindow/           # Scrollable history, quick prompts, live transcript
    ErrorBoundary/        # Runtime crash protection
    MessageBubble/        # User/assistant message bubbles with match info
    MicrophoneButton/     # Real recording toggle with permission checks
    SettingsPanel/        # Language, dynamic voices, rate/pitch/volume, Firestore status
    VoiceVisualizer/      # State-driven equalizer bars
  data/                   # Built-in default config, intents, and responses
  engine/                 # Pure rule-based NLU & conversation state manager
  hooks/                  # useSpeechRecognition, useSpeechSynthesis, useAssistant
  pages/                  # Home workspace
  services/               # Web Speech API wrappers, Firebase & Firestore service
  types/                  # Strict TypeScript interfaces
  utils/                  # Date/time formatting & localStorage persistence
```

## Quick Start

```bash
npm install
npm run dev
```

## Testing & Build

```bash
npm test        # Run Vitest unit tests for the rule-based engine
npm run lint    # Run oxlint
npm run build   # TypeScript strict check + Vite production build
```

## Documentation

- [Firebase Firestore Setup & Rules](docs/FIREBASE_SETUP.md)
- [GitHub & Vercel Deployment](docs/DEPLOYMENT.md)
