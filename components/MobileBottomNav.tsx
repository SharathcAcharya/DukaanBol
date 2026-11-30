'use client';

import React from 'react';
import { LayoutDashboard, Mic, ClipboardList } from 'lucide-react';

interface MobileBottomNavProps {
  activeView: 'dashboard' | 'voice' | 'orders';
  onNavigate: (view: 'dashboard' | 'voice' | 'orders') => void;
  pendingCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  onNavigate,
  pendingCount,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/80 px-4 py-1.5 shadow-lg">
      <div className="max-w-md mx-auto grid grid-cols-3 gap-1">
        {/* Dashboard */}
        <button
          onClick={() => onNavigate('dashboard')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
            activeView === 'dashboard'
              ? 'text-orange-600 font-bold'
              : 'text-stone-500 hover:text-stone-800 font-medium'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span className="text-[11px]">Dashboard</span>
        </button>

        {/* Big Mic Button in Center */}
        <button
          onClick={() => onNavigate('voice')}
          className="flex flex-col items-center justify-center -mt-5"
        >
          <div
            className={`w-13 h-13 rounded-full flex items-center justify-center shadow-lg transition-transform ${
              activeView === 'voice'
                ? 'bg-gradient-to-tr from-orange-600 to-amber-500 text-white scale-105 ring-4 ring-orange-200'
                : 'bg-gradient-to-tr from-orange-500 to-amber-500 text-white active:scale-95 shadow-orange-500/30'
            }`}
          >
            <Mic className="w-6 h-6 animate-pulse" />
          </div>
          <span
            className={`text-[11px] mt-1 ${
              activeView === 'voice' ? 'text-orange-600 font-bold' : 'text-stone-600 font-medium'
            }`}
          >
            Speak Order
          </span>
        </button>

        {/* Orders */}
        <button
          onClick={() => onNavigate('orders')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl relative transition-all ${
            activeView === 'orders'
              ? 'text-orange-600 font-bold'
              : 'text-stone-500 hover:text-stone-800 font-medium'
          }`}
        >
          <div className="relative mb-0.5">
            <ClipboardList className="w-5 h-5" />
            {pendingCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-orange-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center ring-2 ring-white">
                {pendingCount}
              </span>
            )}
          </div>
          <span className="text-[11px]">Orders</span>
        </button>
      </div>
    </nav>
  );
};
