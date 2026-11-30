'use client';

import React from 'react';
import { Order, AppLanguage } from '../lib/types';
import { LANGUAGE_CONFIGS } from '../lib/languageConfig';
import { useIsMounted } from '../lib/hydrationHooks';
import {
  Mic,
  PlusCircle,
  Clock,
  CheckCircle2,
  Package,
  TrendingUp,
  ArrowRight,
  User,
  ShoppingBag,
} from 'lucide-react';
import { DemoPresetDrawer } from './DemoPresetDrawer';

interface DashboardViewProps {
  orders: Order[];
  currentLanguage: AppLanguage;
  onStartVoice: () => void;
  onOpenManualModal: () => void;
  onSelectPreset: (text: string, lang: AppLanguage) => void;
  onNavigateOrders: () => void;
  onSelectOrder: (order: Order) => void;
  onMarkCompleted: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  orders,
  currentLanguage,
  onStartVoice,
  onOpenManualModal,
  onSelectPreset,
  onNavigateOrders,
  onSelectOrder,
  onMarkCompleted,
}) => {
  const isMounted = useIsMounted();

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const completedOrders = orders.filter(o => o.status === 'completed');
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalEstimatedAmount || 0), 0);
  const recentOrders = orders.slice(0, 5);

  const langConfig = LANGUAGE_CONFIGS[currentLanguage] || LANGUAGE_CONFIGS.en;

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Greeting Banner */}
      <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-amber-600 rounded-3xl p-5 sm:p-7 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-center">
          <ShoppingBag className="w-64 h-64 -mr-10 text-white" />
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
            <span>🇮🇳</span>
            <span>Kirana Voice Assistant</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
            {langConfig.greeting}
          </h1>
          <p className="text-orange-50 text-sm sm:text-base mb-5 font-medium leading-relaxed">
            Record customer orders while tending to your shop. Speak naturally in Kannada, Kanglish, Hindi, or English.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onStartVoice}
              className="bg-white text-orange-600 hover:bg-orange-50 active:scale-95 font-bold px-6 py-3 rounded-2xl shadow-lg shadow-black/10 flex items-center gap-2.5 text-base transition-all group"
            >
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform">
                <Mic className="w-4 h-4 animate-pulse" />
              </div>
              <span>Speak an Order</span>
            </button>

            <button
              onClick={onOpenManualModal}
              className="bg-orange-600/30 hover:bg-orange-600/40 text-white border border-white/30 font-semibold px-4 py-3 rounded-2xl flex items-center gap-2 text-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Type Order Manually</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Orders */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
            <div className="p-2 rounded-xl bg-stone-100 text-stone-700">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-stone-900">{orders.length}</div>
          <div className="text-xs text-stone-500 mt-1 font-medium">All shop recordings</div>
        </div>

        {/* Pending Orders */}
        <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-amber-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Orders</span>
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-900">{pendingOrders.length}</div>
          <div className="text-xs text-amber-700/80 mt-1 font-medium">Requires packing/pickup</div>
        </div>

        {/* Completed Orders */}
        <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-emerald-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Completed</span>
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-900">{completedOrders.length}</div>
          <div className="text-xs text-emerald-700/80 mt-1 font-medium">Delivered & paid</div>
        </div>

        {/* Estimated Value */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Est. Revenue</span>
            <div className="p-2 rounded-xl bg-orange-100 text-orange-700">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-stone-900">₹{totalRevenue}</div>
          <div className="text-xs text-stone-500 mt-1 font-medium">Estimated basket total</div>
        </div>
      </div>

      {/* Demo Preset Drawer for Judges */}
      <DemoPresetDrawer onSelectPreset={onSelectPreset} />

      {/* Recent Orders Section */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900">Recent Customer Orders</h2>
            <p className="text-xs text-stone-500">Live order queue from store voice recordings</p>
          </div>
          <button
            onClick={onNavigateOrders}
            className="text-xs sm:text-sm font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 group"
          >
            <span>View All ({orders.length})</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="text-center py-10 px-4 bg-stone-50 rounded-xl border border-dashed border-stone-300">
            <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-3">
              <Mic className="w-6 h-6" />
            </div>
            <p className="text-stone-700 font-bold mb-1">No orders yet</p>
            <p className="text-stone-500 text-xs max-w-sm mx-auto mb-4">
              Tap &quot;Speak an Order&quot; above to record your first customer order using your voice!
            </p>
            <button
              onClick={onStartVoice}
              className="bg-orange-600 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-sm hover:bg-orange-700"
            >
              Start Recording
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {recentOrders.map(order => (
              <div
                key={order.id}
                className="border border-stone-200/90 hover:border-amber-300 rounded-xl p-3.5 sm:p-4 hover:bg-amber-50/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-800 font-bold flex items-center justify-center text-sm shrink-0">
                    <User className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-stone-900 text-sm sm:text-base">
                        {order.customerName}
                      </span>
                      <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 border border-stone-200">
                        {order.id}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          order.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    {/* Items summary */}
                    <p className="text-xs text-stone-600 mt-1 line-clamp-1 font-medium">
                      {order.items.map(it => `${it.name} (${it.quantity} ${it.unit})`).join(', ')}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-stone-500 mt-1.5">
                      <span>
                        {isMounted
                          ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : order.createdAt.slice(11, 16)}
                      </span>
                      <span>•</span>
                      <span className="font-bold text-stone-800">₹{order.totalEstimatedAmount || 0}</span>
                      {order.notes && (
                        <>
                          <span>•</span>
                          <span className="italic truncate max-w-[150px]">{order.notes}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {order.status === 'pending' && (
                    <button
                      onClick={() => onMarkCompleted(order.id)}
                      className="text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Complete</span>
                    </button>
                  )}
                  <button
                    onClick={() => onSelectOrder(order)}
                    className="text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
