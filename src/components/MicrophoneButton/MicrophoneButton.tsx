import { Mic, MicOff, Square } from 'lucide-react';

interface MicrophoneButtonProps {
  isListening: boolean;
  isSupported: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

export function MicrophoneButton({
  isListening,
  isSupported,
  disabled = false,
  onToggle,
}: MicrophoneButtonProps) {
  const isDisabled = !isSupported || disabled;

  return (
    <div className="flex flex-col items-center gap-2.5">
      <button
        type="button"
        data-skip-auto-greet="true"
        onClick={onToggle}
        disabled={isDisabled}
        aria-pressed={isListening}
        aria-label={
          !isSupported
            ? 'Microphone speech recognition unavailable in this browser'
            : isListening
              ? 'Stop listening'
              : 'Start voice input'
        }
        className={`group relative flex h-16 w-16 items-center justify-center rounded-full border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
          isDisabled
            ? 'cursor-not-allowed border-slate-700 bg-slate-800/70 text-slate-500'
            : isListening
              ? 'cursor-pointer border-rose-400/70 bg-rose-500 text-white shadow-[0_0_28px_rgba(244,63,94,0.45)] hover:bg-rose-400 scale-105'
              : 'cursor-pointer border-cyan-400/50 bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.35)] hover:brightness-110 active:scale-95'
        }`}
      >
        {!isSupported ? (
          <MicOff className="h-6 w-6" />
        ) : isListening ? (
          <Square className="h-6 w-6 fill-current" />
        ) : (
          <Mic className="h-7 w-7" />
        )}
      </button>

      {isListening ? (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-rose-300 border border-rose-500/30">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-ping" />
          Recording · Click to stop
        </div>
      ) : (
        <span className="text-xs text-slate-400">
          {isSupported
            ? 'Tap microphone to speak'
            : 'Voice input unavailable — use text chat'}
        </span>
      )}
    </div>
  );
}
