'use client';

import React from 'react';
import { Order, VoiceParseResult } from '../lib/types';
import {
  Sparkles,
  CheckCircle2,
  X,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface VoiceCommandBannerProps {
  commandResult: VoiceParseResult;
  matchingOrders: Order[];
  onConfirmCompleteOrder: (orderId: string) => void;
  onSelectOrderToView: (order: Order) => void;
  onClose: () => void;
}

export const VoiceCommandBanner: React.FC<VoiceCommandBannerProps> = ({
  commandResult,
  matchingOrders,
  onConfirmCompleteOrder,
  onSelectOrderToView,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-stone-200 relative animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-stone-900">Voice Assistant Response</h3>
              <p className="text-xs text-stone-500 font-mono italic truncate max-w-[240px]">
                &quot;{commandResult.rawTranscript}&quot;
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content based on Intent */}
        <div className="py-4 space-y-3">
          {/* 1. Pending count query */}
          {commandResult.intent === 'count_orders' && (
            <div className="text-center py-3">
              <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-2 text-xl font-black">
                {matchingOrders.length}
              </div>
              <h4 className="text-base font-bold text-stone-900">
                You have {matchingOrders.length} pending orders
              </h4>
              <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
                {matchingOrders.length > 0
                  ? 'Orders pending pickup or packing for ' +
                    matchingOrders.map(o => o.customerName).join(', ')
                  : 'Great job! All customer orders are currently completed.'}
              </p>
            </div>
          )}

          {/* 2. Complete order intent */}
          {commandResult.intent === 'complete_order' && (
            <div>
              {matchingOrders.length === 0 ? (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>
                    No pending order found for &quot;{commandResult.commandTargetName || 'customer'}&quot;.
                  </span>
                </div>
              ) : matchingOrders.length === 1 ? (
                <div className="space-y-3">
                  <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-extrabold text-stone-900 text-sm">
                        {matchingOrders[0].customerName}
                      </span>
                      <span className="font-mono text-xs font-bold text-stone-600">
                        {matchingOrders[0].id}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 line-clamp-1">
                      {matchingOrders[0].items.map(it => `${it.name} (${it.quantity} ${it.unit})`).join(', ')}
                    </p>
                    <span className="text-xs font-bold text-stone-800 block mt-1">
                      Total: ₹{matchingOrders[0].totalEstimatedAmount || 0}
                    </span>
                  </div>

                  <p className="text-xs text-stone-600 font-medium">
                    Confirm: Would you like to mark this order as completed?
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={onClose}
                      className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        onConfirmCompleteOrder(matchingOrders[0].id);
                        onClose();
                      }}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm & Complete</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Multiple matching orders */
                <div className="space-y-2">
                  <p className="text-xs text-stone-600 font-medium flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-orange-600" />
                    <span>Multiple orders found. Please select which one to complete:</span>
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {matchingOrders.map(order => (
                      <div
                        key={order.id}
                        className="p-3 bg-stone-50 hover:bg-orange-50/60 border border-stone-200 rounded-xl flex items-center justify-between"
                      >
                        <div>
                          <span className="font-bold text-xs text-stone-900 block">
                            {order.customerName} ({order.id})
                          </span>
                          <span className="text-[11px] text-stone-500">
                            {order.items.length} items • ₹{order.totalEstimatedAmount || 0}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            onConfirmCompleteOrder(order.id);
                            onClose();
                          }}
                          className="px-2.5 py-1 bg-emerald-600 text-white font-bold text-xs rounded-lg hover:bg-emerald-700"
                        >
                          Complete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. Lookup order intent */}
          {commandResult.intent === 'lookup_order' && (
            <div>
              {matchingOrders.length === 0 ? (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>
                    No order found for &quot;{commandResult.commandTargetName || 'customer'}&quot;.
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-stone-600 font-medium">
                    Found {matchingOrders.length} order(s):
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {matchingOrders.map(order => (
                      <div
                        key={order.id}
                        className="p-3 bg-stone-50 hover:bg-amber-50/60 border border-stone-200 rounded-xl flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-stone-900">
                              {order.customerName}
                            </span>
                            <span className="text-[10px] font-mono bg-stone-200 px-1 rounded">
                              {order.id}
                            </span>
                            <span
                              className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded-full ${
                                order.status === 'completed'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <span className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                            {order.items.map(it => it.name).join(', ')} • ₹{order.totalEstimatedAmount || 0}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            onSelectOrderToView(order);
                            onClose();
                          }}
                          className="px-2.5 py-1 bg-stone-800 text-white font-bold text-xs rounded-lg hover:bg-stone-900"
                        >
                          Open
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-stone-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
