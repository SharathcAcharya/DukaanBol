'use client';

import { useState, useRef, useCallback, useSyncExternalStore } from 'react';
import { AppLanguage } from './types';
import { LANGUAGE_CONFIGS } from './languageConfig';

const emptySubscribe = () => () => {};

// Define Web Speech API types for TypeScript
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface IWindow extends Window {
  SpeechRecognition?: new () => BrowserSpeechRecognition;
  webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
}

export type SpeechStatus = 'idle' | 'listening' | 'processing' | 'error';

export interface UseSpeechRecognitionReturn {
  isSupported: boolean;
  status: SpeechStatus;
  transcript: string;
  interimTranscript: string;
  errorMessage: string | null;
  startListening: (lang?: AppLanguage) => void;
  stopListening: () => void;
  resetTranscript: () => void;
  setTranscriptManual: (text: string) => void;
}

function checkSpeechSupport(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as IWindow;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function useSpeechRecognition(defaultLang: AppLanguage = 'en'): UseSpeechRecognitionReturn {
  const isSupported = useSyncExternalStore(
    emptySubscribe,
    () => checkSpeechSupport(),
    () => false
  );
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const isManuallyStoppedRef = useRef<boolean>(false);

  const startListening = useCallback(
    (lang: AppLanguage = defaultLang) => {
      setErrorMessage(null);
      isManuallyStoppedRef.current = false;

      if (typeof window === 'undefined') return;
      const win = window as unknown as IWindow;
      const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;

      if (!SpeechRecognitionClass) {
        setStatus('error');
        setErrorMessage('Speech recognition is not supported in this browser. Please use manual entry or demo mode.');
        return;
      }

      try {
        if (recognitionRef.current) {
          try {
            recognitionRef.current.abort();
          } catch {}
        }

        const recognition = new SpeechRecognitionClass();
        recognitionRef.current = recognition;

        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        // Set dialect from language configuration
        const targetLocale = LANGUAGE_CONFIGS[lang]?.speechCode || 'en-IN';
        recognition.lang = targetLocale;

        recognition.onstart = () => {
          setStatus('listening');
          setErrorMessage(null);
        };

        recognition.onresult = (event: SpeechRecognitionEventLike) => {
          let currentInterim = '';
          let finalChunk = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const text = res[0].transcript;
            if (res.isFinal) {
              finalChunk += ' ' + text;
            } else {
              currentInterim += text;
            }
          }

          if (finalChunk.trim()) {
            setTranscript(prev => (prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()));
          }
          setInterimTranscript(currentInterim);
        };

        recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
          if (event.error === 'no-speech') {
            // Non-fatal, waiting for speech
            return;
          }

          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setStatus('error');
            setErrorMessage(
              'Microphone access was denied. Please allow microphone permissions in your browser or use manual entry.'
            );
            return;
          }

          if (event.error === 'network') {
            setStatus('error');
            setErrorMessage(
              'Browser speech recognition service network error. You can use manual entry or demo presets.'
            );
            return;
          }

          setStatus('error');
          setErrorMessage(`Speech recognition error: ${event.error}. You can use manual entry.`);
        };

        recognition.onend = () => {
          if (!isManuallyStoppedRef.current) {
            setStatus('idle');
          }
        };

        recognition.start();
      } catch (err: unknown) {
        console.error('Error starting speech recognition:', err);
        setStatus('error');
        setErrorMessage(
          'Failed to start microphone. Please check browser permissions or use manual entry.'
        );
      }
    },
    [defaultLang]
  );

  const stopListening = useCallback(() => {
    isManuallyStoppedRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setStatus('idle');
    setInterimTranscript('');
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setErrorMessage(null);
  }, []);

  const setTranscriptManual = useCallback((text: string) => {
    setTranscript(text);
    setInterimTranscript('');
  }, []);

  return {
    isSupported,
    status,
    transcript,
    interimTranscript,
    errorMessage,
    startListening,
    stopListening,
    resetTranscript,
    setTranscriptManual,
  };
}
