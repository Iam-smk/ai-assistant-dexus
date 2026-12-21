import type {
  Esp32ConnectionStatus,
  OledEyeExpression,
  RobotVoiceStage,
  UltrasonicSensorStatus,
} from '../../types/iot';

interface RobotEyeVisualizerProps {
  connectionStatus: Esp32ConnectionStatus;
  sensorStatus: UltrasonicSensorStatus;
  voiceStage: RobotVoiceStage;
  oledExpression: OledEyeExpression;
  oledAvailable: boolean | null;
  distanceCm: number | null;
  personDetected: boolean;
  detectionThresholdCm: number;
  exitDistanceCm: number;
  themeMode: 'dark' | 'light';
}

function renderOledFace(expression: OledEyeExpression, oledColor: string) {
  switch (expression) {
    case 'happy':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {/* Happy upward crescent eyes */}
          <path
            d="M 22 36 Q 38 14 54 36"
            fill="none"
            stroke={oledColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 74 36 Q 90 14 106 36"
            fill="none"
            stroke={oledColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Subtle cheerful smile */}
          <path
            d="M 52 49 Q 64 57 76 49"
            fill="none"
            stroke={oledColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'love':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {/* Left & Right Heart Eyes */}
          {[38, 90].map((cx) => (
            <path
              key={cx}
              d={`M ${cx} 45 C ${cx - 18} 32 ${cx - 18} 16 ${cx - 6} 16 C ${cx - 1} 16 ${cx} 21 ${cx} 23 C ${cx} 21 ${cx + 1} 16 ${cx + 6} 16 C ${cx + 18} 16 ${cx + 18} 32 ${cx} 45 Z`}
              fill={oledColor}
              className="animate-pulse"
            />
          ))}
          <path
            d="M 54 51 Q 64 57 74 51"
            fill="none"
            stroke={oledColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'listening':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {/* Alert wide attentive eyes with glowing inner ring */}
          {[38, 90].map((cx) => (
            <g key={cx}>
              <circle
                cx={cx}
                cy="30"
                r="16"
                fill="none"
                stroke={oledColor}
                strokeWidth="3.5"
              />
              <circle
                cx={cx}
                cy="30"
                r="8"
                fill={oledColor}
                className="animate-pulse"
              />
            </g>
          ))}
          {/* Equalizer mic bars */}
          <rect x="54" y="51" width="4" height="7" rx="1.5" fill={oledColor} />
          <rect x="62" y="48" width="4" height="10" rx="1.5" fill={oledColor} />
          <rect x="70" y="51" width="4" height="7" rx="1.5" fill={oledColor} />
        </svg>
      );

    case 'thinking':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {/* Narrowed eyes looking upward-right */}
          <rect x="24" y="18" width="28" height="22" rx="8" fill={oledColor} />
          <rect x="76" y="14" width="28" height="26" rx="9" fill={oledColor} />
          <circle cx="43" cy="24" r="4" fill="#020617" />
          <circle cx="95" cy="21" r="4" fill="#020617" />
          {/* Animated thinking dots */}
          <circle
            cx="52"
            cy="52"
            r="2.8"
            fill={oledColor}
            className="animate-bounce"
          />
          <circle
            cx="64"
            cy="52"
            r="2.8"
            fill={oledColor}
            className="animate-bounce"
            style={{ animationDelay: '120ms' }}
          />
          <circle
            cx="76"
            cy="52"
            r="2.8"
            fill={oledColor}
            className="animate-bounce"
            style={{ animationDelay: '240ms' }}
          />
        </svg>
      );

    case 'speaking':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          <rect x="24" y="12" width="28" height="24" rx="9" fill={oledColor} />
          <rect x="76" y="12" width="28" height="24" rx="9" fill={oledColor} />
          {/* Speaking oval/wave mouth */}
          <ellipse
            cx="64"
            cy="50"
            rx="15"
            ry="6"
            fill={oledColor}
            className="animate-pulse"
          />
        </svg>
      );

    case 'curious':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {/* Asymmetric curious eyes — one bigger */}
          <rect x="24" y="18" width="26" height="22" rx="8" fill={oledColor} />
          <rect x="74" y="12" width="32" height="32" rx="11" fill={oledColor} />
          <line
            x1="56"
            y1="52"
            x2="72"
            y2="49"
            stroke={oledColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'surprised':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          <circle
            cx="38"
            cy="27"
            r="16"
            fill="none"
            stroke={oledColor}
            strokeWidth="5"
          />
          <circle
            cx="90"
            cy="27"
            r="16"
            fill="none"
            stroke={oledColor}
            strokeWidth="5"
          />
          <circle cx="38" cy="27" r="5" fill={oledColor} />
          <circle cx="90" cy="27" r="5" fill={oledColor} />
          <circle
            cx="64"
            cy="52"
            r="5"
            fill="none"
            stroke={oledColor}
            strokeWidth="3"
          />
        </svg>
      );

    case 'excited':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {[38, 90].map((cx) => (
            <path
              key={cx}
              d={`M ${cx} 9 L ${cx + 5} 21 L ${cx + 17} 26 L ${cx + 5} 31 L ${cx} 43 L ${cx - 5} 31 L ${cx - 17} 26 L ${cx - 5} 21 Z`}
              fill={oledColor}
              className="animate-pulse"
            />
          ))}
          <path
            d="M 48 48 Q 64 60 80 48 Z"
            fill={oledColor}
          />
        </svg>
      );

    case 'wink':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          <rect x="24" y="15" width="28" height="28" rx="9" fill={oledColor} />
          <circle cx="32" cy="22" r="3.5" fill="#020617" />
          {/* Winking right eye */}
          <path
            d="M 74 30 Q 90 16 106 30"
            fill="none"
            stroke={oledColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 52 50 Q 64 58 78 49"
            fill="none"
            stroke={oledColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'cool':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {/* Pixel sunglasses */}
          <rect x="18" y="16" width="38" height="22" rx="4" fill={oledColor} />
          <rect x="72" y="16" width="38" height="22" rx="4" fill={oledColor} />
          <rect x="54" y="21" width="20" height="5" fill={oledColor} />
          <line x1="25" y1="21" x2="36" y2="32" stroke="#020617" strokeWidth="3" />
          <line x1="79" y1="21" x2="90" y2="32" stroke="#020617" strokeWidth="3" />
          <path
            d="M 54 51 L 74 48"
            stroke={oledColor}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'sad':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {/* Sad droopy tilted eyes */}
          <path d="M 22 28 L 52 19 L 52 38 L 22 38 Z" fill={oledColor} />
          <path d="M 106 28 L 76 19 L 76 38 L 106 38 Z" fill={oledColor} />
          {/* Tear drop */}
          <circle cx="28" cy="46" r="3" fill={oledColor} className="animate-bounce" />
          <path
            d="M 50 56 Q 64 47 78 56"
            fill="none"
            stroke={oledColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'angry':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {/* Fierce angled angry eyes */}
          <path d="M 22 15 L 54 27 L 54 40 L 22 40 Z" fill={oledColor} />
          <path d="M 106 15 L 74 27 L 74 40 L 106 40 Z" fill={oledColor} />
          <path
            d="M 48 54 L 58 49 L 70 49 L 80 54"
            fill="none"
            stroke={oledColor}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'sleepy':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          {/* Half-closed sleepy horizontal lids */}
          <path
            d="M 22 30 Q 38 38 54 30"
            fill="none"
            stroke={oledColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M 74 30 Q 90 38 106 30"
            fill="none"
            stroke={oledColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <text
            x="104"
            y="18"
            fill={oledColor}
            fontSize="11"
            fontFamily="monospace"
            fontWeight="bold"
          >
            zZ
          </text>
        </svg>
      );

    case 'error':
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          <path
            d="M 26 16 L 50 40 M 50 16 L 26 40"
            stroke={oledColor}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M 78 16 L 102 40 M 102 16 L 78 40"
            stroke={oledColor}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M 52 54 Q 64 46 76 54"
            fill="none"
            stroke={oledColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'idle':
    default:
      return (
        <svg viewBox="0 0 128 64" className="h-24 w-48" aria-hidden="true">
          <rect x="24" y="16" width="28" height="28" rx="9" fill={oledColor} />
          <rect x="76" y="16" width="28" height="28" rx="9" fill={oledColor} />
          {/* Gentle eye shine pixels */}
          <rect x="30" y="21" width="5" height="5" rx="2" fill="#020617" />
          <rect x="82" y="21" width="5" height="5" rx="2" fill="#020617" />
        </svg>
      );
  }
}

export function RobotEyeVisualizer({
  connectionStatus,
  sensorStatus,
  voiceStage,
  oledExpression,
  oledAvailable,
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

  // Physical SSD1306 White OLED emits pure monochrome white (#f8fafc) pixels
  const oledPixelColor = isError ? '#fda4af' : '#f8fafc';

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
          White OLED + Ultrasonic Eye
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

      {/* Simulated 128x64 White I2C OLED Display + Ultrasonic Radar */}
      <div className="relative mx-auto flex h-40 w-full items-center justify-center">
        {isScanning && (
          <span
            className="pointer-events-none absolute h-36 w-64 rounded-3xl border animate-pulse"
            style={{ borderColor: `${eyeAccent}44` }}
          />
        )}

        {/* SSD1306 White OLED PCB Module Frame */}
        <div
          className="relative flex h-32 w-60 flex-col items-center justify-between rounded-2xl border-2 border-slate-700 bg-black p-2 shadow-2xl"
          style={{
            boxShadow: isConnected ? `0 0 24px -6px ${eyeAccent}66` : undefined,
          }}
        >
          <div className="flex w-full items-center justify-between px-1 text-[9px] font-mono text-slate-400">
            <span>SSD1306 · 128×64</span>
            <span className="text-slate-200 uppercase font-semibold">
              {oledExpression}
            </span>
          </div>

          <div className="flex flex-1 items-center justify-center">
            {renderOledFace(oledExpression, oledPixelColor)}
          </div>

          <div className="flex w-full items-center justify-between px-1 text-[9px] font-mono text-slate-500">
            <span>
              {!isConnected
                ? 'PREVIEW'
                : oledAvailable === true
                  ? 'OLED 0x3C SYNCED'
                  : oledAvailable === false
                    ? 'OLED NOT FOUND'
                    : 'OLED LINKED'}
            </span>
            <span>{distanceCm !== null && isConnected ? `${distanceCm}cm` : '--'}</span>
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
          <div
            className="absolute inset-y-0 left-0 bg-emerald-500/20"
            style={{
              width: `${Math.min(100, Math.round((detectionThresholdCm / 150) * 100))}%`,
            }}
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
