import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Bluetooth,
  Bot,
  Cpu,
  Eye,
  History,
  Mic,
  MicOff,
  Moon,
  PauseCircle,
  PlayCircle,
  PlugZap,
  Radar,
  RefreshCw,
  RotateCcw,
  Send,
  Sliders,
  Sparkles,
  Square,
  Sun,
  Trash2,
  UserCheck,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { ROBOT_VOICE_PRESETS } from '../../data/defaultIotConfig';
import { useDexusIot } from '../../hooks/useDexusIot';
import type { SupportedLanguage } from '../../types/assistant';
import type { OledEyeExpression, RobotPresetId } from '../../types/iot';
import { MessageBubble } from '../MessageBubble/MessageBubble';
import { RobotEyeVisualizer } from './RobotEyeVisualizer';

interface DexusIotControlCenterProps {
  onExit: () => void;
}

const OLED_EXPRESSIONS: ReadonlyArray<{
  id: OledEyeExpression;
  label: string;
}> = [
  { id: 'idle', label: 'Idle' },
  { id: 'happy', label: 'Happy' },
  { id: 'excited', label: 'Excited' },
  { id: 'love', label: 'Love' },
  { id: 'wink', label: 'Wink' },
  { id: 'cool', label: 'Cool' },
  { id: 'sad', label: 'Sad' },
  { id: 'angry', label: 'Angry' },
  { id: 'curious', label: 'Curious' },
  { id: 'surprised', label: 'Surprised' },
  { id: 'listening', label: 'Listening' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'sleepy', label: 'Sleepy' },
  { id: 'error', label: 'Error' },
];

const IOT_QUICK_PROMPTS = [
  "I'm Arun",
  'I love you',
  'Tell me a joke',
  'You are cool',
  'Wink at me',
  'I am sad',
  'You are annoying',
  'What are you doing?',
  'List all 7 events',
];

