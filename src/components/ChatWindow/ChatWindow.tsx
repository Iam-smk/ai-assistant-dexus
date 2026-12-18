import { useEffect, useRef } from 'react';
import { Mic, Sparkles } from 'lucide-react';
import type { SupportedLanguage } from '../../types/assistant';
import type { ChatMessage, InputSource } from '../../types/conversation';
import { MessageBubble } from '../MessageBubble/MessageBubble';

interface ChatWindowProps {
  messages: ChatMessage[];
  assistantName: string;
  interimTranscript: string;
  isListening: boolean;
  language: SupportedLanguage;
  onQuickPrompt: (prompt: string, source: InputSource) => void;
}

const QUICK_PROMPTS_EN = [
  'Hello',
  'Who are you?',
  'What time is it?',
  "What is today's date?",
  'Tell me a joke',
  'Motivate me',
  'Help me',
];

const QUICK_PROMPTS_TA = [
  'வணக்கம்',
  'நீ யார்?',
  'நேரம் என்ன?',
  'இன்றைய தேதி என்ன?',
  'ஒரு ஜோக் சொல்லு',
  'உதவி',
];

export function ChatWindow({
  messages,
  assistantName,
  interimTranscript,
  isListening,
  language,
  onQuickPrompt,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimTranscript, isListening]);

  const prompts = language === 'ta-IN' ? QUICK_PROMPTS_TA : QUICK_PROMPTS_EN;

  return (
    <div className="flex flex-1 flex-col min-h-0">
      {/* Quick Command Suggestions Bar */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-800/80 px-4 py-2.5">
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          Try:
        </span>
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onQuickPrompt(prompt, 'quick-action')}
            className="shrink-0 rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-1 text-xs text-slate-200 hover:border-cyan-400/50 hover:bg-slate-800 hover:text-cyan-200 transition-colors cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Scrollable Message History */}
      <div
        className="flex-1 overflow-y-auto px-4 py-5 space-y-5"
        role="log"
        aria-live="polite"
        aria-label="Conversation history"
      >
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            assistantName={assistantName}
          />
        ))}

        {/* Live Recognized Speech Transcript */}
        {(isListening || interimTranscript) && (
          <div className="flex items-center gap-2.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2.5 text-xs text-cyan-200">
            <Mic className="h-4 w-4 shrink-0 text-cyan-400 animate-pulse" />
            <span className="font-medium text-cyan-300">Transcript:</span>
            <span className="italic text-slate-100">
              {interimTranscript || 'Listening… speak now'}
            </span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
