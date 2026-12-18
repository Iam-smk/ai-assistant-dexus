import { Database, RefreshCw, Volume2, X } from 'lucide-react';
import type {
  BrowserSpeechVoiceInfo,
  KnowledgeSource,
  SupportedLanguage,
  VoiceSettings,
} from '../../types/assistant';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  voiceSettings: VoiceSettings;
  onUpdateVoiceSettings: (patch: Partial<VoiceSettings>) => void;
  availableVoices: BrowserSpeechVoiceInfo[];
  synthesisSupported: boolean;
  tamilEnabled: boolean;
  knowledgeStatus: KnowledgeSource;
  knowledgeError: string | null;
  intentCount: number;
  onReloadKnowledge: () => void;
}

const LANGUAGE_OPTIONS: ReadonlyArray<{
  code: SupportedLanguage;
  label: string;
}> = [
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'ta-IN', label: 'தமிழ் — Tamil (India)' },
];

export function SettingsPanel({
  isOpen,
  onClose,
  voiceSettings,
  onUpdateVoiceSettings,
  availableVoices,
  synthesisSupported,
  tamilEnabled,
  knowledgeStatus,
  knowledgeError,
  intentCount,
  onReloadKnowledge,
}: SettingsPanelProps) {
  if (!isOpen) return null;

  const baseLang = voiceSettings.language.split('-')[0].toLowerCase();
  const matchingVoices = availableVoices.filter((v) =>
    v.lang.toLowerCase().startsWith(baseLang),
  );
  const otherVoices = availableVoices.filter(
    (v) => !v.lang.toLowerCase().startsWith(baseLang),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Voice and assistant settings"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Volume2 className="h-5 w-5 text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-100">
              Voice & Engine Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Language */}
          <div className="space-y-2">
            <label
              htmlFor="settings-language"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Language
            </label>
            <select
              id="settings-language"
              value={voiceSettings.language}
              onChange={(e) =>
                onUpdateVoiceSettings({
                  language: e.target.value as SupportedLanguage,
                  voiceURI: null,
                })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {LANGUAGE_OPTIONS.filter(
                (opt) => tamilEnabled || opt.code !== 'ta-IN',
              ).map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
            {voiceSettings.language === 'ta-IN' && matchingVoices.length === 0 && (
              <p className="text-xs text-amber-300/90">
                No Tamil system voice was detected in this browser. Text
                recognition & Tamil rule matching still work; voice output will
                fall back to the default system voice if available.
              </p>
            )}
          </div>

          {/* System Voice */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="settings-voice"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                System Voice
              </label>
              <span className="text-[11px] text-slate-400">
                {availableVoices.length} detected
              </span>
            </div>

            {!synthesisSupported ? (
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                Speech synthesis is not supported in this browser.
              </p>
            ) : (
              <select
                id="settings-voice"
                value={voiceSettings.voiceURI ?? ''}
                onChange={(e) =>
                  onUpdateVoiceSettings({
                    voiceURI: e.target.value || null,
                  })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                <option value="">Auto-select best voice for language</option>
                {matchingVoices.length > 0 && (
                  <optgroup label={`Matching (${baseLang.toUpperCase()})`}>
                    {matchingVoices.map((voice) => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))}
                  </optgroup>
                )}
                {otherVoices.length > 0 && (
                  <optgroup label="Other system voices">
                    {otherVoices.map((voice) => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            )}
          </div>

          {/* Rate, Pitch, Volume */}
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="settings-rate" className="text-slate-300 font-medium">
                  Speech Speed
                </label>
                <span className="font-mono text-cyan-300">
                  {voiceSettings.rate.toFixed(1)}x
                </span>
              </div>
              <input
                id="settings-rate"
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={voiceSettings.rate}
                onChange={(e) =>
                  onUpdateVoiceSettings({ rate: parseFloat(e.target.value) })
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="settings-pitch" className="text-slate-300 font-medium">
                  Speech Pitch
                </label>
                <span className="font-mono text-cyan-300">
                  {voiceSettings.pitch.toFixed(1)}
                </span>
              </div>
              <input
                id="settings-pitch"
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={voiceSettings.pitch}
                onChange={(e) =>
                  onUpdateVoiceSettings({ pitch: parseFloat(e.target.value) })
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="settings-volume" className="text-slate-300 font-medium">
                  Volume
                </label>
                <span className="font-mono text-cyan-300">
                  {Math.round(voiceSettings.volume * 100)}%
                </span>
              </div>
              <input
                id="settings-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={voiceSettings.volume}
                onChange={(e) =>
                  onUpdateVoiceSettings({ volume: parseFloat(e.target.value) })
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3">
            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Auto-speak responses
                </p>
                <p className="text-xs text-slate-400">
                  Automatically read assistant replies aloud
                </p>
              </div>
              <input
                type="checkbox"
                checked={voiceSettings.autoSpeak}
                onChange={(e) =>
                  onUpdateVoiceSettings({ autoSpeak: e.target.checked })
                }
                className="h-4 w-4 accent-cyan-400 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Mute all voice output
                </p>
                <p className="text-xs text-slate-400">
                  Silence speech synthesis immediately
                </p>
              </div>
              <input
                type="checkbox"
                checked={voiceSettings.muted}
                onChange={(e) =>
                  onUpdateVoiceSettings({ muted: e.target.checked })
                }
                className="h-4 w-4 accent-cyan-400 cursor-pointer"
              />
            </label>
          </div>

          {/* Firestore Knowledge Source Status */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-indigo-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Knowledge Source
                </span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  knowledgeStatus === 'firestore'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : knowledgeStatus === 'loading'
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}
              >
                {knowledgeStatus === 'firestore'
                  ? 'Firebase Firestore'
                  : knowledgeStatus === 'loading'
                    ? 'Syncing…'
                    : 'Local Fallback Rules'}
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Active rule intents loaded:{' '}
              <span className="font-mono text-slate-200">{intentCount}</span>
            </p>

            {knowledgeError && (
              <p className="text-xs text-slate-400 leading-relaxed">
                {knowledgeError}
              </p>
            )}

            <button
              type="button"
              onClick={onReloadKnowledge}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Rules from Firestore
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
