import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_ASSISTANT_CONFIG } from '../../data/defaultConfig';
import { DEFAULT_INTENTS } from '../../data/defaultIntents';
import { DEFAULT_RESPONSES } from '../../data/defaultResponses';
import {
  IOT_ROBOT_GREETINGS,
  pickRandomNonRepeatingGreeting,
} from '../../data/iotRobotGreetings';
import {
  diagnoseMixedContent,
  setEsp32OledExpression,
  validateAndNormalizeEsp32Endpoint,
} from '../../services/esp32Client';
import { createInitialContext } from '../contextManager';
import {
  extractVisitorName,
  processRobotConversationTurn,
} from '../iotConversationEngine';

describe('DEXUS IoT Robot Engine & ESP32 Client', () => {
  it('picks random greetings without repeating the immediately previous greeting', () => {
    expect(IOT_ROBOT_GREETINGS.length).toBeGreaterThanOrEqual(8);

    let lastId: string | null = null;
    for (let i = 0; i < 25; i += 1) {
      const next = pickRandomNonRepeatingGreeting(lastId);
      expect(next.id).not.toBe(lastId);
      lastId = next.id;
    }
  });

  it('extracts visitor names cleanly and ignores status words', () => {
    expect(extractVisitorName("I'm Arun")).toBe('Arun');
    expect(extractVisitorName('My name is karthik raj')).toBe('Karthik Raj');
    expect(extractVisitorName("I'm fine")).toBeNull();
  });

  it('supports two-way robot conversation with name memory and robot intents', () => {
    let ctx = createInitialContext();
    let visitorName: string | null = null;

    // 1. Bare name reply right after "Who's there?"
    const turn1 = processRobotConversationTurn({
      userText: 'Arun',
      baseIntents: DEFAULT_INTENTS,
      baseResponses: DEFAULT_RESPONSES,
      config: DEFAULT_ASSISTANT_CONFIG,
      language: 'en-IN',
      context: ctx,
      visitorName,
      awaitingName: true,
    });
    expect(turn1.visitorName).toBe('Arun');
    expect(turn1.engineOutput.responseText).toContain('Arun');
    ctx = turn1.engineOutput.updatedContext;
    visitorName = turn1.visitorName;

    // 2. Robot-specific "What are you doing?"
    const turn2 = processRobotConversationTurn({
      userText: 'What are you doing?',
      baseIntents: DEFAULT_INTENTS,
      baseResponses: DEFAULT_RESPONSES,
      config: DEFAULT_ASSISTANT_CONFIG,
      language: 'en-IN',
      context: ctx,
      visitorName,
      awaitingName: false,
    });
    expect(turn2.engineOutput.intentId).toBe('iot_what_doing');
    expect(turn2.engineOutput.responseText).toMatch(
      /waiting to meet new people|standing guard with my ultrasonic sensor/i,
    );
    ctx = turn2.engineOutput.updatedContext;

    // 3. Name recall
    const turn3 = processRobotConversationTurn({
      userText: 'What is my name?',
      baseIntents: DEFAULT_INTENTS,
      baseResponses: DEFAULT_RESPONSES,
      config: DEFAULT_ASSISTANT_CONFIG,
      language: 'en-IN',
      context: ctx,
      visitorName,
      awaitingName: false,
    });
    expect(turn3.engineOutput.intentId).toBe('iot_remembered_name');
    expect(turn3.engineOutput.responseText).toContain('Arun');

    // 4. Existing DEXUS 2K26 knowledge still works in robot mode
    const turn4 = processRobotConversationTurn({
      userText: 'Tell me about Python Clash',
      baseIntents: DEFAULT_INTENTS,
      baseResponses: DEFAULT_RESPONSES,
      config: DEFAULT_ASSISTANT_CONFIG,
      language: 'en-IN',
      context: turn3.engineOutput.updatedContext,
      visitorName,
      awaitingName: false,
    });
    expect(turn4.engineOutput.intentId).toBe('event_python_clash');
    expect(turn4.engineOutput.responseText).toContain('PYTHON ONLY');
  });

  it('triggers matching emotions for love, sad, angry, cool, wink, and direct face commands', () => {
    const love = processRobotConversationTurn({
      userText: 'I love you',
      baseIntents: DEFAULT_INTENTS,
      baseResponses: DEFAULT_RESPONSES,
      config: DEFAULT_ASSISTANT_CONFIG,
      language: 'en-IN',
      context: createInitialContext(),
      visitorName: null,
      awaitingName: false,
    });
    expect(love.engineOutput.intentId).toBe('iot_love_you');
    expect(love.suggestedExpression).toBe('love');
    expect(love.engineOutput.responseText).toMatch(/love you too/i);

    const sad = processRobotConversationTurn({
      userText: 'I am sad',
      baseIntents: DEFAULT_INTENTS,
      baseResponses: DEFAULT_RESPONSES,
      config: DEFAULT_ASSISTANT_CONFIG,
      language: 'en-IN',
      context: createInitialContext(),
      visitorName: null,
      awaitingName: false,
    });
    expect(sad.engineOutput.intentId).toBe('iot_sad_comfort');
    expect(sad.suggestedExpression).toBe('sad');
    expect(sad.visitorName).toBeNull();

    const angry = processRobotConversationTurn({
      userText: 'You are annoying',
      baseIntents: DEFAULT_INTENTS,
      baseResponses: DEFAULT_RESPONSES,
      config: DEFAULT_ASSISTANT_CONFIG,
      language: 'en-IN',
      context: createInitialContext(),
      visitorName: null,
      awaitingName: false,
    });
    expect(angry.engineOutput.intentId).toBe('iot_rude_or_angry');
    expect(angry.suggestedExpression).toBe('angry');

    const wink = processRobotConversationTurn({
      userText: 'Wink at me',
      baseIntents: DEFAULT_INTENTS,
      baseResponses: DEFAULT_RESPONSES,
      config: DEFAULT_ASSISTANT_CONFIG,
      language: 'en-IN',
      context: createInitialContext(),
      visitorName: null,
      awaitingName: false,
    });
    expect(wink.suggestedExpression).toBe('wink');

    const directExcited = processRobotConversationTurn({
      userText: 'Show excited face',
      baseIntents: DEFAULT_INTENTS,
      baseResponses: DEFAULT_RESPONSES,
      config: DEFAULT_ASSISTANT_CONFIG,
      language: 'en-IN',
      context: createInitialContext(),
      visitorName: null,
      awaitingName: false,
    });
    expect(directExcited.engineOutput.intentId).toBe('iot_show_emotion');
    expect(directExcited.suggestedExpression).toBe('excited');

    const tamilVanakkamCount = IOT_ROBOT_GREETINGS.filter(
      (g) => g.preferNaturalTamil && /வணக்கம்! Welcome to DEXUS/i.test(g.text),
    ).length;
    expect(tamilVanakkamCount).toBeGreaterThanOrEqual(5);
    expect(
      IOT_ROBOT_GREETINGS.some((g) => /hey dude/i.test(g.text)),
    ).toBe(true);
    expect(
      IOT_ROBOT_GREETINGS.some((g) => /hello! welcome to dexus/i.test(g.text)),
    ).toBe(true);
  });

  it('validates ESP32 IPv4/URL endpoints and diagnoses HTTPS mixed content accurately', () => {
    const validLan = validateAndNormalizeEsp32Endpoint('192.168.1.105', 'http:');
    expect(validLan.ok).toBe(true);
    expect(validLan.normalizedBaseUrl).toBe('http://192.168.1.105');
    expect(validLan.diagnostic?.willBlockMixedContent).toBe(false);

    const httpsToHttpLan = validateAndNormalizeEsp32Endpoint(
      '192.168.1.105',
      'https:',
    );
    expect(httpsToHttpLan.ok).toBe(true);
    expect(httpsToHttpLan.diagnostic?.willBlockMixedContent).toBe(true);

    const httpsToLocalhost = diagnoseMixedContent(
      'http://localhost:8080',
      'https:',
    );
    expect(httpsToLocalhost.willBlockMixedContent).toBe(false);

    const httpsTunnel = validateAndNormalizeEsp32Endpoint(
      'https://dexus-robot.trycloudflare.com',
      'https:',
    );
    expect(httpsTunnel.ok).toBe(true);
    expect(httpsTunnel.diagnostic?.willBlockMixedContent).toBe(false);

    const badIp = validateAndNormalizeEsp32Endpoint('999.168.1.500');
    expect(badIp.ok).toBe(false);
    expect(badIp.errorMessage).toBeTruthy();

    const empty = validateAndNormalizeEsp32Endpoint('   ');
    expect(empty.ok).toBe(false);
  });

  it('posts White OLED expression commands and parses OLED telemetry', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        deviceName: 'DEXUS-ESP32',
        firmwareVersion: '1.1.0',
        ip: '192.168.1.105',
        sensorActive: true,
        personDetected: false,
        gpio: { trigPin: 5, echoPin: 18 },
        oled: {
          available: true,
          address: '0x3C',
          sdaPin: 21,
          sclPin: 22,
          expression: 'happy',
        },
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    try {
      const snapshot = await setEsp32OledExpression(
        'http://192.168.1.105',
        { expression: 'happy', durationMs: 3500, label: 'HAPPY' },
        2000,
        null,
      );
      expect(mockFetch).toHaveBeenCalledWith(
        'http://192.168.1.105/api/expression',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            expression: 'happy',
            durationMs: 3500,
            label: 'HAPPY',
          }),
        }),
      );
      expect(snapshot.oled).toEqual({
        available: true,
        address: '0x3C',
        sdaPin: 21,
        sclPin: 22,
        expression: 'happy',
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
