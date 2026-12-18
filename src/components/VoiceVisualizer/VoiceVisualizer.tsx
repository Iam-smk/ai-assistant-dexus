import type { AssistantStatus } from '../../types/assistant';

interface VoiceVisualizerProps {
  status: AssistantStatus;
}

const BAR_DELAYS = [
  '0ms',
  '120ms',
  '240ms',
  '80ms',
  '310ms',
  '160ms',
  '40ms',
  '270ms',
  '140ms',
  '210ms',
  '90ms',
  '190ms',
];

export function VoiceVisualizer({ status }: VoiceVisualizerProps) {
  const isActive = status === 'listening' || status === 'speaking';

  const barColor =
    status === 'listening'
      ? 'bg-gradient-to-t from-emerald-400 to-cyan-300'
      : status === 'speaking'
        ? 'bg-gradient-to-t from-indigo-400 to-fuchsia-400'
        : status === 'error'
          ? 'bg-rose-400/40'
          : 'bg-slate-600/45';

  return (
    <div
      className="flex h-10 w-full max-w-[220px] items-center justify-center gap-1.5 px-3"
      aria-hidden="true"
    >
      {BAR_DELAYS.map((delay, idx) => (
        <span
          key={idx}
          style={
            isActive
              ? {
                  animationDelay: delay,
                  animationDuration: status === 'listening' ? '0.68s' : '0.9s',
                }
              : undefined
          }
          className={`w-1.5 rounded-full transition-all duration-300 ${barColor} ${
            isActive ? 'h-8 animate-wave-bar' : 'h-2'
          }`}
        />
      ))}
    </div>
  );
}
