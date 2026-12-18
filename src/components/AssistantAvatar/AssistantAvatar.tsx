import { AudioLines, Cpu, Mic, AlertCircle, Sparkles } from 'lucide-react';
import type { AssistantStatus } from '../../types/assistant';

interface AssistantAvatarProps {
  status: AssistantStatus;
  assistantName: string;
}

const STATUS_META: Record<
  AssistantStatus,
  {
    label: string;
    ringClass: string;
    coreGradient: string;
    badgeClass: string;
  }
> = {
  idle: {
    label: 'Ready to listen',
    ringClass: 'border-indigo-400/25',
    coreGradient: 'from-cyan-500/90 via-indigo-500/90 to-violet-600/90',
    badgeClass: 'bg-slate-800/90 text-slate-300 border-slate-700/80',
  },
  listening: {
    label: 'Listening to your voice…',
    ringClass: 'border-cyan-400/70',
    coreGradient: 'from-emerald-400 via-cyan-500 to-sky-500',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40',
  },
  processing: {
    label: 'Matching intent…',
    ringClass: 'border-amber-400/60',
    coreGradient: 'from-amber-400 via-orange-500 to-indigo-500',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/40',
  },
  speaking: {
    label: 'Speaking response…',
    ringClass: 'border-violet-400/70',
    coreGradient: 'from-indigo-400 via-violet-500 to-fuchsia-500',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-400/40',
  },
  error: {
    label: 'Voice input issue',
    ringClass: 'border-rose-400/60',
    coreGradient: 'from-rose-500 via-orange-500 to-amber-500',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-400/40',
  },
};

export function AssistantAvatar({
  status,
  assistantName,
}: AssistantAvatarProps) {
  const meta = STATUS_META[status];

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative flex h-36 w-36 items-center justify-center"
        aria-label={`${assistantName} status: ${meta.label}`}
      >
        {/* Expanding pulse rings ONLY when genuinely listening or speaking */}
        {status === 'listening' && (
          <>
            <span className="absolute inset-0 rounded-full border-2 border-cyan-400/60 animate-pulse-ring" />
            <span className="absolute inset-0 rounded-full border border-emerald-400/50 animate-pulse-ring-delayed" />
          </>
        )}

        {status === 'speaking' && (
          <>
            <span className="absolute inset-1 rounded-full border-2 border-violet-400/55 animate-pulse-ring" />
            <span className="absolute inset-2 rounded-full border border-fuchsia-400/40 animate-pulse-ring-delayed" />
          </>
        )}

        {status === 'processing' && (
          <span className="absolute inset-1 rounded-full border-2 border-dashed border-amber-400/70 animate-spin-slow" />
        )}

        {/* Outer halo */}
        <div
          className={`absolute inset-3 rounded-full border transition-colors duration-300 ${meta.ringClass}`}
        />

        {/* Core orb */}
        <div
          className={`relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br ${meta.coreGradient} shadow-[0_0_40px_rgba(56,189,248,0.28)] transition-all duration-300 ${
            status === 'idle' ? 'animate-orb-breathe' : 'scale-105'
          }`}
        >
          <div className="absolute inset-1 rounded-full bg-slate-950/20 backdrop-blur-xs" />
          <div className="relative text-white">
            {status === 'listening' && <Mic className="h-9 w-9" />}
            {status === 'speaking' && <AudioLines className="h-9 w-9" />}
            {status === 'processing' && <Cpu className="h-9 w-9" />}
            {status === 'error' && <AlertCircle className="h-9 w-9" />}
            {status === 'idle' && <Sparkles className="h-8 w-8" />}
          </div>
        </div>
      </div>

      {/* Live status pill */}
      <div
        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${meta.badgeClass}`}
        role="status"
        aria-live="polite"
      >
        <span
          className={`h-2 w-2 rounded-full ${
            status === 'listening'
              ? 'bg-cyan-400 animate-ping'
              : status === 'speaking'
                ? 'bg-violet-400 animate-pulse'
                : status === 'processing'
                  ? 'bg-amber-400 animate-pulse'
                  : status === 'error'
                    ? 'bg-rose-400'
                    : 'bg-emerald-400'
          }`}
        />
        <span>{meta.label}</span>
      </div>
    </div>
  );
}
