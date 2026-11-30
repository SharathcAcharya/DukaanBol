'use client';

import React, { useState } from 'react';
import { Order, OrderStatus } from '../lib/types';
import { useIsMounted } from '../lib/hydrationHooks';
import {
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Trash2,
  Eye,
  Share2,
  Calendar,
} from 'lucide-react';

interface OrdersListViewProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
  onMarkCompleted: (id: string) => void;
  onMarkPending: (id: string) => void;
  onDeleteOrder: (id: string) => void;
  onStartVoice: () => void;
  onOpenManualModal: () => void;
}

export const OrdersListView: React.FC<OrdersListViewProps> = ({
  orders,
  onSelectOrder,
  onMarkCompleted,
  onMarkPending,
  onDeleteOrder,
  onStartVoice,
  onOpenManualModal,
}) => {
  const isMounted = useIsMounted();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

  // Filter orders by query and status
  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === 'all' ? true : order.status === statusFilter;
    if (!matchesStatus) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchesCustomer = order.customerName.toLowerCase().includes(q);
    const matchesId = order.id.toLowerCase().includes(q);
    const matchesItems = order.items.some(it => it.name.toLowerCase().includes(q));
    const matchesNotes = order.notes?.toLowerCase().includes(q);

    return matchesCustomer || matchesId || matchesItems || matchesNotes;
  });

  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const completedCount = orders.filter(o => o.status === 'completed').length;

  const handleShareWhatsAppSlip = (order: Order) => {
    const itemList = order.items
      .map((it, idx) => `${idx + 1}. ${it.name} - ${it.quantity} ${it.unit} (₹${it.totalPrice || it.pricePerUnit! * it.quantity})`)
      .join('\n');

    const text = `*DukaanBol - Kirana Order #${order.id}*\nCustomer: ${order.customerName}\nStatus: ${order.status.toUpperCase()}\n\n*Items:*\n${itemList}\n\n*Total:* ₹${order.totalEstimatedAmount || 0}\n${order.notes ? `*Notes:* ${order.notes}\n` : ''}Date: ${new Date(order.createdAt).toLocaleString()}`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedOrderId(order.id);
      setTimeout(() => setCopiedOrderId(null), 2500);
    }
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 flex items-center gap-2">
            <span>📋</span>
            <span>All Store Orders</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 font-medium">
            Manage pending customer deliveries and completed orders.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={onStartVoice}
            className="bg-orange-600 hover:bg-orange-700 active:scale-95 text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span>🎙️</span>
            <span>Speak Order</span>
          </button>
          <button
            onClick={onOpenManualModal}
            className="bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs sm:text-sm font-bold px-3 py-2 rounded-xl border border-stone-300 transition-colors"
          >
            + Manual
          </button>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-3 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search bar */}
          <div className="relative w-full flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by customer name, product (e.g. Rice), or order ID..."
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-medium text-stone-900"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto bg-stone-100 p-1 rounded-xl">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                statusFilter === 'all'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              All ({orders.length})
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                statusFilter === 'pending'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>Pending</span>
              <span className="text-[10px] bg-white/20 px-1 rounded-full font-mono">
                {pendingCount}
              </span>
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                statusFilter === 'completed'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>Completed</span>
              <span className="text-[10px] bg-white/20 px-1 rounded-full font-mono">
                {completedCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-10 text-center">
          <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-3">
            <Filter className="w-6 h-6" />
          </div>
          <p className="text-stone-800 font-bold mb-1">No orders found</p>
          <p className="text-xs text-stone-500 max-w-sm mx-auto mb-4">
            {searchQuery
              ? `No orders matching "${searchQuery}". Try searching for another name or product.`
              : 'No orders available in this filter.'}
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="text-xs font-bold text-orange-600 hover:text-orange-700 underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map(order => (
            <div
              key={order.id}
              className="bg-white border border-stone-200 hover:border-amber-300 rounded-2xl p-4 sm:p-5 shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              {/* Order Info */}
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="font-extrabold text-stone-900 text-base sm:text-lg">
                    {order.customerName}
                  </span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200">
                    {order.id}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      order.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-[10px] font-medium text-stone-500 bg-stone-50 px-2 py-0.5 rounded border border-stone-200">
                    Source: {order.source}
                  </span>
                </div>

                {/* Items tags */}
                <div className="flex flex-wrap gap-1.5 my-2">
                  {order.items.map(it => (
                    <span
                      key={it.id}
                      className="inline-flex items-center gap-1 bg-stone-50 border border-stone-200 px-2.5 py-1 rounded-lg text-xs font-medium text-stone-800"
                    >
                      <span className="font-bold">{it.name}</span>
                      <span className="text-stone-500 font-semibold">
                        ({it.quantity} {it.unit})
                      </span>
                    </span>
                  ))}
                </div>

                {/* Footnote meta */}
                <div className="flex items-center gap-3 text-xs text-stone-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {isMounted
                        ? new Date(order.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
                        : order.createdAt.slice(0, 10)}
                    </span>
                  </span>
                  <span>•</span>
                  <span className="font-bold text-stone-900">
                    Est. Total: ₹{order.totalEstimatedAmount || 0}
                  </span>
                  {order.notes && (
                    <>
                      <span>•</span>
                      <span className="italic max-w-[200px] truncate text-stone-600">
                        &quot;{order.notes}&quot;
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end md:self-center shrink-0 flex-wrap">
                {order.status === 'pending' ? (
                  <button
                    onClick={() => onMarkCompleted(order.id)}
                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Mark Completed</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onMarkPending(order.id)}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                  >
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Reopen Pending</span>
                  </button>
                )}

                <button
                  onClick={() => handleShareWhatsAppSlip(order)}
                  className="bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 text-xs font-semibold px-2.5 py-2 rounded-xl flex items-center gap-1"
                  title="Copy formatted WhatsApp order slip"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{copiedOrderId === order.id ? 'Copied!' : 'Slip'}</span>
                </button>

                <button
                  onClick={() => onSelectOrder(order)}
                  className="bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs px-3 py-2 rounded-xl transition-colors flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View</span>
                </button>

                <button
                  onClick={() => onDeleteOrder(order.id)}
                  className="text-stone-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-xl transition-colors"
                  title="Delete order"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