export function DexusIotControlCenter({ onExit }: DexusIotControlCenterProps) {
  const {
    iotCloudSource,
    endpointInput,
    setEndpointInput,
    endpointDiagnostic,
    connectionStatus,
    connectEsp32,
    disconnectEsp32,
    sensorSnapshot,
    sensorStatus,
    lastDetectionTime,
    detectionThresholdCm,
    exitDistanceCm,
    minStableSamples,
    cooldownSeconds,
    applyThresholdConfig,
    greetingEnabled,
    setGreetingEnabled,
    autoDetectionArmed,
    startAutoDetection,
    stopAutoDetection,
    runSensorTest,
    voiceStage,
    activeOledExpression,
    oledHardwareInfo,
    previewOledExpression,
    messages,
    visitorName,
    lastRobotResponse,
    voiceSettings,
    updateRobotVoiceSettings,
    availableVoices,
    speechSupported,
    isListening,
    interimTranscript,
    isSpeaking,
    handsFreeVoice,
    setHandsFreeVoice,
    speakRobotWelcome,
    triggerManualGreeting,
    sendMessage,
    activateMicrophone,
    stopRobotSpeaking,
    repeatLastRobotResponse,
    applyRobotPreset,
    testCurrentVoice,
    toggleMute,
    clearConversation,
    eventLogs,
    clearEventLogs,
    themeMode,
    setThemeMode,
    activeError,
    dismissError,
  } = useDexusIot();

  const [textInput, setTextInput] = useState('');
  const [thresholdDrafts, setThresholdDrafts] = useState<{
    detectionThresholdCm?: number;
    exitDistanceCm?: number;
    minStableSamples?: number;
    cooldownSeconds?: number;
  }>({});
  const [showPairingGuide, setShowPairingGuide] = useState(true);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const draftThreshold =
    thresholdDrafts.detectionThresholdCm ?? detectionThresholdCm;
  const draftExit = thresholdDrafts.exitDistanceCm ?? exitDistanceCm;
  const draftSamples = thresholdDrafts.minStableSamples ?? minStableSamples;
  const draftCooldown = thresholdDrafts.cooldownSeconds ?? cooldownSeconds;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimTranscript, isListening]);

  const isLight = themeMode === 'light';
  const isConnected = connectionStatus === 'connected';
  const isHumanDetected = isConnected && Boolean(sensorSnapshot?.personDetected);

  const espBadgeText =
    connectionStatus === 'connected'
      ? 'CONNECTED'
      : connectionStatus === 'connecting'
        ? 'CONNECTING'
        : connectionStatus === 'reconnecting'
          ? 'RECONNECTING'
          : connectionStatus === 'error'
            ? 'ERROR'
            : 'DISCONNECTED';

  const sensorBadgeText =
    sensorStatus === 'active'
      ? 'ACTIVE'
      : sensorStatus === 'error'
        ? 'ERROR'
        : sensorStatus === 'standby'
          ? 'STANDBY'
          : 'OFFLINE';

  const voiceBadgeText = !speechSupported.recognitionSupported
    ? 'TEXT-ONLY'
    : voiceStage === 'listening'
      ? 'LISTENING'
      : voiceStage === 'speaking'
        ? 'SPEAKING'
        : voiceStage === 'processing'
          ? 'PROCESSING'
          : voiceStage === 'error'
            ? 'ERROR'
            : 'READY';

  const audioBadgeText = !speechSupported.synthesisSupported
    ? 'UNAVAILABLE'
    : voiceSettings.muted
      ? 'MUTED'
      : isSpeaking
        ? 'SPEAKING'
        : 'READY (OS OUT)';

  const cardClass = isLight
    ? 'rounded-2xl border border-slate-200 bg-white/95 shadow-sm'
    : 'rounded-2xl border border-slate-800/90 bg-slate-900/70 backdrop-blur-xl shadow-xl';

  const subCardClass = isLight
    ? 'rounded-xl border border-slate-200 bg-slate-50'
    : 'rounded-xl border border-slate-800 bg-slate-950/75';

  const inputClass = isLight
    ? 'rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:outline-none'
    : 'rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none';

  const handleConnectSubmit = (e: FormEvent) => {
    e.preventDefault();
    connectEsp32();
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    sendMessage(textInput, 'text');
    setTextInput('');
  };

  const handleThresholdApply = (e: FormEvent) => {
    e.preventDefault();
    applyThresholdConfig({
      detectionThresholdCm: draftThreshold,
      exitDistanceCm: Math.max(draftExit, draftThreshold + 10),
      minStableSamples: draftSamples,
      cooldownSeconds: draftCooldown,
    });
    setThresholdDrafts({});
  };

  const filteredVoices = availableVoices.filter((voice) =>
    voice.lang
      .toLowerCase()
      .startsWith(voiceSettings.language.split('-')[0].toLowerCase()),
  );
  const voiceOptions =
    filteredVoices.length > 0 ? filteredVoices : availableVoices;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        isLight
          ? 'bg-slate-100 text-slate-900'
          : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* Top Robotics Header */}
      <header
        className={`sticky top-0 z-20 border-b backdrop-blur-md ${
          isLight
            ? 'border-slate-200 bg-white/85'
            : 'border-cyan-500/20 bg-slate-950/85'
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                disconnectEsp32();
                stopRobotSpeaking();
                onExit();
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isLight
                  ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Web Assistant</span>
            </button>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 shadow-md shadow-cyan-500/20">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-sm font-bold tracking-tight sm:text-base">
                    DEXUS IoT CONTROL CENTER
                  </h1>
                  <span className="hidden sm:inline-flex rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                    Rule-Based Robotics
                  </span>
                </div>
                <p
                  className={`text-[11px] ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  ESP32 Ultrasonic Presence + Voice Hardware Bridge · Config:{' '}
                  {iotCloudSource === 'firestore' ? 'Firestore' : 'Local'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setThemeMode(isLight ? 'dark' : 'light')}
              aria-label="Toggle robotics dashboard theme"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                isLight
                  ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/50'
              }`}
            >
              {isLight ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Telemetry Bar — Always reflects real hardware & browser state */}
        <div
          className={`border-t px-4 py-2 sm:px-6 ${
            isLight
              ? 'border-slate-200 bg-slate-50/90'
              : 'border-slate-800/80 bg-slate-900/60'
          }`}
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 text-[11px] font-mono">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
                isConnected
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                  : connectionStatus === 'error'
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                    : isLight
                      ? 'border-slate-300 bg-white text-slate-600'
                      : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              {isConnected ? (
                <Wifi className="h-3.5 w-3.5" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" />
              )}
              ESP32: {espBadgeText}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
                sensorStatus === 'active'
                  ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-400'
                  : sensorStatus === 'error'
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                    : isLight
                      ? 'border-slate-300 bg-white text-slate-600'
                      : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              <Radar className="h-3.5 w-3.5" />
              SENSOR: {sensorBadgeText}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
                isHumanDetected
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400 font-bold'
                  : isLight
                    ? 'border-slate-300 bg-white text-slate-600'
                    : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              HUMAN DETECTED: {isHumanDetected ? 'YES' : 'NO'}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
                isListening
                  ? 'border-sky-500/40 bg-sky-500/15 text-sky-400'
                  : isLight
                    ? 'border-slate-300 bg-white text-slate-600'
                    : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              VOICE ENGINE: {voiceBadgeText}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
                isSpeaking
                  ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-400'
                  : voiceSettings.muted
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                    : isLight
                      ? 'border-slate-300 bg-white text-slate-600'
                      : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
              AUDIO OUTPUT: {audioBadgeText}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
                isConnected && oledHardwareInfo?.available
                  ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                  : isConnected
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : isLight
                      ? 'border-slate-300 bg-white text-slate-600'
                      : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              OLED:{' '}
              {!isConnected
                ? `PREVIEW (${activeOledExpression.toUpperCase()})`
                : oledHardwareInfo === null
                  ? 'FLASH v1.1 FIRMWARE'
                  : oledHardwareInfo.available
                    ? `${oledHardwareInfo.address} (${activeOledExpression.toUpperCase()})`
                    : 'NOT FOUND'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 p-4 sm:p-6">
        {activeError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{activeError}</span>
            </div>
            <button
              type="button"
              onClick={dismissError}
              aria-label="Dismiss error"
              className="text-rose-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN: Robot Eye + ESP32 Wi-Fi Connection + Sensor Hysteresis Config */}
          <section className="space-y-4 lg:col-span-4">
            <RobotEyeVisualizer
              connectionStatus={connectionStatus}
              sensorStatus={sensorStatus}
              voiceStage={voiceStage}
              oledExpression={activeOledExpression}
              oledAvailable={oledHardwareInfo?.available ?? null}
              distanceCm={sensorSnapshot?.distanceCm ?? null}
              personDetected={isHumanDetected}
              detectionThresholdCm={detectionThresholdCm}
              exitDistanceCm={exitDistanceCm}
              themeMode={themeMode}
            />

            {/* White OLED Expression Preview & Sync Strip */}
            <div className={`${cardClass} p-3.5 space-y-2`}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold uppercase tracking-wider text-cyan-400">
                  OLED Eye Expressions
                </span>
                <span className="font-mono text-slate-400">
                  I2C SDA {oledHardwareInfo?.sdaPin ?? 21} · SCL{' '}
                  {oledHardwareInfo?.sclPin ?? 22}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {OLED_EXPRESSIONS.map((item) => {
                  const active = activeOledExpression === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => previewOledExpression(item.id)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                          : isLight
                            ? 'border-slate-300 bg-white text-slate-700 hover:border-cyan-500'
                            : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-cyan-400/50'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Presence Telemetry Details */}
            <div className={`${cardClass} p-4 space-y-2.5`}>
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-cyan-400">
                <span>Presence Telemetry</span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-normal normal-case cursor-pointer">
                  <input
                    type="checkbox"
                    checked={greetingEnabled}
                    onChange={(e) => setGreetingEnabled(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>Auto-Greet On Approach</span>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className={`${subCardClass} p-2.5`}>
                  <p className="text-[10px] uppercase text-slate-400">
                    Presence State
                  </p>
                  <p className="mt-0.5 font-semibold">
                    {!isConnected
                      ? 'Offline'
                      : isHumanDetected
                        ? 'Person Detected'
                        : 'No Person'}
                  </p>
                </div>
                <div className={`${subCardClass} p-2.5`}>
                  <p className="text-[10px] uppercase text-slate-400">
                    Last Detection
                  </p>
                  <p className="mt-0.5 font-mono">
                    {lastDetectionTime
                      ? new Date(lastDetectionTime).toLocaleTimeString([], {
                          hour12: false,
                        })
                      : 'None yet'}
                  </p>
                </div>
                <div className={`${subCardClass} p-2.5`}>
                  <p className="text-[10px] uppercase text-slate-400">
                    GPIO Wiring
                  </p>
                  <p className="mt-0.5 font-mono">
                    TRIG {sensorSnapshot?.gpio.trigPin ?? 5} · ECHO{' '}
                    {sensorSnapshot?.gpio.echoPin ?? 18}
                  </p>
                </div>
                <div className={`${subCardClass} p-2.5`}>
                  <p className="text-[10px] uppercase text-slate-400">
                    Stable Samples
                  </p>
                  <p className="mt-0.5 font-mono">
                    {isConnected
                      ? `${sensorSnapshot?.stableSamples ?? 0} / ${minStableSamples}`
                      : `0 / ${minStableSamples}`}
                  </p>
                </div>
              </div>
            </div>

            {/* ESP32 Wi-Fi Connection Panel */}
            <div className={`${cardClass} p-4 space-y-3`}>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  <PlugZap className="h-4 w-4" />
                  <span>ESP32 Wi-Fi Endpoint</span>
                </h2>
                {isConnected && sensorSnapshot && sensorSnapshot.rssi !== null && (
                  <span className="font-mono text-[11px] text-emerald-400">
                    Wi-Fi {sensorSnapshot.rssi} dBm
                  </span>
                )}
              </div>

              <form onSubmit={handleConnectSubmit} className="space-y-2.5">
                <div>
                  <label
                    htmlFor="esp32-ip-input"
                    className={`mb-1 block text-[11px] ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    ESP32 LAN IP or HTTPS Tunnel URL
                  </label>
                  <input
                    id="esp32-ip-input"
                    type="text"
                    value={endpointInput}
                    onChange={(e) => setEndpointInput(e.target.value)}
                    placeholder="192.168.1.105 or https://bridge.example"
                    className={`w-full font-mono ${inputClass}`}
                  />
                </div>

                {endpointDiagnostic?.willBlockMixedContent && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-300">
                    <strong>HTTPS Mixed-Content Notice:</strong>{' '}
                    {endpointDiagnostic.summary}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={connectionStatus === 'connecting'}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:brightness-110 disabled:opacity-60 cursor-pointer"
                  >
                    <Wifi className="h-3.5 w-3.5" />
                    <span>
                      {connectionStatus === 'connecting'
                        ? 'Connecting…'
                        : isConnected
                          ? 'Reconnect'
                          : 'Connect'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={disconnectEsp32}
                    disabled={connectionStatus === 'disconnected'}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium disabled:opacity-45 cursor-pointer ${
                      isLight
                        ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                        : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <WifiOff className="h-3.5 w-3.5" />
                    <span>Disconnect</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Hysteresis & Detection Thresholds */}
            <form
              onSubmit={handleThresholdApply}
              className={`${cardClass} p-4 space-y-3`}
            >
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  <Sliders className="h-4 w-4" />
                  <span>Detection Hysteresis</span>
                </h2>
                <button
                  type="submit"
                  className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
                >
                  Apply
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-400">
                    Detect ≤ ({draftThreshold} cm)
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={draftThreshold}
                    onChange={(e) =>
                      setThresholdDrafts((prev) => ({
                        ...prev,
                        detectionThresholdCm: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-cyan-400"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[11px] text-slate-400">
                    Exit ≥ ({Math.max(draftExit, draftThreshold + 10)} cm)
                  </span>
                  <input
                    type="range"
                    min={25}
                    max={150}
                    value={Math.max(draftExit, draftThreshold + 10)}
                    onChange={(e) =>
                      setThresholdDrafts((prev) => ({
                        ...prev,
                        exitDistanceCm: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-cyan-400"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[11px] text-slate-400">
                    Stable Samples
                  </span>
                  <input
                    type="number"
                    min={2}
                    max={5}
                    value={draftSamples}
                    onChange={(e) =>
                      setThresholdDrafts((prev) => ({
                        ...prev,
                        minStableSamples: Math.min(
                          5,
                          Math.max(2, Number(e.target.value) || 2),
                        ),
                      }))
                    }
                    className={`w-full ${inputClass}`}
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[11px] text-slate-400">
                    Cooldown (sec)
                  </span>
                  <input
                    type="number"
                    min={3}
                    max={120}
                    value={draftCooldown}
                    onChange={(e) =>
                      setThresholdDrafts((prev) => ({
                        ...prev,
                        cooldownSeconds: Math.min(
                          120,
                          Math.max(3, Number(e.target.value) || 10),
                        ),
                      }))
                    }
                    className={`w-full ${inputClass}`}
                  />
                </label>
              </div>
            </form>
          </section>

          {/* CENTER COLUMN: Manual Controls + Interactive Robot Conversation */}
          <section className="flex flex-col gap-4 lg:col-span-5">
            {/* Manual Robot Controls */}
            <div className={`${cardClass} p-4 space-y-2.5`}>
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  Manual Robot Controls
                </h2>
                <span className="text-[11px] text-slate-400">
                  Auto-Detect:{' '}
                  <strong
                    className={
                      autoDetectionArmed ? 'text-emerald-400' : 'text-amber-400'
                    }
                  >
                    {autoDetectionArmed ? 'ON' : 'PAUSED'}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={startAutoDetection}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-2 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  <span>Start Detect</span>
                </button>

                <button
                  type="button"
                  onClick={stopAutoDetection}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/15 px-2.5 py-2 text-[11px] font-medium text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                >
                  <PauseCircle className="h-3.5 w-3.5" />
                  <span>Stop Detect</span>
                </button>

                <button
                  type="button"
                  onClick={runSensorTest}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-2 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
                >
                  <Radar className="h-3.5 w-3.5" />
                  <span>Test Sensor</span>
                </button>

                <button
                  type="button"
                  onClick={triggerManualGreeting}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/15 px-2.5 py-2 text-[11px] font-medium text-indigo-300 hover:bg-indigo-500/25 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Test Greeting</span>
                </button>

                <button
                  type="button"
                  onClick={activateMicrophone}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium cursor-pointer ${
                    isListening
                      ? 'border-rose-500/50 bg-rose-500/20 text-rose-200 animate-pulse'
                      : 'border-sky-500/35 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25'
                  }`}
                >
                  {isListening ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}
                  <span>{isListening ? 'Stop Mic' : 'Activate Mic'}</span>
                </button>

                <button
                  type="button"
                  onClick={stopRobotSpeaking}
                  disabled={!isSpeaking}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium disabled:opacity-45 cursor-pointer ${
                    isLight
                      ? 'border-slate-300 bg-white text-slate-700'
                      : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>Stop Speech</span>
                </button>

                <button
                  type="button"
                  onClick={repeatLastRobotResponse}
                  disabled={!lastRobotResponse}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium disabled:opacity-45 cursor-pointer ${
                    isLight
                      ? 'border-slate-300 bg-white text-slate-700'
                      : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Repeat Last</span>
                </button>

                <button
                  type="button"
                  onClick={disconnectEsp32}
                  disabled={connectionStatus === 'disconnected'}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium disabled:opacity-45 cursor-pointer ${
                    isLight
                      ? 'border-rose-300 bg-rose-50 text-rose-700'
                      : 'border-rose-500/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                  }`}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Disconnect</span>
                </button>
              </div>
            </div>

            {/* Robot Conversation Log & Input */}
            <div className={`${cardClass} flex flex-1 flex-col min-h-[440px] overflow-hidden`}>
              <div
                className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 ${
                  isLight ? 'border-slate-200' : 'border-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-cyan-400" />
                  <h2 className="text-xs font-semibold uppercase tracking-wider">
                    Robot Voice Conversation
                  </h2>
                  {visitorName && (
                    <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                      Visitor: {visitorName}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-[10px] font-medium text-cyan-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={handsFreeVoice}
                      onChange={(e) => setHandsFreeVoice(e.target.checked)}
                      className="accent-cyan-400"
                    />
                    <span>Auto-Listen</span>
                  </label>
                  <button
                    type="button"
                    onClick={speakRobotWelcome}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-1 text-[10px] text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3 text-cyan-400" />
                    <span>Welcome</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearConversation}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              {/* Quick Voice/Text Test Chips */}
              <div
                className={`flex items-center gap-1.5 overflow-x-auto border-b px-3 py-2 ${
                  isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-800/70'
                }`}
              >
                {IOT_QUICK_PROMPTS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip, 'quick-action')}
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] cursor-pointer ${
                      isLight
                        ? 'border-slate-300 bg-white text-slate-700 hover:border-cyan-500'
                        : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400/50'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center text-xs text-slate-400 px-4">
                    <Bot className="h-8 w-8 text-cyan-400/70 mb-2" />
                    <p className="font-medium text-slate-300">
                      Robot is standing by for visitors.
                    </p>
                    <p className="mt-1 max-w-sm">
                      Approach the ultrasonic sensor, click{' '}
                      <strong>Test Greeting</strong>, or press{' '}
                      <strong>Activate Mic</strong> / type below to test two-way
                      dialogue.
                    </p>
                  </div>
                )}

                {messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    assistantName="DEXUS Robot"
                  />
                ))}

                {(isListening || interimTranscript) && (
                  <div className="flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-300">
                    <Mic className="h-3.5 w-3.5 animate-pulse" />
                    <span>
                      {interimTranscript || 'Listening for visitor speech…'}
                    </span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Voice Mic + Text Input Bar */}
              <form
                onSubmit={handleChatSubmit}
                className={`flex items-center gap-2 border-t p-3 ${
                  isLight ? 'border-slate-200' : 'border-slate-800/80'
                }`}
              >
                <button
                  type="button"
                  onClick={activateMicrophone}
                  disabled={!speechSupported.recognitionSupported}
                  aria-label={isListening ? 'Stop voice listening' : 'Speak to DEXUS Robot'}
                  title={
                    !speechSupported.recognitionSupported
                      ? 'Speech recognition unavailable in this browser'
                      : isListening
                        ? 'Stop Listening'
                        : 'Speak to Robot'
                  }
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer disabled:opacity-45 ${
                    isListening
                      ? 'border-rose-500 bg-rose-500/20 text-rose-200 animate-pulse'
                      : 'border-cyan-500/45 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="h-4 w-4" />
                      <span className="hidden sm:inline">Stop Mic</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" />
                      <span className="hidden sm:inline">Speak</span>
                    </>
                  )}
                </button>
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Press Speak for voice or type here (e.g., I love you)..."
                  className={`flex-1 ${inputClass}`}
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:brightness-110 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </section>

          {/* RIGHT COLUMN: Bluetooth Speaker + Robot Voice Presets + Event Logs */}
          <section className="space-y-4 lg:col-span-3">
            {/* Bluetooth & Audio Output Panel */}
            <div className={`${cardClass} p-4 space-y-3`}>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  <Bluetooth className="h-4 w-4" />
                  <span>Bluetooth Audio Output</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setShowPairingGuide((p) => !p)}
                  className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
                >
                  {showPairingGuide ? 'Hide Guide' : 'Pairing Guide'}
                </button>
              </div>

              {showPairingGuide && (
                <div
                  className={`${subCardClass} p-2.5 text-[11px] leading-relaxed ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
                  <p className="font-semibold text-cyan-400 mb-1">
                    OS Audio Routing Note
                  </p>
                  <p>
                    Browsers output <code>SpeechSynthesis</code> through your
                    device&apos;s active OS audio output (Web Bluetooth cannot
                    pair raw audio speakers directly). Pair your Bluetooth
                    speaker in Windows/macOS/Android settings first, set it as
                    default playback device, then click{' '}
                    <strong>Test Voice</strong>.
                  </p>
                </div>
              )}

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    Mic Source: Browser Host (ESP32 I2S Ready)
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="iot-lang-select"
                    className="mb-1 block text-[11px] text-slate-400"
                  >
                    Language
                  </label>
                  <select
                    id="iot-lang-select"
                    value={voiceSettings.language}
                    onChange={(e) =>
                      updateRobotVoiceSettings({
                        language: e.target.value as SupportedLanguage,
                      })
                    }
                    className={`w-full ${inputClass}`}
                  >
                    <option value="en-IN">English (India)</option>
                    <option value="en-US">English (US)</option>
                    <option value="en-GB">English (UK)</option>
                    <option value="ta-IN">Tamil (ta-IN)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="iot-voice-select"
                    className="mb-1 block text-[11px] text-slate-400"
                  >
                    System Speech Voice ({voiceOptions.length} detected)
                  </label>
                  <select
                    id="iot-voice-select"
                    value={voiceSettings.voiceURI ?? ''}
                    onChange={(e) =>
                      updateRobotVoiceSettings({
                        voiceURI: e.target.value || null,
                      })
                    }
                    className={`w-full ${inputClass}`}
                  >
                    <option value="">Auto-select best system voice</option>
                    {voiceOptions.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <label className="space-y-1">
                    <span className="block text-[10px] text-slate-400">
                      Speed {voiceSettings.rate.toFixed(2)}x
                    </span>
                    <input
                      type="range"
                      min={0.6}
                      max={1.5}
                      step={0.05}
                      value={voiceSettings.rate}
                      onChange={(e) =>
                        updateRobotVoiceSettings({
                          rate: Number(e.target.value),
                        })
                      }
                      className="w-full accent-cyan-400"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[10px] text-slate-400">
                      Pitch {voiceSettings.pitch.toFixed(2)}
                    </span>
                    <input
                      type="range"
                      min={0.5}
                      max={1.5}
                      step={0.05}
                      value={voiceSettings.pitch}
                      onChange={(e) =>
                        updateRobotVoiceSettings({
                          pitch: Number(e.target.value),
                        })
                      }
                      className="w-full accent-cyan-400"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[10px] text-slate-400">
                      Vol {Math.round(voiceSettings.volume * 100)}%
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={voiceSettings.volume}
                      onChange={(e) =>
                        updateRobotVoiceSettings({
                          volume: Number(e.target.value),
                        })
                      }
                      className="w-full accent-cyan-400"
                    />
                  </label>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={testCurrentVoice}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Test Voice</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] cursor-pointer ${
                      voiceSettings.muted
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                        : isLight
                          ? 'border-slate-300 bg-white text-slate-700'
                          : 'border-slate-700 bg-slate-800 text-slate-200'
                    }`}
                  >
                    {voiceSettings.muted ? (
                      <VolumeX className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    <span>{voiceSettings.muted ? 'Muted' : 'Mute'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 3 Robot Voice Presets */}
            <div className={`${cardClass} p-4 space-y-2.5`}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Robot Voice Personality
              </h2>
              <div className="space-y-2">
                {(Object.keys(ROBOT_VOICE_PRESETS) as RobotPresetId[]).map(
                  (presetKey) => {
                    const preset = ROBOT_VOICE_PRESETS[presetKey];
                    const selected = voiceSettings.presetId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${
                          selected
                            ? 'border-cyan-400/60 bg-cyan-500/10'
                            : isLight
                              ? 'border-slate-200 bg-slate-50'
                              : 'border-slate-800 bg-slate-950/70'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => applyRobotPreset(preset.id, false)}
                          className="text-left flex-1 cursor-pointer"
                        >
                          <p className="text-xs font-semibold">
                            {preset.label}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Pitch {preset.pitch} · Speed {preset.rate}x
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => applyRobotPreset(preset.id, true)}
                          className="rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1 text-[10px] font-medium text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
                        >
                          Test
                        </button>
                      </div>
                    );
                  },
                )}
              </div>
            </div>

            {/* Live Event Logs */}
            <div className={`${cardClass} flex flex-col p-4 space-y-2.5`}>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  <History className="h-4 w-4" />
                  <span>Live Event Log</span>
                </h2>
                <button
                  type="button"
                  onClick={clearEventLogs}
                  className="text-[11px] text-slate-400 hover:text-rose-400 cursor-pointer"
                >
                  Clear Log
                </button>
              </div>

              <div
                className={`${subCardClass} max-h-56 overflow-y-auto p-2.5 space-y-1.5 font-mono text-[11px]`}
                aria-label="Robot event history"
              >
                {eventLogs.length === 0 ? (
                  <p className="text-slate-400 py-3 text-center">
                    No events logged yet.
                  </p>
                ) : (
                  eventLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start gap-1.5 leading-snug"
                    >
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          entry.severity === 'success'
                            ? 'bg-emerald-400'
                            : entry.severity === 'error'
                              ? 'bg-rose-400'
                              : entry.severity === 'warning'
                                ? 'bg-amber-400'
                                : 'bg-cyan-400'
                        }`}
                      />
                      <span className="text-slate-400 shrink-0">
                        {entry.timeLabel}
                      </span>
                      <span className="text-slate-400">—</span>
                      <span
                        className={
                          isLight ? 'text-slate-700' : 'text-slate-200'
                        }
                      >
                        {entry.message}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
