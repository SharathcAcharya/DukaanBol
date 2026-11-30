'use client';

import React, { useState } from 'react';
import { OrderItem, UnitType, AppLanguage } from '../lib/types';
import { KIRANA_CATALOG } from '../lib/voiceParser';
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';

interface ManualOrderModalProps {
  currentLanguage: AppLanguage;
  onSaveManualOrder: (orderData: {
    customerName: string;
    items: OrderItem[];
    notes?: string;
    language: AppLanguage;
    source: 'manual';
    transcript?: string;
  }) => void;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const ManualOrderModal: React.FC<ManualOrderModalProps> = ({
  currentLanguage,
  onSaveManualOrder,
  onClose,
  onSpeak,
}) => {
  const [customerName, setCustomerName] = useState<string>('');
  const [items, setItems] = useState<OrderItem[]>([
    {
      id: 'm-item-1',
      name: 'Rice',
      quantity: 2,
      unit: 'kg',
      pricePerUnit: 55,
      totalPrice: 110,
    },
  ]);
  const [notes, setNotes] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // New item inputs
  const [customProductName, setCustomProductName] = useState<string>('');
  const [itemQty, setItemQty] = useState<number>(1);
  const [itemUnit, setItemUnit] = useState<UnitType>('packet');

  const totalAmount = items.reduce(
    (sum, it) => sum + (it.totalPrice || (it.pricePerUnit || 30) * it.quantity),
    0
  );

  const handleAddQuickProduct = (catalogName: string, unit: UnitType, price: number) => {
    const existing = items.find(i => i.name.toLowerCase() === catalogName.toLowerCase() && i.unit === unit);
    if (existing) {
      setItems(prev =>
        prev.map(i =>
          i.id === existing.id
            ? { ...i, quantity: i.quantity + 1, totalPrice: (i.quantity + 1) * price }
            : i
        )
      );
    } else {
      const newItem: OrderItem = {
        id: `m-item-${items.length + 1}-${catalogName.toLowerCase().replace(/\s+/g, '')}`,
        name: catalogName,
        quantity: 1,
        unit,
        pricePerUnit: price,
        totalPrice: price,
      };
      setItems(prev => [...prev, newItem]);
    }
  };

  const handleAddCustomItem = () => {
    const name = customProductName.trim();
    if (!name) return;

    const matched = KIRANA_CATALOG.find(c => c.canonicalName.toLowerCase() === name.toLowerCase());
    const price = matched ? matched.estimatedPricePerUnit : 40;

    const newItem: OrderItem = {
      id: `m-item-${items.length + 1}-${name.toLowerCase().replace(/\s+/g, '')}`,
      name,
      quantity: itemQty,
      unit: itemUnit,
      pricePerUnit: price,
      totalPrice: price * itemQty,
    };

    setItems(prev => [...prev, newItem]);
    setCustomProductName('');
    setItemQty(1);
  };

  const handleRemoveItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setItems(prev =>
      prev
        .map(it => {
          if (it.id === id) {
            const newQty = Math.max(0.25, it.quantity + delta);
            return {
              ...it,
              quantity: newQty,
              totalPrice: (it.pricePerUnit || 30) * newQty,
            };
          }
          return it;
        })
        .filter(it => it.quantity > 0)
    );
  };

