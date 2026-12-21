import type {
  Esp32SensorSnapshot,
  MixedContentDiagnostic,
  OledEyeExpression,
} from '../types/iot';

export interface EndpointValidationResult {
  ok: boolean;
  normalizedBaseUrl: string | null;
  errorMessage: string | null;
  diagnostic: MixedContentDiagnostic | null;
}

const IPV4_REGEX = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

function isValidIpv4(host: string): boolean {
  const match = IPV4_REGEX.exec(host);
  if (!match) return false;
  return match.slice(1, 5).every((octet) => {
    const num = Number(octet);
    return Number.isInteger(num) && num >= 0 && num <= 255;
  });
}

function isLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === 'localhost' || lower === '127.0.0.1' || lower === '::1';
}

export function diagnoseMixedContent(
  targetBaseUrl: string,
  pageProtocol: string = typeof window !== 'undefined'
    ? window.location.protocol
    : 'http:',
): MixedContentDiagnostic {
  const isHttpsOrigin = pageProtocol === 'https:';
  try {
    const parsed = new URL(targetBaseUrl);
    const protocol =
      parsed.protocol === 'https:' || parsed.protocol === 'http:'
        ? parsed.protocol
        : 'invalid';
    const loopback = isLoopbackHost(parsed.hostname);
    const willBlockMixedContent =
      isHttpsOrigin && protocol === 'http:' && !loopback;

    if (willBlockMixedContent) {
      return {
        isHttpsOrigin,
        targetProtocol: protocol,
        isLoopback: loopback,
        willBlockMixedContent: true,
        summary:
          'HTTPS page targeting plain HTTP LAN IP: browsers usually block mixed-content requests directly. For production on Vercel, connect via an HTTPS tunnel (Cloudflare Tunnel / Tailscale) or run a local HTTPS/localhost proxy bridge on the Bluetooth host machine.',
      };
    }

    return {
      isHttpsOrigin,
      targetProtocol: protocol,
      isLoopback: loopback,
      willBlockMixedContent: false,
      summary:
        protocol === 'https:'
          ? 'Encrypted HTTPS endpoint configured.'
          : loopback
            ? 'Loopback HTTP bridge endpoint allowed by modern browsers.'
            : 'Same-origin / LAN HTTP development connection ready.',
    };
  } catch {
    return {
      isHttpsOrigin,
      targetProtocol: 'invalid',
      isLoopback: false,
      willBlockMixedContent: false,
      summary: 'Invalid endpoint URL.',
    };
  }
}

export function validateAndNormalizeEsp32Endpoint(
  rawInput: string,
  pageProtocol?: string,
): EndpointValidationResult {
  const trimmed = rawInput.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return {
      ok: false,
      normalizedBaseUrl: null,
      errorMessage:
        'Please enter an ESP32 IP address (for example, 192.168.1.105) or an HTTPS bridge URL.',
      diagnostic: null,
    };
  }

  const candidateUrl = /^[a-z]+:\/\//i.test(trimmed)
    ? trimmed
    : `http://${trimmed}`;

  try {
    const parsed = new URL(candidateUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        ok: false,
        normalizedBaseUrl: null,
        errorMessage: 'Only http:// and https:// endpoints are supported.',
        diagnostic: null,
      };
    }

    const hostOnly = parsed.hostname;
    const looksNumericIpv4 = /^[\d.]+$/.test(hostOnly);
    if (looksNumericIpv4 && !isValidIpv4(hostOnly)) {
      return {
        ok: false,
        normalizedBaseUrl: null,
        errorMessage:
          'Invalid IPv4 address. Each octet must be between 0 and 255 (e.g., 192.168.1.105).',
        diagnostic: null,
      };
    }

    if (
      !looksNumericIpv4 &&
      !isLoopbackHost(hostOnly) &&
      !hostOnly.includes('.')
    ) {
      return {
        ok: false,
        normalizedBaseUrl: null,
        errorMessage:
          'Enter a valid LAN IPv4 address (e.g., 192.168.1.105), .local hostname (e.g., dexus-robot.local), localhost, or full https:// URL.',
        diagnostic: null,
      };
    }

    const base = `${parsed.protocol}//${parsed.host}`;
    return {
      ok: true,
      normalizedBaseUrl: base,
      errorMessage: null,
      diagnostic: diagnoseMixedContent(base, pageProtocol),
    };
  } catch {
    return {
      ok: false,
      normalizedBaseUrl: null,
      errorMessage:
        'Could not parse ESP32 endpoint. Example formats: 192.168.1.105 or https://robot-bridge.example.com',
      diagnostic: null,
    };
  }
}

