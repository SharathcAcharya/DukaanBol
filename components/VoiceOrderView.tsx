'use client';

import React, { useState, useMemo } from 'react';
import { AppLanguage, VoiceParseResult } from '../lib/types';
import { LANGUAGE_CONFIGS } from '../lib/languageConfig';
import { parseVoiceInput } from '../lib/voiceParser';
import { parseVoiceInputHybrid } from '../lib/voiceParserService';
import {
  Mic,
  MicOff,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Pencil,
  ArrowRight,
  Sparkles,
  Info,
  Loader2,
} from 'lucide-react';
import { DemoPresetDrawer } from './DemoPresetDrawer';

interface VoiceOrderViewProps {
  currentLanguage: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  isListening: boolean;
  isSpeechSupported: boolean;
  isDemoInput: boolean;
  transcript: string;
  interimTranscript: string;
  errorMessage: string | null;
  onStartListening: () => void;
  onStopListening: () => void;
  onResetTranscript: () => void;
  onTranscriptChange: (text: string) => void;
  onConfirmOrderSetup: (result: VoiceParseResult, isAiEnhanced?: boolean) => void;
  onExecuteCommand: (result: VoiceParseResult) => void;
  onSpeak: (text: string, lang?: AppLanguage) => void;
  onSelectPreset: (text: string, lang: AppLanguage) => void;
  onOpenManualModal: () => void;
}

