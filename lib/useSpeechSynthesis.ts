'use client';

import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from 'react';
import { AppLanguage } from './types';
import { LANGUAGE_CONFIGS } from './languageConfig';
import {
  subscribeMute,
  getMuteSnapshot,
  getServerMuteSnapshot,
  setStoredMuted,
} from './hydrationHooks';

const emptySubscribe = () => () => {};

export interface UseSpeechSynthesisReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  isMuted: boolean;
  toggleMute: () => void;
  speak: (text: string, lang?: AppLanguage) => void;
  stop: () => void;
}

export function useSpeechSynthesis(): UseSpeechSynthesisReturn {
  const isSupported = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
    () => false
  );
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const isMuted = useSyncExternalStore(
    subscribeMute,
    getMuteSnapshot,
    getServerMuteSnapshot
  );
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const updateVoices = () => {
        voicesRef.current = window.speechSynthesis.getVoices();
      };

      updateVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    const current = getMuteSnapshot();
    const next = !current;
    setStoredMuted(next);
    if (next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const speak = useCallback(
    (text: string, lang: AppLanguage = 'en') => {
      if (isMuted || !text.trim() || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }

      try {
        // Cancel any pending speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        const targetLocale = LANGUAGE_CONFIGS[lang]?.speechCode || 'en-IN';
        utterance.lang = targetLocale;
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        // Try to match appropriate voice if available
        const voices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
        const matchedVoice =
          voices.find(v => v.lang === targetLocale) ||
          voices.find(v => v.lang.startsWith(targetLocale.slice(0, 2))) ||
          voices.find(v => v.lang.includes('IN') || v.name.includes('India')) ||
          voices.find(v => v.lang.startsWith('en'));

        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = (e) => {
          if (e.error !== 'interrupted' && e.error !== 'canceled') {
            console.warn('SpeechSynthesis error:', e.error);
          }
          setIsSpeaking(false);
        };

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('SpeechSynthesis invocation failed:', err);
        setIsSpeaking(false);
      }
    },
    [isMuted]
  );

  return {
    isSupported,
    isSpeaking,
    isMuted,
    toggleMute,
    speak,
    stop,
  };
}
