'use client';

import { useSyncExternalStore } from 'react';
import { AppLanguage } from './types';

const emptySubscribe = () => () => {};

/**
 * Returns true only after hydration has completed on the client.
 * Server and initial hydration pass always return false.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

/* -------------------------------------------------------------
 * 1. Language Preference Store (LocalStorage Reactive Sync)
 * ----------------------------------------------------------- */
const languageListeners = new Set<() => void>();

export function subscribeLanguage(listener: () => void): () => void {
  languageListeners.add(listener);
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', listener);
  }
  return () => {
    languageListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', listener);
    }
  };
}

export function getLanguageSnapshot(): AppLanguage {
  if (typeof window === 'undefined') return 'kn';
  try {
    const saved = localStorage.getItem('dukaanbol_language') as AppLanguage;
    if (saved && (saved === 'kn' || saved === 'hi' || saved === 'en')) {
      return saved;
    }
  } catch {}
  return 'kn';
}

export function getServerLanguageSnapshot(): AppLanguage {
  return 'kn';
}

export function setStoredLanguage(lang: AppLanguage): void {
  try {
    localStorage.setItem('dukaanbol_language', lang);
  } catch {}
  languageListeners.forEach(fn => fn());
}

export function useStoredLanguage(): [AppLanguage, (lang: AppLanguage) => void] {
  const lang = useSyncExternalStore(
    subscribeLanguage,
    getLanguageSnapshot,
    getServerLanguageSnapshot
  );
  return [lang, setStoredLanguage];
}

/* -------------------------------------------------------------
 * 2. Audio Muted Store (LocalStorage Reactive Sync)
 * ----------------------------------------------------------- */
const muteListeners = new Set<() => void>();

export function subscribeMute(listener: () => void): () => void {
  muteListeners.add(listener);
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', listener);
  }
  return () => {
    muteListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', listener);
    }
  };
}

export function getMuteSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = localStorage.getItem('dukaanbol_muted');
    return saved === 'true';
  } catch {
    return false;
  }
}

export function getServerMuteSnapshot(): boolean {
  return false;
}

export function setStoredMuted(muted: boolean): void {
  try {
    localStorage.setItem('dukaanbol_muted', String(muted));
  } catch {}
  muteListeners.forEach(fn => fn());
}