export const VoiceOrderView: React.FC<VoiceOrderViewProps> = ({
  currentLanguage,
  onLanguageChange,
  isListening,
  isSpeechSupported,
  isDemoInput,
  transcript,
  interimTranscript,
  errorMessage,
  onStartListening,
  onStopListening,
  onResetTranscript,
  onTranscriptChange,
  onConfirmOrderSetup,
  onExecuteCommand,
  onSpeak,
  onSelectPreset,
  onOpenManualModal,
}) => {
  const [isEditingTranscript, setIsEditingTranscript] = useState<boolean>(false);
  const [editText, setEditText] = useState<string>('');
  const [isParsingAi, setIsParsingAi] = useState<boolean>(false);

  const langConfig = LANGUAGE_CONFIGS[currentLanguage] || LANGUAGE_CONFIGS.en;
  const activeTranscript = transcript || interimTranscript;

  // Real-time local parse preview computed directly during typing / streaming
  const parsePreview = useMemo<VoiceParseResult | null>(() => {
    if (!activeTranscript.trim()) return null;
    return parseVoiceInput(activeTranscript, currentLanguage);
  }, [activeTranscript, currentLanguage]);

  const handleToggleMic = () => {
    if (isListening) {
      onStopListening();
    } else {
      onStartListening();
      onSpeak(langConfig.listeningPrompt, currentLanguage);
    }
  };

  const handleProcessOrder = async () => {
    onStopListening();
    const textToProcess = isEditingTranscript ? editText : activeTranscript;
    if (!textToProcess.trim()) return;

    setIsParsingAi(true);

    try {
      // Use hybrid parser (Gemini API with instant local fallback)
      const { result, isAiEnhanced } = await parseVoiceInputHybrid(textToProcess, currentLanguage);

      if (result.intent !== 'create_order') {
        onExecuteCommand(result);
      } else {
        onConfirmOrderSetup(result, isAiEnhanced);
      }
    } catch (err) {
      console.warn('Hybrid parsing failed, using direct local parser:', err);
      const localResult = parseVoiceInput(textToProcess, currentLanguage);
      if (localResult.intent !== 'create_order') {
        onExecuteCommand(localResult);
      } else {
        onConfirmOrderSetup(localResult, false);
      }
    } finally {
      setIsParsingAi(false);
    }
  };

  const handleStartEditing = () => {
    setEditText(activeTranscript);
    setIsEditingTranscript(true);
    if (isListening) onStopListening();
  };

  const handleSaveEdit = () => {
    onTranscriptChange(editText);
    setIsEditingTranscript(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header card with language selection */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 flex items-center gap-2">
              <span>🎙️</span>
              <span>Voice Order Studio</span>
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" />
              <span>Gemini AI Ready</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 font-medium">
            Tap the microphone and speak naturally. DukaanBol will extract customer, items, and quantities.
          </p>
        </div>

        {/* Language selector chips */}
        <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl self-start sm:self-auto">
          {(['kn', 'hi', 'en'] as AppLanguage[]).map(l => (
            <button
              key={l}
              onClick={() => onLanguageChange(l)}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                currentLanguage === l
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {LANGUAGE_CONFIGS[l].nativeLabel.split(' / ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Browser Speech Compatibility Warning Banner */}
      {!isSpeechSupported && (
        <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-amber-950">
          <div className="flex items-start gap-2.5">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Web Speech API Notice</p>
              <p className="text-xs text-amber-800">
                Your browser does not natively support continuous speech recognition (recommended: Google Chrome or Microsoft Edge).
                You can test full parsing with the <strong>Judge Demo Presets</strong> below or use <strong>Manual Entry</strong>.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenManualModal}
            className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl self-start sm:self-center shrink-0 shadow-xs"
          >
            Open Manual Entry
          </button>
        </div>
      )}

      {/* Main Microphone Stage */}
      <div className="bg-gradient-to-b from-white to-amber-50/40 border border-stone-200 rounded-3xl p-6 sm:p-8 text-center shadow-xs relative overflow-hidden">
        {/* Status prompt */}
        <div className="mb-6">
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
              isListening
                ? 'bg-orange-600 text-white animate-pulse shadow-md shadow-orange-600/30'
                : 'bg-stone-100 text-stone-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-white' : 'bg-stone-400'}`} />
            <span>
              {isListening
                ? 'I am listening... Speak now'
                : isSpeechSupported
                ? 'Tap microphone to speak'
                : 'Microphone inactive (Use Demo or Manual)'}
            </span>
          </div>
          <p className="text-stone-600 text-xs sm:text-sm mt-2 max-w-md mx-auto">
            {langConfig.listeningPrompt}
          </p>
        </div>

        {/* Big Central Mic Button */}
        <div className="relative inline-flex items-center justify-center my-2">
          {isListening && (
            <div className="absolute inset-0 rounded-full bg-orange-500/20 animate-ping pointer-events-none scale-125" />
          )}

          <button
            onClick={handleToggleMic}
            disabled={!isSpeechSupported}
            className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all shadow-xl active:scale-95 focus:outline-hidden disabled:opacity-50 disabled:cursor-not-allowed ${
              isListening
                ? 'bg-gradient-to-br from-orange-600 to-red-600 text-white ring-8 ring-orange-200 shadow-orange-500/40'
                : 'bg-gradient-to-br from-amber-500 to-orange-600 text-white hover:scale-105 shadow-orange-500/30'
            }`}
            aria-label={isListening ? 'Stop Listening' : 'Start Listening'}
          >
            {isListening ? (
              <>
                <MicOff className="w-10 h-10 mb-1" />
                <span className="text-[11px] font-extrabold tracking-wider uppercase">Tap to Stop</span>
              </>
            ) : (
              <>
                <Mic className="w-11 h-11 mb-1 animate-bounce" />
                <span className="text-[11px] font-extrabold tracking-wider uppercase">Tap to Speak</span>
              </>
            )}
          </button>
        </div>

        {/* Error message / Permission help */}
        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center justify-center gap-2 max-w-md mx-auto">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Live Transcript Display Box */}
        <div className="mt-6 text-left">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                Recognized Speech Transcript
              </span>
              {activeTranscript && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    isDemoInput
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : isListening
                      ? 'bg-red-100 text-red-800 border-red-300 animate-pulse'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  }`}
                >
                  {isDemoInput
                    ? 'Simulated Demo Input (Preset)'
                    : isListening
                    ? 'Live Audio...'
                    : 'Live Microphone Audio'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {activeTranscript && !isEditingTranscript && (
                <button
                  onClick={handleStartEditing}
                  className="text-xs font-semibold text-stone-600 hover:text-stone-900 flex items-center gap-1 bg-stone-100 hover:bg-stone-200 px-2 py-0.5 rounded-md"
                >
                  <Pencil className="w-3 h-3" />
                  <span>Edit</span>
                </button>
              )}
              {activeTranscript && (
                <button
                  onClick={onResetTranscript}
                  className="text-xs font-semibold text-stone-500 hover:text-red-600 flex items-center gap-1 px-1.5 py-0.5 rounded-md"
                  title="Clear transcript"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {isEditingTranscript ? (
            <div className="space-y-2">
              <textarea
                value={editText}
                onChange={e => setEditText(e.target.value)}
                rows={3}
                className="w-full p-3 bg-white border-2 border-orange-400 rounded-xl font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                placeholder="Correct any misheard words here..."
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setIsEditingTranscript(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-3 py-1.5 text-xs font-bold bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                >
                  Save Corrections
                </button>
              </div>
            </div>
          ) : (
            <div
              className={`p-4 rounded-2xl min-h-[70px] border transition-colors ${
                activeTranscript
                  ? 'bg-white border-amber-300 text-stone-900 font-medium text-base shadow-xs'
                  : 'bg-stone-50 border-stone-200 text-stone-400 text-sm italic'
              }`}
            >
              {activeTranscript ? (
                <div>
                  <span>{transcript}</span>
                  {interimTranscript && (
                    <span className="text-orange-600 italic"> {interimTranscript}</span>
                  )}
                </div>
              ) : (
                <span>Speak customer order or click a demo preset below...</span>
              )}
            </div>
          )}
        </div>

        {/* Real-time Extraction Preview */}
        {parsePreview && activeTranscript.trim() && (
          <div className="mt-4 p-4 bg-orange-50/60 border border-orange-200 rounded-2xl text-left">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-orange-900 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                <span>Extracted Details Preview</span>
              </span>
              <span className="text-[11px] font-bold text-stone-600">
                Customer: <strong className="text-stone-900">{parsePreview.customerName || '(Name Missing)'}</strong>
              </span>
            </div>

            {/* Items tags */}
            {parsePreview.items.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {parsePreview.items.map((it, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 bg-white border border-orange-300 text-stone-800 text-xs px-2.5 py-1 rounded-lg font-semibold shadow-2xs"
                  >
                    <span>🛒</span>
                    <span>
                      {it.name}: {it.quantity} {it.unit}
                    </span>
                    <span className="text-stone-500 font-normal">
                      (Sample Est: ₹{it.totalPrice || it.pricePerUnit! * it.quantity})
                    </span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500 italic mb-2">No items detected yet.</p>
            )}

            {/* Clarification warning if fields missing */}
            {parsePreview.missingFields.length > 0 && (
              <div className="mt-2 text-xs text-amber-900 bg-amber-100/70 p-2 rounded-lg flex items-center gap-1.5 font-medium">
                <HelpCircle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{parsePreview.clarificationQuestion}</span>
              </div>
            )}
          </div>
        )}

        {/* Proceed to Confirmation CTA */}
        {activeTranscript.trim() && (
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              onClick={handleProcessOrder}
              disabled={isParsingAi}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-75 active:scale-95 text-white font-extrabold px-6 py-3.5 rounded-2xl shadow-lg shadow-emerald-600/20 flex items-center gap-2 text-sm sm:text-base transition-all group"
            >
              {isParsingAi ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Parsing with Gemini AI...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Review & Confirm Order</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Demo Presets Drawer */}
      <DemoPresetDrawer onSelectPreset={onSelectPreset} />
    </div>
  );
};
