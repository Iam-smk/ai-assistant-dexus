import { useCallback, useEffect, useState } from 'react';
import {
  getAvailableVoices,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../services/speechSynthesis';
import type { BrowserSpeechVoiceInfo, VoiceSettings } from '../types/assistant';

export function useSpeechSynthesis() {
  const [isSupported] = useState<boolean>(() => isSpeechSynthesisSupported());
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [availableVoices, setAvailableVoices] = useState<
    BrowserSpeechVoiceInfo[]
  >(() => getAvailableVoices());
  const [speechError, setSpeechError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupported) return;

    const refreshVoices = () => {
      setAvailableVoices(getAvailableVoices());
    };

    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);

    return () => {
      window.speechSynthesis.removeEventListener?.(
        'voiceschanged',
        refreshVoices,
      );
      stopSpeaking();
    };
  }, [isSupported]);

  const speak = useCallback(
    (text: string, settings: VoiceSettings, onComplete?: () => void) => {
      if (!isSupported || settings.muted || !settings.autoSpeak) {
        setIsSpeaking(false);
        onComplete?.();
        return;
      }

      setSpeechError(null);
      speakText(text, settings, {
        onStart: () => {
          setIsSpeaking(true);
        },
        onEnd: () => {
          setIsSpeaking(false);
          onComplete?.();
        },
        onError: (reason) => {
          setIsSpeaking(false);
          if (reason === 'not-allowed') {
            setSpeechError(
              'Browser blocked automatic audio playback. Click "Speak Welcome" or interact with the page to enable voice.',
            );
          } else {
            setSpeechError(
              'Voice playback could not complete, but the text response is displayed.',
            );
          }
          onComplete?.();
        },
      });
    },
    [isSupported],
  );

  const speakForce = useCallback(
    (text: string, settings: VoiceSettings, onComplete?: () => void) => {
      if (!isSupported || settings.muted) {
        setIsSpeaking(false);
        onComplete?.();
        return;
      }

      setSpeechError(null);
      speakText(text, settings, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => {
          setIsSpeaking(false);
          onComplete?.();
        },
        onError: () => {
          setIsSpeaking(false);
          onComplete?.();
        },
      });
    },
    [isSupported],
  );

  const stop = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
  }, []);

  const clearSpeechError = useCallback(() => {
    setSpeechError(null);
  }, []);

  return {
    isSupported,
    isSpeaking,
    availableVoices,
    speechError,
    speak,
    speakForce,
    stop,
    clearSpeechError,
  };
}
