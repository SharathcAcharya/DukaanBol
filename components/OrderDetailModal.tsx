'use client';

import React, { useState } from 'react';
import { Order, OrderStatus } from '../lib/types';
import {
  X,
  CheckCircle2,
  Clock,
  Trash2,
  Printer,
  Share2,
  Calendar,
  FileText,
  Mic,
  Pencil,
  AlertCircle,
} from 'lucide-react';

interface OrderDetailModalProps {
  order: Order;
  onClose: () => void;
  onUpdateOrder: (id: string, updates: Partial<Order>) => void;
  onDeleteOrder: (id: string) => void;
  onSpeak: (text: string) => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  onClose,
  onUpdateOrder,
  onDeleteOrder,
  onSpeak,
}) => {
  const [isEditingNotes, setIsEditingNotes] = useState<boolean>(false);
  const [notesText, setNotesText] = useState<string>(order.notes || '');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [copiedSlip, setCopiedSlip] = useState<boolean>(false);

  const handleToggleStatus = () => {
    const nextStatus: OrderStatus = order.status === 'pending' ? 'completed' : 'pending';
    onUpdateOrder(order.id, { status: nextStatus });
    if (nextStatus === 'completed') {
      onSpeak(`${order.customerName}'s order has been marked as completed.`);
    } else {
      onSpeak(`${order.customerName}'s order has been moved back to pending.`);
    }
  };

  const handleSaveNotes = () => {
    onUpdateOrder(order.id, { notes: notesText.trim() });
    setIsEditingNotes(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopySlip = () => {
    const itemList = order.items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.name} - ${it.quantity} ${it.unit} (₹${it.totalPrice || it.pricePerUnit! * it.quantity})`
      )
      .join('\n');

    const text = `*DukaanBol - Kirana Bill #${order.id}*\nCustomer: ${order.customerName}\nStatus: ${order.status.toUpperCase()}\n\n*Items:*\n${itemList}\n\n*Total Amount:* ₹${order.totalEstimatedAmount || 0}\n${order.notes ? `*Notes:* ${order.notes}\n` : ''}Date: ${new Date(order.createdAt).toLocaleString()}\nThank you for shopping!`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedSlip(true);
      setTimeout(() => setCopiedSlip(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-stone-200 relative my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-stone-900">{order.customerName}</h2>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200">
                {order.id}
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Created {new Date(order.createdAt).toLocaleString()}</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status bar */}
        <div className="my-3 flex items-center justify-between p-3 bg-stone-50 rounded-2xl border border-stone-200">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Status:</span>
            <span
              className={`text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                order.status === 'completed'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}
            >
              {order.status}
            </span>
          </div>

          <button
            onClick={handleToggleStatus}
            className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 ${
              order.status === 'pending'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                : 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
            }`}
          >
            {order.status === 'pending' ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark as Completed</span>
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5" />
                <span>Reopen Order</span>
              </>
            )}
          </button>
        </div>

        {/* Spoken Voice Transcript if available */}
        {order.transcript && (
          <div className="mb-3 p-3 bg-orange-50/70 border border-orange-200 rounded-xl">
            <span className="text-[11px] font-bold text-orange-950 uppercase tracking-wider flex items-center gap-1 mb-1">
              <Mic className="w-3 h-3 text-orange-600" />
              <span>Original Voice Audio Input</span>
            </span>
            <p className="text-xs font-mono text-stone-800 italic bg-white p-2 rounded-lg border border-orange-100">
              &quot;{order.transcript}&quot;
            </p>
          </div>
        )}

        {/* Items Table */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
            Ordered Items ({order.items.length})
          </label>
          <div className="border border-stone-200 rounded-xl overflow-hidden divide-y divide-stone-100">
            {order.items.map((it, idx) => (
              <div key={it.id || idx} className="flex items-center justify-between p-2.5 bg-stone-50/60 text-xs">
                <div>
                  <span className="font-extrabold text-stone-900">{it.name}</span>
                  <span className="text-stone-500 ml-2">
                    {it.quantity} {it.unit}
                  </span>
                </div>
                <div className="font-bold text-stone-800">
                  ₹{it.totalPrice || (it.pricePerUnit || 30) * it.quantity}
                </div>
              </div>
            ))}

            <div className="p-3 bg-stone-100 flex items-center justify-between font-black text-sm text-stone-900">
              <span>Total Basket Amount</span>
              <span>₹{order.totalEstimatedAmount || 0}</span>
            </div>
          </div>
        </div>

        {/* Notes section */}
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
              <FileText className="w-3 h-3" />
              <span>Delivery / Shop Notes</span>
            </span>
            {!isEditingNotes && (
              <button
                onClick={() => setIsEditingNotes(true)}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-0.5"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            )}
          </div>

          {isEditingNotes ? (
            <div className="space-y-2">
              <input
                type="text"
                value={notesText}
                onChange={e => setNotesText(e.target.value)}
                className="w-full text-xs p-2.5 border border-stone-300 rounded-xl"
                placeholder="Add special instructions or delivery time..."
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsEditingNotes(false)}
                  className="px-2.5 py-1 text-xs text-stone-600 hover:bg-stone-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveNotes}
                  className="px-2.5 py-1 text-xs font-bold bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                >
                  Save Notes
                </button>
              </div>
            </div>
          ) : (
            <div className="text-xs p-2.5 bg-stone-50 rounded-xl text-stone-700 italic border border-stone-200/80">
              {order.notes || 'No notes added.'}
            </div>
          )}
        </div>

        {/* Delete confirmation dialog */}
        {showDeleteConfirm ? (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs space-y-2">
            <div className="flex items-center gap-1.5 text-red-800 font-bold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Are you sure you want to delete {order.customerName}&apos;s order?</span>
            </div>
            <p className="text-red-700">This action cannot be undone.</p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3 py-1.5 text-stone-600 bg-white border border-stone-300 font-semibold rounded-lg hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteOrder(order.id);
                  onClose();
                }}
                className="px-3 py-1.5 text-white bg-red-600 font-bold rounded-lg hover:bg-red-700"
              >
                Delete Order
              </button>
            </div>
          </div>
        ) : null}

        {/* Footer Actions */}
        <div className="mt-5 pt-3 border-t border-stone-200 flex items-center justify-between gap-2">
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="text-stone-400 hover:text-red-600 p-2 rounded-xl hover:bg-red-50 transition-colors flex items-center gap-1 text-xs"
            title="Delete Order"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySlip}
              className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs rounded-xl flex items-center gap-1 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedSlip ? 'Copied Slip!' : 'WhatsApp Slip'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs rounded-xl flex items-center gap-1 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2 bg-stone-800 hover:bg-stone-900 text-white font-bold text-xs rounded-xl transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
