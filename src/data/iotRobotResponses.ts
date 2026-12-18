import type { ResponseEntry } from '../types/conversation';

export const IOT_ROBOT_RESPONSES: ResponseEntry[] = [
  {
    id: 'resp_iot_intro_name_1',
    intentId: 'iot_introduce_name',
    language: 'en-IN',
    variation: 'name_1',
    text: 'Hey {{visitorName}}! Nice to meet you. Welcome to DEXUS. How can I help you today?',
  },
  {
    id: 'resp_iot_intro_name_2',
    intentId: 'iot_introduce_name',
    language: 'en-IN',
    variation: 'name_2',
    text: 'Nice to meet you, {{visitorName}}! Feel free to ask me about DEXUS 2K26 events, registration, or just chat with me.',
  },
  {
    id: 'resp_iot_remember_name_1',
    intentId: 'iot_remembered_name',
    language: 'en-IN',
    variation: 'remember_1',
    text: 'Of course! Your name is {{visitorName}}. Good to have you visiting DEXUS!',
  },
  {
    id: 'resp_iot_what_doing_1',
    intentId: 'iot_what_doing',
    language: 'en-IN',
    variation: 'doing_1',
    text: "I'm here waiting to meet new people! My ultrasonic eye scans for visitors so I can greet them and guide them through DEXUS.",
  },
  {
    id: 'resp_iot_what_doing_2',
    intentId: 'iot_what_doing',
    language: 'en-IN',
    variation: 'doing_2',
    text: 'I am standing guard with my ultrasonic sensor, welcoming visitors and answering questions using deterministic voice rules!',
  },
  {
    id: 'resp_iot_identity_1',
    intentId: 'iot_robot_identity',
    language: 'en-IN',
    variation: 'robot_id_1',
    text: "I'm DEXUS, a physical rule-based interactive robot! I use an ESP32 and ultrasonic sensor to detect visitors, and browser speech plus deterministic rules to talk with you.",
  },
  {
    id: 'resp_iot_capabilities_1',
    intentId: 'iot_robot_capabilities',
    language: 'en-IN',
    variation: 'robot_cap_1',
    text: 'I can detect approaching people using my ultrasonic eye, greet them automatically, remember your name during our chat, share DEXUS 2K26 event and registration details, tell jokes, and check the time or date!',
  },
  {
    id: 'resp_iot_stop_1',
    intentId: 'iot_stop_speaking',
    language: 'en-IN',
    variation: 'stop_1',
    text: 'Okay, stopping speech output now.',
  },
  {
    id: 'resp_iot_fun_1',
    intentId: 'iot_fun_interaction',
    language: 'en-IN',
    variation: 'fun_1',
    text: 'I detect distance in centimeters with my ultrasonic eye rather than cameras—no video is recorded, and I am always happy to be your friendly DEXUS robot guide!',
  },
  {
    id: 'resp_iot_fun_2',
    intentId: 'iot_fun_interaction',
    language: 'en-IN',
    variation: 'fun_2',
    text: 'As a hardware-powered rule-based robot, I prefer waving my ultrasonic radar over dancing—ask me for a joke or DEXUS 2K26 details anytime!',
  },
];
