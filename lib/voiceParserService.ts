import { AppLanguage, VoiceParseResult } from './types';
import { parseVoiceInput, getCustomPriceCatalog } from './voiceParser';

export interface HybridParseResponse {
  result: VoiceParseResult;
  engine: 'gemini' | 'local';
  model?: string;
  isAiEnhanced: boolean;
}

/**
 * Parses Kirana voice transcripts with Google Gemini when configured,
 * seamlessly falling back to the local parser if Gemini is disabled,
 * unreachable, times out, or encounters errors.
 */
export async function parseVoiceInputHybrid(
  transcript: string,
  language: AppLanguage = 'kn',
  customPrices?: Record<string, number>
): Promise<HybridParseResponse> {
  const cleanTranscript = transcript.trim();
  if (!cleanTranscript) {
    return {
      result: parseVoiceInput('', language),
      engine: 'local',
      isAiEnhanced: false,
    };
  }

  // When running in server-side or test environments without window context, use direct local parser
  if (typeof window === 'undefined') {
    return {
      result: parseVoiceInput(cleanTranscript, language),
      engine: 'local',
      isAiEnhanced: false,
    };
  }

  const prices = customPrices || getCustomPriceCatalog();

  try {
    // 6-second timeout controller so voice order UX never hangs in slow connectivity
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch('/api/gemini/parse-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript: cleanTranscript,
        language,
        customPrices: prices,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();

      // If Gemini succeeded and returned valid result
      if (data.status === 'success' && data.result) {
        return {
          result: data.result,
          engine: 'gemini',
          model: data.model,
          isAiEnhanced: true,
        };
      }

      // If Gemini is disabled (no API key configured) or returned a fallback request
      if (data.fallback) {
        console.info('Gemini API disabled or fallback requested:', data.message || data.error);
      }
    }
  } catch (err: unknown) {
    // Network error, abort timeout, or offline: fall back safely
    console.warn('Gemini request failed, falling back to local Kirana parser:', err);
  }

  // Safe fallback: local deterministic Kirana NLP parser
  const localResult = parseVoiceInput(cleanTranscript, language);
  return {
    result: localResult,
    engine: 'local',
    isAiEnhanced: false,
  };
}