const VALID_OLED_EXPRESSIONS: ReadonlySet<OledEyeExpression> = new Set([
  'idle',
  'happy',
  'excited',
  'curious',
  'listening',
  'thinking',
  'speaking',
  'love',
  'wink',
  'cool',
  'sad',
  'angry',
  'sleepy',
  'surprised',
  'error',
]);

function parseOledExpression(value: unknown): OledEyeExpression {
  if (
    typeof value === 'string' &&
    VALID_OLED_EXPRESSIONS.has(value as OledEyeExpression)
  ) {
    return value as OledEyeExpression;
  }
  return 'idle';
}

function parseSnapshot(raw: unknown, fallbackIp: string): Esp32SensorSnapshot {
  if (!raw || typeof raw !== 'object') {
    throw new Error('ESP32 returned malformed JSON payload.');
  }

  const data = raw as Record<string, unknown>;
  const gpioRaw =
    data.gpio && typeof data.gpio === 'object'
      ? (data.gpio as Record<string, unknown>)
      : {};
  const oledRaw =
    data.oled && typeof data.oled === 'object'
      ? (data.oled as Record<string, unknown>)
      : null;

  return {
    deviceName:
      typeof data.deviceName === 'string' && data.deviceName.trim()
        ? data.deviceName
        : 'DEXUS-ESP32',
    firmwareVersion:
      typeof data.firmwareVersion === 'string' ? data.firmwareVersion : '1.0.0',
    ip: typeof data.ip === 'string' ? data.ip : fallbackIp,
    rssi: typeof data.rssi === 'number' ? data.rssi : null,
    uptimeSeconds:
      typeof data.uptimeSeconds === 'number' ? data.uptimeSeconds : 0,
    sensorActive: data.sensorActive === true,
    sensorError:
      typeof data.sensorError === 'string' && data.sensorError.trim()
        ? data.sensorError
        : null,
    autoDetectionEnabled: data.autoDetectionEnabled !== false,
    distanceCm:
      typeof data.distanceCm === 'number' && Number.isFinite(data.distanceCm)
        ? Number(data.distanceCm.toFixed(1))
        : null,
    personDetected: data.personDetected === true,
    stableSamples:
      typeof data.stableSamples === 'number' ? data.stableSamples : 0,
    detectionThresholdCm:
      typeof data.detectionThresholdCm === 'number'
        ? data.detectionThresholdCm
        : 80,
    exitDistanceCm:
      typeof data.exitDistanceCm === 'number' ? data.exitDistanceCm : 105,
    minStableSamples:
      typeof data.minStableSamples === 'number' ? data.minStableSamples : 3,
    cooldownSeconds:
      typeof data.cooldownSeconds === 'number' ? data.cooldownSeconds : 15,
    presenceEventSeq:
      typeof data.presenceEventSeq === 'number' ? data.presenceEventSeq : 0,
    lastDetectionAgeMs:
      typeof data.lastDetectionAgeMs === 'number'
        ? data.lastDetectionAgeMs
        : null,
    gpio: {
      trigPin: typeof gpioRaw.trigPin === 'number' ? gpioRaw.trigPin : 5,
      echoPin: typeof gpioRaw.echoPin === 'number' ? gpioRaw.echoPin : 18,
    },
    oled: oledRaw
      ? {
          available: oledRaw.available === true,
          address:
            typeof oledRaw.address === 'string' ? oledRaw.address : '0x3C',
          sdaPin: typeof oledRaw.sdaPin === 'number' ? oledRaw.sdaPin : 21,
          sclPin: typeof oledRaw.sclPin === 'number' ? oledRaw.sclPin : 22,
          expression: parseOledExpression(oledRaw.expression),
        }
      : undefined,
  };
}