  const handleSave = () => {
    if (!customerName.trim()) {
      setErrorMessage('Please enter the customer name.');
      return;
    }

    if (items.length === 0) {
      setErrorMessage('Please add at least one item to the order.');
      return;
    }

    onSaveManualOrder({
      customerName: customerName.trim(),
      items,
      notes: notes.trim() || undefined,
      language: currentLanguage,
      source: 'manual',
    });

    onSpeak(`Manual order for ${customerName} saved successfully!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-stone-200 relative my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center font-bold">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-stone-900">Manual Order Entry</h2>
              <p className="text-xs text-stone-500 font-medium">Type order when mic is unavailable or quiet</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="my-3 p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="space-y-4 my-3">
          {/* Customer Name */}
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              value={customerName}
              onChange={e => {
                setCustomerName(e.target.value);
                setErrorMessage(null);
              }}
              placeholder="e.g. Ramesh, Suresh, Priya"
              className="w-full font-bold text-base text-stone-900 bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Quick Item Chips */}
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">
              Quick Add Popular Kirana Items:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {KIRANA_CATALOG.slice(0, 8).map(cat => (
                <button
                  key={cat.canonicalName}
                  type="button"
                  onClick={() =>
                    handleAddQuickProduct(cat.canonicalName, cat.defaultUnit, cat.estimatedPricePerUnit)
                  }
                  className="px-2.5 py-1 bg-stone-100 hover:bg-orange-100 hover:text-orange-900 border border-stone-200 text-stone-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                >
                  <span>+</span>
                  <span>{cat.canonicalName}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Items In Order */}
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">
              Items in Order ({items.length})
            </label>
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {items.map(item => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                >
                  <div>
                    <span className="font-extrabold text-stone-900">{item.name}</span>
                    <span className="text-stone-500 ml-2">
                      {item.quantity} {item.unit}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-800">
                      ₹{item.totalPrice || (item.pricePerUnit || 30) * item.quantity}
                    </span>
                    <div className="flex items-center gap-1 bg-white border border-stone-200 rounded-lg p-0.5">
                      <button
                        onClick={() => handleUpdateQty(item.id, -0.5)}
                        className="w-5 h-5 rounded bg-stone-100 hover:bg-stone-200 font-bold flex items-center justify-center text-xs"
                      >
                        -
                      </button>
                      <span className="px-1 font-bold">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQty(item.id, 0.5)}
                        className="w-5 h-5 rounded bg-stone-100 hover:bg-stone-200 font-bold flex items-center justify-center text-xs"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1 text-stone-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Custom add row */}
            <div className="mt-2 grid grid-cols-12 gap-1.5">
              <input
                type="text"
                value={customProductName}
                onChange={e => setCustomProductName(e.target.value)}
                placeholder="Or type custom item name"
                className="col-span-6 text-xs p-2 bg-stone-50 border border-stone-300 rounded-lg"
              />
              <input
                type="number"
                min="0.25"
                step="0.25"
                value={itemQty}
                onChange={e => setItemQty(parseFloat(e.target.value) || 1)}
                className="col-span-2 text-xs p-2 bg-stone-50 border border-stone-300 rounded-lg text-center"
              />
              <select
                value={itemUnit}
                onChange={e => setItemUnit(e.target.value as UnitType)}
                className="col-span-4 text-xs p-2 bg-stone-50 border border-stone-300 rounded-lg"
              >
                <option value="kg">kg</option>
                <option value="litre">litre</option>
                <option value="packet">packet</option>
                <option value="g">gram</option>
                <option value="piece">piece</option>
                <option value="bottle">bottle</option>
                <option value="box">box</option>
              </select>
            </div>
            <button
              onClick={handleAddCustomItem}
              disabled={!customProductName.trim()}
              className="mt-1.5 w-full py-1 text-xs font-bold bg-stone-100 hover:bg-stone-200 disabled:opacity-50 text-stone-700 rounded-lg border border-stone-300 flex items-center justify-center gap-1"
            >
              <Plus className="w-3 h-3" />
              <span>Add Custom Line Item</span>
            </button>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">
              Shop Notes / Delivery Time
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Call before delivery, Morning milk"
              className="w-full text-xs text-stone-800 bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 focus:bg-white focus:outline-hidden"
            />
          </div>

          {/* Total Amount */}
          <div className="flex items-center justify-between p-3 bg-stone-100 rounded-xl">
            <span className="text-xs font-bold uppercase text-stone-600">Total Basket Amount</span>
            <span className="text-base font-black text-stone-900">₹{totalAmount}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};
