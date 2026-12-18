import { useState, type FormEvent } from 'react';
import {
  RotateCcw,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { SupportedLanguage } from '../../types/assistant';

interface AssistantControlsProps {
  isSpeaking: boolean;
  isMuted: boolean;
  language: SupportedLanguage;
  onSendMessage: (text: string) => void;
  onRepeat: () => void;
  onStopSpeaking: () => void;
  onToggleMute: () => void;
  onClear: () => void;
}

export function AssistantControls({
  isSpeaking,
  isMuted,
  language,
  onSendMessage,
  onRepeat,
  onStopSpeaking,
  onToggleMute,
  onClear,
}: AssistantControlsProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft);
    setDraft('');
  };

  return (
    <div className="border-t border-slate-800/80 bg-slate-900/70 p-3.5 space-y-3">
      {/* Text Fallback / Alternative Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2"
        data-skip-auto-greet="true"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            language === 'ta-IN'
              ? 'உங்கள் செய்தியை இங்கே தட்டச்சு செய்யுங்கள்…'
              : 'Type a command or message (e.g. "What time is it?")…'
          }
          aria-label="Type a message"
          className="flex-1 rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none focus:ring-1 focus:ring-cyan-400/40"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Send message"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 text-sm font-semibold text-slate-950 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>

      {/* Action Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRepeat}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1.5 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
            title="Repeat last assistant response"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Repeat</span>
          </button>

          <button
            type="button"
            onClick={onStopSpeaking}
            disabled={!isSpeaking}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1.5 text-slate-200 hover:border-rose-400/50 hover:text-rose-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            title="Stop speaking"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Stop</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={isMuted}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 transition-colors cursor-pointer ${
              isMuted
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                : 'border-slate-700/80 bg-slate-800/70 text-slate-200 hover:border-cyan-400/50'
            }`}
            title={isMuted ? 'Unmute voice output' : 'Mute voice output'}
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
            <span>{isMuted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1.5 text-slate-300 hover:border-rose-400/50 hover:text-rose-300 transition-colors cursor-pointer"
          title="Clear current conversation"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear Chat</span>
        </button>
      </div>
    </div>
  );
}
