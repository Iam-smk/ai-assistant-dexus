import { useState } from 'react';
import {
  AlertCircle,
  AudioWaveform,
  Cpu,
  Database,
  Globe,
  HelpCircle,
  Settings,
  ShieldCheck,
  Volume2,
  X,
} from 'lucide-react';
import { AssistantAvatar } from '../components/AssistantAvatar/AssistantAvatar';
import { AssistantControls } from '../components/AssistantControls/AssistantControls';
import { ChatWindow } from '../components/ChatWindow/ChatWindow';
import { DexusIotAccessModal } from '../components/DexusIot/DexusIotAccessModal';
import { DexusIotControlCenter } from '../components/DexusIot/DexusIotControlCenter';
import { MicrophoneButton } from '../components/MicrophoneButton/MicrophoneButton';
import { SettingsPanel } from '../components/SettingsPanel/SettingsPanel';
import { VoiceVisualizer } from '../components/VoiceVisualizer/VoiceVisualizer';
import { useAssistant } from '../hooks/useAssistant';

export function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [iotModalOpen, setIotModalOpen] = useState(false);
  const [iotControlOpen, setIotControlOpen] = useState(false);

  const {
    config,
    intents,
    knowledgeStatus,
    knowledgeError,
    reloadKnowledge,
    status,
    messages,
    voiceSettings,
    updateVoiceSettings,
    isListening,
    interimTranscript,
    isSpeaking,
    speechSupport,
    availableVoices,
    activeError,
    hasGreetedByVoice,
    toggleListening,
    sendMessage,
    repeatLastResponse,
    stopAssistantSpeech,
    toggleMute,
    clearConversation,
    playWelcomeGreeting,
    dismissError,
  } = useAssistant();

  const lastAssistantMsg = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  if (iotControlOpen) {
    return (
      <DexusIotControlCenter onExit={() => setIotControlOpen(false)} />
    );
  }

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col overflow-x-hidden">
      {/* Ambient background gradients */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-cyan-500/12 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-indigo-500/12 blur-3xl" />
      </div>

      {/* Top Navigation / Branding Header */}
      <header className="relative z-10 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 shadow-lg shadow-cyan-500/20">
              <AudioWaveform className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  {config.assistantName} Voice
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  Rule-Based · No LLM
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {config.personality.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-xs text-slate-300"
              title="Knowledge Source"
            >
              <Database
                className={`h-3.5 w-3.5 ${
                  knowledgeStatus === 'firestore'
                    ? 'text-emerald-400'
                    : 'text-cyan-400'
                }`}
              />
              <span>
                {knowledgeStatus === 'firestore'
                  ? 'Firestore Synced'
                  : knowledgeStatus === 'loading'
                    ? 'Loading Rules…'
                    : 'Local Rules Active'}
              </span>
            </div>

            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-xs text-slate-300">
              <Globe className="h-3.5 w-3.5 text-indigo-400" />
              <span>{voiceSettings.language}</span>
            </div>

            <button
              type="button"
              onClick={() => sendMessage('Help me', 'quick-action')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-xs text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
              title="Show supported commands"
            >
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Commands</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopAssistantSpeech();
                setIotModalOpen(true);
              }}
              aria-label="Open DEXUS IoT connection dialog"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-200 hover:bg-cyan-500/25 transition-colors cursor-pointer"
            >
              <Cpu className="h-4 w-4 text-cyan-300" />
              <span>CONNECT</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open voice settings"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-100 hover:border-cyan-400/50 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Settings className="h-4 w-4 text-cyan-400" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 sm:p-6">
        {/* Browser Compatibility / Error Banner */}
        {(!speechSupport.recognitionSupported || activeError) && (
          <div className="space-y-2">
            {!speechSupport.recognitionSupported && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  Speech recognition is not supported in this browser (try
                  desktop Chrome or Edge for voice input). Full text-based
                  conversation is enabled below.
                </span>
              </div>
            )}

            {activeError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{activeError}</span>
                </div>
                <button
                  type="button"
                  onClick={dismissError}
                  aria-label="Dismiss alert"
                  className="text-rose-300 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Two-column Responsive Workspace */}
        <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12 min-h-[580px]">
          {/* Left Stage: Voice Avatar, Visualizer, Mic, Current Utterance */}
          <section
            aria-label="Voice assistant stage"
            className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-slate-800/90 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl"
          >
            {/* Welcome prompt banner before voice interaction */}
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-950/65 px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                  Public Assistant Ready
                </p>
                <p className="truncate text-xs text-slate-300">
                  No login required · Instant voice & text chat
                </p>
              </div>
              <button
                type="button"
                data-skip-auto-greet="true"
                onClick={playWelcomeGreeting}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 transition-colors cursor-pointer"
                title="Speak welcome greeting"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{hasGreetedByVoice ? 'Replay Greeting' : 'Speak Welcome'}</span>
              </button>
            </div>

            {/* Center Avatar & Visualizer */}
            <div className="my-6 flex flex-col items-center gap-4">
              <AssistantAvatar
                status={status}
                assistantName={config.assistantName}
              />
              <VoiceVisualizer status={status} />
            </div>

            {/* Live Transcript / Latest Response Card */}
            <div className="mb-6 rounded-2xl border border-slate-800/90 bg-slate-950/70 p-4 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <span>
                  {isListening
                    ? 'Live Speech Transcript'
                    : 'Latest Assistant Response'}
                </span>
                {isSpeaking && (
                  <span className="text-violet-300">Audio Playing</span>
                )}
              </div>
              <p className="text-sm text-slate-100 leading-relaxed min-h-[3rem]">
                {isListening
                  ? interimTranscript || 'Listening… speak your command clearly.'
                  : lastAssistantMsg?.text ?? config.welcomeMessage}
              </p>
            </div>

            {/* Primary Microphone Action */}
            <div className="flex justify-center">
              <MicrophoneButton
                isListening={isListening}
                isSupported={
                  speechSupport.recognitionSupported &&
                  config.features.voiceInputEnabled
                }
                disabled={status === 'processing'}
                onToggle={() => {
                  void toggleListening();
                }}
              />
            </div>
          </section>

          {/* Right Stage: Conversation History & Controls */}
          <section
            aria-label="Conversation panel"
            className="lg:col-span-7 flex flex-col rounded-3xl border border-slate-800/90 bg-slate-900/60 backdrop-blur-xl shadow-xl overflow-hidden max-h-[720px] lg:max-h-[calc(100vh-145px)]"
          >
            <ChatWindow
              messages={messages}
              assistantName={config.assistantName}
              interimTranscript={interimTranscript}
              isListening={isListening}
              language={voiceSettings.language}
              onQuickPrompt={sendMessage}
            />

            <AssistantControls
              isSpeaking={isSpeaking}
              isMuted={voiceSettings.muted}
              language={voiceSettings.language}
              onSendMessage={(text) => sendMessage(text, 'text')}
              onRepeat={repeatLastResponse}
              onStopSpeaking={stopAssistantSpeech}
              onToggleMute={toggleMute}
              onClear={clearConversation}
            />
          </section>
        </div>
      </main>

      {/* Voice & Firestore Settings Drawer */}
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        voiceSettings={voiceSettings}
        onUpdateVoiceSettings={updateVoiceSettings}
        availableVoices={availableVoices}
        synthesisSupported={speechSupport.synthesisSupported}
        tamilEnabled={config.features.tamilSupportEnabled}
        knowledgeStatus={knowledgeStatus}
        knowledgeError={knowledgeError}
        intentCount={intents.length}
        onReloadKnowledge={() => {
          void reloadKnowledge(true);
        }}
      />

      {/* DEXUS IoT Control Center Access Dialog */}
      <DexusIotAccessModal
        isOpen={iotModalOpen}
        onClose={() => setIotModalOpen(false)}
        onSuccess={() => {
          stopAssistantSpeech();
          setIotModalOpen(false);
          setIotControlOpen(true);
        }}
      />
    </div>
  );
}
