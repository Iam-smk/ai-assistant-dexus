import { Bot, Keyboard, Mic, Sparkles, User } from 'lucide-react';
import type { ChatMessage } from '../../types/conversation';
import { formatMessageTimestamp } from '../../utils/dateTime';

interface MessageBubbleProps {
  message: ChatMessage;
  assistantName: string;
}

export function MessageBubble({ message, assistantName }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
          isUser
            ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300'
            : 'border-indigo-400/40 bg-indigo-500/20 text-indigo-300'
        }`}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      <div
        className={`flex max-w-[82%] flex-col gap-1 ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div className="flex items-center gap-2 px-1 text-[11px] text-slate-400">
          <span className="font-medium text-slate-300">
            {isUser ? 'You' : assistantName}
          </span>
          <span>·</span>
          <time dateTime={new Date(message.timestamp).toISOString()}>
            {formatMessageTimestamp(message.timestamp)}
          </time>
          {isUser && message.inputSource && (
            <span
              className="inline-flex items-center gap-1 text-slate-400"
              title={`Sent via ${message.inputSource}`}
            >
              {message.inputSource === 'voice' ? (
                <Mic className="h-3 w-3 text-cyan-400" />
              ) : message.inputSource === 'quick-action' ? (
                <Sparkles className="h-3 w-3 text-indigo-400" />
              ) : (
                <Keyboard className="h-3 w-3 text-slate-400" />
              )}
            </span>
          )}
        </div>

        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
            isUser
              ? 'rounded-tr-sm bg-gradient-to-br from-cyan-500 to-sky-600 text-slate-950 font-medium'
              : 'rounded-tl-sm border border-slate-700/70 bg-slate-800/80 text-slate-100 backdrop-blur-sm'
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        </div>

        {!isUser && message.intentName && message.intentId !== 'welcome' && (
          <div className="flex items-center gap-1.5 px-1 text-[10px] text-slate-400 font-mono">
            <span className="rounded bg-slate-800/90 px-1.5 py-0.5 border border-slate-700/70 text-slate-300">
              {message.intentName}
            </span>
            {typeof message.confidence === 'number' && message.confidence > 0 && (
              <span>{Math.round(message.confidence * 100)}% match</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
