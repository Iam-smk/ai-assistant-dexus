import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getSpeechRecognitionConstructor,
  isSpeechRecognitionSupported,
  mapSpeechErrorToMessage,
  verifyMicrophoneAvailable,
  type SpeechRecognitionInstanceLike,
} from '../services/speechRecognition';
import type { SupportedLanguage } from '../types/assistant';

export interface UseSpeechRecognitionOptions {
  language: SupportedLanguage;
  onFinalTranscript: (transcript: string) => void;
}

export function useSpeechRecognition({
  language,
  onFinalTranscript,
}: UseSpeechRecognitionOptions) {
  const [isSupported] = useState<boolean>(() => isSpeechRecognitionSupported());
  const [isListening, setIsListening] = useState<boolean>(false);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const isStartingRef = useRef<boolean>(false);
  const timeoutRef = useRef<number | null>(null);
  const finalCallbackRef = useRef(onFinalTranscript);
  const latestInterimRef = useRef<string>('');
  const receivedFinalRef = useRef<boolean>(false);

  useEffect(() => {
    finalCallbackRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    clearTimer();
    isStartingRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already ended
      }
    }
  }, [clearTimer]);

  const startListening = useCallback(async () => {
    if (!isSupported) {
      setError(
        'Speech recognition is not supported in this browser. Please use Chrome or Edge, or type your message below.',
      );
      return;
    }

    if (isListening || isStartingRef.current) {
      return;
    }

    isStartingRef.current = true;
    setError(null);
    setInterimTranscript('');
    latestInterimRef.current = '';
    receivedFinalRef.current = false;

    const micCheck = await verifyMicrophoneAvailable();
    if (!micCheck.ok) {
      isStartingRef.current = false;
      setError(micCheck.errorMessage ?? 'Microphone unavailable.');
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      isStartingRef.current = false;
      setError('Speech recognition API is unavailable.');
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = language;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        isStartingRef.current = false;
        setIsListening(true);
        clearTimer();
        timeoutRef.current = window.setTimeout(() => {
          if (recognitionRef.current === recognition) {
            try {
              recognition.stop();
            } catch {
              // Ignore
            }
            if (!receivedFinalRef.current && !latestInterimRef.current.trim()) {
              setError(
                'Listening timed out because no speech was detected. Please try again.',
              );
            }
          }
        }, 12000);
      };

      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const transcript = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalText += transcript;
          } else {
            interim += transcript;
          }
        }

        if (interim) {
          latestInterimRef.current = interim;
          setInterimTranscript(interim);
        }

        if (finalText.trim()) {
          receivedFinalRef.current = true;
          latestInterimRef.current = '';
          setInterimTranscript('');
          clearTimer();
          finalCallbackRef.current(finalText.trim());
        }
      };

      recognition.onerror = (event) => {
        clearTimer();
        isStartingRef.current = false;
        setIsListening(false);
        setInterimTranscript('');
        if (event.error !== 'aborted') {
          setError(mapSpeechErrorToMessage(event.error));
        }
      };

      recognition.onend = () => {
        clearTimer();
        isStartingRef.current = false;
        setIsListening(false);
        const leftover = latestInterimRef.current.trim();
        latestInterimRef.current = '';
        setInterimTranscript('');
        if (!receivedFinalRef.current && leftover) {
          receivedFinalRef.current = true;
          finalCallbackRef.current(leftover);
        }
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      clearTimer();
      isStartingRef.current = false;
      setIsListening(false);
      setError('Unable to start speech recognition. Please try again.');
    }
  }, [clearTimer, isListening, isSupported, language]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      clearTimer();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
        recognitionRef.current = null;
      }
    };
  }, [clearTimer]);

  return {
    isSupported,
    isListening,
    interimTranscript,
    error,
    startListening,
    stopListening,
    clearError,
  };
}
