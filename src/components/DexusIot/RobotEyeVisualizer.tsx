import type {
  Esp32ConnectionStatus,
  RobotVoiceStage,
  UltrasonicSensorStatus,
} from '../../types/iot';

interface RobotEyeVisualizerProps {
  connectionStatus: Esp32ConnectionStatus;
  sensorStatus: UltrasonicSensorStatus;
  voiceStage: RobotVoiceStage;
  distanceCm: number | null;
  personDetected: boolean;
  detectionThresholdCm: number;
  exitDistanceCm: number;
  themeMode: 'dark' | 'light';
}

export function RobotEyeVisualizer({
  connectionStatus,
  sensorStatus,
  voiceStage,
  distanceCm,
  personDetected,
  detectionThresholdCm,
  exitDistanceCm,
  themeMode,
}: RobotEyeVisualizerProps) {
  const isLight = themeMode === 'light';
  const isConnected = connectionStatus === 'connected';
  const isScanning = isConnected && sensorStatus === 'active';
  const isError =
    connectionStatus === 'error' ||
    sensorStatus === 'error' ||
    voiceStage === 'error';

  const eyeAccent = isError
    ? '#f43f5e'
    : voiceStage === 'speaking'
      ? '#818cf8'
      : voiceStage === 'listening'
        ? '#38bdf8'
        : personDetected
          ? '#10b981'
          : isScanning
            ? '#22d3ee'
            : '#64748b';

  const statusHeadline = !isConnected
    ? connectionStatus === 'connecting' || connectionStatus === 'reconnecting'
      ? 'ESTABLISHING LINK…'
      : 'ROBOT LINK OFFLINE'
    : sensorStatus === 'error'
      ? 'ULTRASONIC SENSOR ERROR'
      : sensorStatus === 'standby'
        ? 'SENSOR STANDBY'
        : personDetected
          ? 'HUMAN PRESENCE LOCKED'
          : 'SCANNING ZONE';

  const clampedBarPercent =
    distanceCm !== null
      ? Math.max(4, Math.min(100, Math.round((distanceCm / 150) * 100)))
      : 0;

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors ${
        isLight
          ? 'border-slate-200 bg-white shadow-sm'
          : 'border-cyan-500/25 bg-slate-950/75 shadow-inner'
      }`}
    >
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider mb-3">
        <span className={isLight ? 'text-slate-600' : 'text-cyan-300'}>
          HC-SR04 Ultrasonic Robot Eye
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-bold"
          style={{
            backgroundColor: `${eyeAccent}22`,
            color: eyeAccent,
            border: `1px solid ${eyeAccent}55`,
          }}
        >
          {statusHeadline}
        </span>
      </div>

      {/* Animated Robot Head + Radar */}
      <div className="relative mx-auto flex h-44 w-full max-w-[280px] items-center justify-center">
        {/* Outer radar pulse rings only when actively scanning/detecting */}
        {isScanning && (
          <>
            <span
              className="pointer-events-none absolute h-40 w-40 rounded-full border animate-ping"
              style={{
                borderColor: `${eyeAccent}44`,
                animationDuration: personDetected ? '1.2s' : '2.4s',
              }}
            />
            <span
              className="pointer-events-none absolute h-32 w-32 rounded-full border"
              style={{ borderColor: `${eyeAccent}33` }}
            />
          </>
        )}

        {/* Visor / Robot Face Frame */}
        <div
          className={`relative flex h-28 w-52 flex-col items-center justify-center rounded-3xl border-2 transition-all duration-300 ${
            isLight
              ? 'border-slate-300 bg-slate-900 shadow-lg'
              : 'border-slate-700 bg-slate-900/95 shadow-xl'
          }`}
          style={{
            boxShadow: isConnected ? `0 0 28px -6px ${eyeAccent}66` : undefined,
          }}
        >
          {/* Dual HC-SR04 Transducer Eyes */}
          <div className="flex items-center justify-center gap-6">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-slate-600 bg-slate-950"
              >
                {/* Mesh / Ultrasonic grille ring */}
                <div
                  className={`h-8 w-8 rounded-full border transition-transform duration-300 ${
                    personDetected ? 'scale-110' : 'scale-100'
                  }`}
                  style={{
                    borderColor: eyeAccent,
                    background: `radial-gradient(circle, ${eyeAccent}55 0%, ${eyeAccent}18 60%, transparent 100%)`,
                  }}
                />
                <span
                  className={`absolute h-3 w-3 rounded-full transition-transform ${
                    voiceStage === 'speaking' ? 'animate-pulse scale-125' : ''
                  }`}
                  style={{ backgroundColor: eyeAccent }}
                />
              </div>
            ))}
          </div>

          {/* Voice modulation bar at robot mouth */}
          <div className="mt-3 flex h-2.5 items-center justify-center gap-1">
            {[0, 1, 2, 3, 4].map((bar) => (
              <span
                key={bar}
                className={`w-1.5 rounded-full transition-all duration-150 ${
                  voiceStage === 'speaking'
                    ? 'h-2.5 animate-bounce'
                    : voiceStage === 'listening'
                      ? 'h-2 animate-pulse'
                      : 'h-1'
                }`}
                style={{
                  backgroundColor: eyeAccent,
                  animationDelay: `${bar * 90}ms`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Real Distance Readout & Threshold Gauge */}
      <div className="mt-2 space-y-2">
        <div className="flex items-baseline justify-between">
          <span
            className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}
          >
            Live Distance
          </span>
          <span
            className={`font-mono text-2xl font-bold ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            {isConnected && distanceCm !== null ? `${distanceCm} cm` : '— cm'}
          </span>
        </div>

        <div
          className={`relative h-2.5 w-full overflow-hidden rounded-full ${
            isLight ? 'bg-slate-200' : 'bg-slate-800'
          }`}
          aria-label="Ultrasonic distance meter"
        >
          {/* Detection zone marker */}
          <div
            className="absolute inset-y-0 left-0 bg-emerald-500/20"
            style={{ width: `${Math.min(100, Math.round((detectionThresholdCm / 150) * 100))}%` }}
          />
          {isConnected && distanceCm !== null && (
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${clampedBarPercent}%`,
                backgroundColor: eyeAccent,
              }}
            />
          )}
        </div>

        <div
          className={`flex justify-between text-[10px] font-mono ${
            isLight ? 'text-slate-500' : 'text-slate-400'
          }`}
        >
          <span>Detect ≤ {detectionThresholdCm} cm</span>
          <span>Exit ≥ {exitDistanceCm} cm</span>
        </div>
      </div>
    </div>
  );
}
