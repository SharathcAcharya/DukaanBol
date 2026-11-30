'use client';

import React from 'react';
import { Sparkles, Play } from 'lucide-react';
import { AppLanguage } from '../lib/types';

interface DemoPresetDrawerProps {
  onSelectPreset: (transcript: string, lang: AppLanguage) => void;
}

export const DemoPresetDrawer: React.FC<DemoPresetDrawerProps> = ({ onSelectPreset }) => {
  const presets = [
    {
      title: 'Kanglish Order (Scaler / Wispr Benchmark)',
      transcript: 'Ramesh ge two kilos rice and one litre coconut oil add maadu.',
      lang: 'kn' as AppLanguage,
      badge: 'Kannada + English',
      description: 'Official test phrase from problem specification.',
    },
    {
      title: 'Kannada Multi-Item (Sakkare & Haalu)',
      transcript: 'Suresh ge eradu kilo sakkare mathu ondu packet nandini haalu haaku.',
      lang: 'kn' as AppLanguage,
      badge: 'Pure Kannada',
      description: 'Sugar and Nandini milk with local number words.',
    },
    {
      title: 'Hindi Staples & Cooking Oil',
      transcript: 'Ramesh ke liye 2 kilo chawal aur 1 litre nariyal tel add karo.',
      lang: 'hi' as AppLanguage,
      badge: 'Hindi / Hinglish',
      description: 'Chawal and Nariyal tel with Hindi syntax.',
    },
    {
      title: 'English Multi-Item Ration',
      transcript: 'Add 5 kg atta, 2 litres sunflower oil, and half kg toor dal for Priya.',
      lang: 'en' as AppLanguage,
      badge: 'Indian English',
      description: 'Atta, oil and dal with fractions (half kg).',
    },
    {
      title: 'Voice Query Command',
      transcript: 'How many pending orders are there?',
      lang: 'en' as AppLanguage,
      badge: 'Inquiry Command',
      description: 'Audio inquiry to audit pending store orders.',
    },
    {
      title: 'Voice Status Update Command',
      transcript: 'Mark Ramesh order as completed.',
      lang: 'en' as AppLanguage,
      badge: 'Action Command',
      description: 'Hands-free voice action to mark order completed.',
    },
  ];

  return (
    <div className="bg-amber-50/70 border border-amber-200/90 rounded-2xl p-3.5 sm:p-4 text-stone-800 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500 text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
              <span>Quick Demo & Evaluation Mode</span>
              <span className="text-[10px] font-bold uppercase bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                For Judges
              </span>
            </h3>
            <p className="text-xs text-amber-800/90">
              Click any sample phrase below to test parsing and full audio confirmation instantly without microphone access.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {presets.map((preset, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPreset(preset.transcript, preset.lang)}
            className="text-left bg-white hover:bg-orange-50/60 border border-amber-200 hover:border-orange-300 rounded-xl p-2.5 transition-all shadow-xs hover:shadow-sm group focus:outline-hidden focus:ring-2 focus:ring-orange-500"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[11px] font-bold text-stone-800 group-hover:text-orange-600 transition-colors">
                {preset.title}
              </span>
              <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 border border-stone-200">
                {preset.badge}
              </span>
            </div>
            <p className="text-xs font-mono text-stone-700 bg-stone-50 p-1.5 rounded border border-stone-200/60 line-clamp-2">
              &quot;{preset.transcript}&quot;
            </p>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-stone-500">
              <span className="truncate">{preset.description}</span>
              <span className="flex items-center gap-0.5 text-orange-600 font-bold group-hover:translate-x-0.5 transition-transform shrink-0">
                <Play className="w-2.5 h-2.5 fill-current" />
                <span>Test</span>
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