async function requestEsp32Json<T>(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  diagnostic: MixedContentDiagnostic | null,
): Promise<T> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      mode: 'cors',
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`ESP32 responded with HTTP ${response.status}.`);
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        `Timed out after ${timeoutMs}ms waiting for ESP32 at ${url}. Check Wi-Fi and power.`,
      );
    }
    if (diagnostic?.willBlockMixedContent) {
      throw new Error(
        'Blocked by HTTPS mixed-content or network policy. Connect through an HTTPS tunnel or run locally over HTTP/localhost.',
      );
    }
    if (err instanceof TypeError) {
      throw new Error(
        `Cannot reach ESP32 (${err.message}). Verify both devices are on the same Wi-Fi LAN, IP is accurate, and CORS/firewall permits access.`,
      );
    }
    throw err;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export async function fetchEsp32Status(
  baseUrl: string,
  timeoutMs: number,
  diagnostic: MixedContentDiagnostic | null,
): Promise<Esp32SensorSnapshot> {
  const host = new URL(baseUrl).hostname;
  const raw = await requestEsp32Json<unknown>(
    `${baseUrl}/api/status`,
    { method: 'GET' },
    timeoutMs,
    diagnostic,
  );
  return parseSnapshot(raw, host);
}

export async function fetchEsp32Sensor(
  baseUrl: string,
  timeoutMs: number,
  diagnostic: MixedContentDiagnostic | null,
): Promise<Esp32SensorSnapshot> {
  const host = new URL(baseUrl).hostname;
  const raw = await requestEsp32Json<unknown>(
    `${baseUrl}/api/sensor`,
    { method: 'GET' },
    timeoutMs,
    diagnostic,
  );
  return parseSnapshot(raw, host);
}

export async function triggerEsp32SensorTest(
  baseUrl: string,
  timeoutMs: number,
  diagnostic: MixedContentDiagnostic | null,
): Promise<Esp32SensorSnapshot> {
  const host = new URL(baseUrl).hostname;
  const raw = await requestEsp32Json<unknown>(
    `${baseUrl}/api/test-sensor`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'test_sensor' }),
    },
    timeoutMs,
    diagnostic,
  );
  return parseSnapshot(raw, host);
}

export async function setEsp32DetectionState(
  baseUrl: string,
  enabled: boolean,
  timeoutMs: number,
  diagnostic: MixedContentDiagnostic | null,
): Promise<Esp32SensorSnapshot> {
  const host = new URL(baseUrl).hostname;
  const raw = await requestEsp32Json<unknown>(
    `${baseUrl}/api/detection`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled }),
    },
    timeoutMs,
    diagnostic,
  );
  return parseSnapshot(raw, host);
}

export async function pushEsp32ThresholdConfig(
  baseUrl: string,
  config: {
    detectionThresholdCm: number;
    exitDistanceCm: number;
    minStableSamples: number;
    cooldownSeconds: number;
  },
  timeoutMs: number,
  diagnostic: MixedContentDiagnostic | null,
): Promise<Esp32SensorSnapshot> {
  const host = new URL(baseUrl).hostname;
  const raw = await requestEsp32Json<unknown>(
    `${baseUrl}/api/config`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    },
    timeoutMs,
    diagnostic,
  );
  return parseSnapshot(raw, host);
}

export async function setEsp32OledExpression(
  baseUrl: string,
  payload: {
    expression: OledEyeExpression;
    durationMs?: number;
    label?: string;
  },
  timeoutMs: number,
  diagnostic: MixedContentDiagnostic | null,
): Promise<Esp32SensorSnapshot> {
  const host = new URL(baseUrl).hostname;
  const raw = await requestEsp32Json<unknown>(
    `${baseUrl}/api/expression`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        expression: payload.expression,
        durationMs: payload.durationMs ?? 0,
        label: payload.label ?? '',
      }),
    },
    timeoutMs,
    diagnostic,
  );
  return parseSnapshot(raw, host);
}
