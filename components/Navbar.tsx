'use client';

import React from 'react';
import { AppLanguage } from '../lib/types';
import { Volume2, VolumeX, Store, RotateCcw } from 'lucide-react';

interface NavbarProps {
  currentLanguage: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onResetData: () => void;
  activeView: 'dashboard' | 'voice' | 'orders';
  onNavigate: (view: 'dashboard' | 'voice' | 'orders') => void;
  pendingCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLanguage,
  onLanguageChange,
  isMuted,
  onToggleMute,
  onResetData,
  activeView,
  onNavigate,
  pendingCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-amber-200/60 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 py-2.5 sm:px-6 flex items-center justify-between gap-2">
        {/* Brand */}
        <button
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left group focus:outline-hidden"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-stone-900">
                Dukaan<span className="text-orange-600">Bol</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 border border-orange-200">
                Bharat
              </span>
            </div>
            <p className="text-[11px] text-stone-500 font-medium hidden sm:block">
              Voice-First Order Management for Kirana Shops
            </p>
          </div>
        </button>

        {/* Center Navigation for Desktop */}
        <nav className="hidden md:flex items-center gap-1 bg-stone-100/80 p-1 rounded-xl border border-stone-200/80">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              activeView === 'dashboard'
                ? 'bg-white text-orange-600 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => onNavigate('voice')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
              activeView === 'voice'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span>🎙️</span>
            <span>Speak Order</span>
          </button>
          <button
            onClick={() => onNavigate('orders')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
              activeView === 'orders'
                ? 'bg-white text-orange-600 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span>Orders Book</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-xs font-bold bg-amber-500 text-white">
                {pendingCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right Tools: Language, Mute, Demo Reset */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <div className="relative">
            <select
              value={currentLanguage}
              onChange={e => onLanguageChange(e.target.value as AppLanguage)}
              className="bg-stone-50 border border-stone-300 text-stone-800 text-xs sm:text-sm font-semibold rounded-lg px-2.5 py-1.5 pr-6 cursor-pointer hover:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
              aria-label="Select Voice Language"
            >
              <option value="kn">ಕನ್ನಡ / Kanglish</option>
              <option value="hi">हिंदी / Hinglish</option>
              <option value="en">English (India)</option>
            </select>
          </div>

          {/* Spoken Audio Feedback Toggle */}
          <button
            onClick={onToggleMute}
            className={`p-2 rounded-lg border transition-colors ${
              isMuted
                ? 'bg-stone-100 border-stone-200 text-stone-400 hover:text-stone-600'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
            }`}
            title={isMuted ? 'Voice responses muted (Click to unmute)' : 'Voice responses active (Click to mute)'}
            aria-label="Toggle Voice Audio Output"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Reset Demo Data Button */}
          <button
            onClick={onResetData}
            className="hidden lg:flex items-center gap-1 text-xs text-stone-500 hover:text-orange-700 border border-stone-200 hover:border-orange-300 px-2.5 py-1.5 rounded-lg bg-stone-50 hover:bg-orange-50/50 transition-colors"
            title="Reset to default sample orders for testing"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
};
