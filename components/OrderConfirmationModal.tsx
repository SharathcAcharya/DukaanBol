'use client';

import React, { useState, useEffect, useRef } from 'react';
import { OrderItem, UnitType, VoiceParseResult, AppLanguage } from '../lib/types';
import { KIRANA_CATALOG, setCustomProductPrice } from '../lib/voiceParser';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Volume2,
  Trash2,
  Plus,
  User,
  ShoppingBag,
  FileText,
  X,
  AlertTriangle,
  Tag,
} from 'lucide-react';

interface OrderConfirmationModalProps {
  parseResult: VoiceParseResult;
  currentLanguage: AppLanguage;
  isAiEnhanced?: boolean;
  onConfirmSave: (orderData: {
    customerName: string;
    items: OrderItem[];
    notes?: string;
    language: AppLanguage;
    source: 'voice' | 'manual' | 'demo';
    transcript: string;
  }) => void;
  onCancel: () => void;
  onSpeak: (text: string, lang?: AppLanguage) => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  parseResult,
  currentLanguage,
  isAiEnhanced,
  onConfirmSave,
  onCancel,
  onSpeak,
}) => {
  const [customerName, setCustomerName] = useState<string>(parseResult.customerName || '');
  const [items, setItems] = useState<OrderItem[]>(() => parseResult.items || []);
  const [notes, setNotes] = useState<string>('');
  const [isEditingMode, setIsEditingMode] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // New item draft inputs for editing mode
  const [newItemName, setNewItemName] = useState<string>('');
  const [newItemQty, setNewItemQty] = useState<number>(1);
  const [newItemUnit, setNewItemUnit] = useState<UnitType>('kg');
  const [newItemPrice, setNewItemPrice] = useState<number>(40);

  const hasSpokenRef = useRef<boolean>(false);

  // Speak confirmation text once when modal mounts
  useEffect(() => {
    if (!hasSpokenRef.current) {
      hasSpokenRef.current = true;
      const itemSpeech = items
        .map(it => `${it.quantity} ${it.unit} of ${it.name}`)
        .join(' and ');
      const promptText = customerName
        ? `${customerName}'s order contains ${itemSpeech || 'no items'}. Should I save this order?`
        : `Order contains ${itemSpeech || 'no items'}. Whose order should I add?`;

      onSpeak(promptText, currentLanguage);
    }
  }, [items, customerName, currentLanguage, onSpeak]);

  const totalAmount = items.reduce(
    (sum, it) => sum + (it.totalPrice || (it.pricePerUnit || 30) * it.quantity),
    0
  );

  const handleReplaySpeech = () => {
    const itemSpeech = items
      .map(it => `${it.quantity} ${it.unit} of ${it.name}`)
      .join(' and ');
    const promptText = customerName
      ? `${customerName}'s order contains ${itemSpeech}. Should I save this order?`
      : `Order contains ${itemSpeech}. Please specify customer name.`;
    onSpeak(promptText, currentLanguage);
  };

  const handleUpdateItemQty = (id: string, delta: number) => {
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

  const handleUpdateUnitPrice = (id: string, newPrice: number) => {
    if (isNaN(newPrice) || newPrice < 0) return;
    setItems(prev =>
      prev.map(it => {
        if (it.id === id) {
          // Update and remember custom price in local storage
          setCustomProductPrice(it.name, newPrice);
          return {
            ...it,
            pricePerUnit: newPrice,
            totalPrice: newPrice * it.quantity,
          };
        }
        return it;
      })
    );
  };

  const handleRemoveItem = (id: string) => {
    setItems(prev => prev.filter(it => it.id !== id));
  };

  const handleAddNewItem = () => {
    if (!newItemName.trim()) return;

    const matched = KIRANA_CATALOG.find(
      c => c.canonicalName.toLowerCase() === newItemName.toLowerCase()
    );
    const pricePerUnit = newItemPrice > 0 ? newItemPrice : matched ? matched.estimatedPricePerUnit : 40;

    // Save customized price
    setCustomProductPrice(newItemName.trim(), pricePerUnit);

    const newItem: OrderItem = {
      id: `item-${items.length + 1}-${Math.random().toString(36).slice(2, 6)}`,
      name: newItemName.trim(),
      quantity: newItemQty,
      unit: newItemUnit,
      pricePerUnit,
      totalPrice: pricePerUnit * newItemQty,
    };

    setItems(prev => [...prev, newItem]);
    setNewItemName('');
    setNewItemQty(1);
    setNewItemUnit('kg');
    setNewItemPrice(40);
  };

  const handleConfirmAndSave = () => {
    if (!customerName.trim()) {
      setValidationError('Please enter a customer name before saving the order.');
      onSpeak('Whose order should I add? Please mention the customer name.', currentLanguage);
      setIsEditingMode(true);
      return;
    }

    if (items.length === 0) {
      setValidationError('Please add at least one item before confirming.');
      onSpeak('No items detected. What products should I add?', currentLanguage);
      setIsEditingMode(true);
      return;
    }

    setValidationError(null);

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {}

    // Speak confirmation aloud
    onSpeak(`Order for ${customerName} saved successfully!`, currentLanguage);

    onConfirmSave({
      customerName: customerName.trim(),
      items,
      notes: notes.trim() || undefined,
      language: currentLanguage,
      source: parseResult.rawTranscript.includes('add maadu') ? 'demo' : 'voice',
      transcript: parseResult.rawTranscript,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-stone-200 relative my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-stone-900">Step 3: Confirm Order</h2>
                {isAiEnhanced ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    <span>✨ Gemini AI</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                    <span>⚡ Local Engine</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 font-medium">Verify customer and items before saving</p>
            </div>
          </div>

          <button
            onClick={onCancel}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
            title="Cancel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Spoken audio prompt helper */}
        <div className="my-3 bg-amber-50/80 border border-amber-200/90 rounded-xl p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-amber-950 font-medium">
            <Volume2 className="w-4 h-4 text-amber-700 shrink-0" />
            <span className="italic">
              &quot;{customerName || 'Customer'}&apos;s order contains{' '}
              {items.map(it => `${it.quantity} ${it.unit} of ${it.name}`).join(' and ')}. Should I save this order?&quot;
            </span>
          </div>
          <button
            onClick={handleReplaySpeech}
            className="shrink-0 text-xs font-bold text-amber-800 hover:text-amber-950 bg-amber-200/70 hover:bg-amber-200 px-2.5 py-1 rounded-lg transition-colors"
          >
            Replay
          </button>
        </div>

        {/* Validation Alert */}
        {validationError && (
          <div className="mb-3 p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Order Details Body */}
        <div className="space-y-4 my-2">
          {/* Customer Name */}
          <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-3.5">
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-stone-700" />
              <span>Customer Name</span>
              {!customerName && <span className="text-red-500 font-normal">(Required)</span>}
            </label>
            <input
              type="text"
              value={customerName}
              onChange={e => {
                setCustomerName(e.target.value);
                setValidationError(null);
              }}
              placeholder="e.g. Ramesh, Suresh, Priya"
              className="w-full font-bold text-base sm:text-lg text-stone-900 bg-white border border-stone-300 rounded-xl px-3 py-2 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Items List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
                  Order Items ({items.length})
                </label>
                <span className="text-[10px] text-stone-500 flex items-center gap-1">
                  <Tag className="w-2.5 h-2.5 text-amber-600" />
                  <span>Sample market prices shown (tap Edit to customize item rates)</span>
                </span>
              </div>
              <button
                onClick={() => setIsEditingMode(!isEditingMode)}
                className="text-xs font-bold text-orange-600 hover:text-orange-700"
              >
                {isEditingMode ? 'Done Editing' : '✏️ Edit / Add Items'}
              </button>
            </div>

            {items.length === 0 ? (
              <p className="text-xs text-stone-500 italic p-3 bg-stone-50 rounded-xl text-center">
                No items in order. Please add products.
              </p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {items.map(item => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 bg-stone-50 border border-stone-200 rounded-xl"
                  >
                    <div className="flex-1">
                      <div className="font-extrabold text-stone-900 text-sm">{item.name}</div>
                      <div className="text-xs text-stone-500 flex items-center gap-1">
                        <span>{item.quantity} {item.unit} @</span>
                        {isEditingMode ? (
                          <span className="inline-flex items-center gap-0.5">
                            ₹
                            <input
                              type="number"
                              min="1"
                              value={item.pricePerUnit || 30}
                              onChange={e => handleUpdateUnitPrice(item.id, parseFloat(e.target.value) || 0)}
                              className="w-14 px-1 py-0.2 bg-white border border-stone-300 rounded text-xs font-bold text-stone-900"
                            />
                            /{item.unit}
                          </span>
                        ) : (
                          <span>₹{item.pricePerUnit || 30}/{item.unit}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-800 text-sm">
                        ₹{item.totalPrice || (item.pricePerUnit || 30) * item.quantity}
                      </span>

                      {isEditingMode && (
                        <div className="flex items-center gap-1 bg-white border border-stone-300 rounded-lg p-0.5">
                          <button
                            onClick={() => handleUpdateItemQty(item.id, -0.5)}
                            className="w-6 h-6 rounded bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold flex items-center justify-center text-xs"
                          >
                            -
                          </button>
                          <span className="px-1 text-xs font-bold">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateItemQty(item.id, 0.5)}
                            className="w-6 h-6 rounded bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold flex items-center justify-center text-xs"
                          >
                            +
                          </button>
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1 text-stone-400 hover:text-red-600 ml-1"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* In Editing mode: Add item form */}
            {isEditingMode && (
              <div className="mt-2 p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                <span className="text-xs font-bold text-amber-900 block">Add or customize product:</span>
                <div className="grid grid-cols-12 gap-1.5">
                  <input
                    type="text"
                    value={newItemName}
                    onChange={e => setNewItemName(e.target.value)}
                    placeholder="Product (e.g. Milk, Rice)"
                    className="col-span-5 text-xs p-2 bg-white border border-stone-300 rounded-lg"
                  />
                  <input
                    type="number"
                    min="0.25"
                    step="0.25"
                    value={newItemQty}
                    onChange={e => setNewItemQty(parseFloat(e.target.value) || 1)}
                    className="col-span-2 text-xs p-2 bg-white border border-stone-300 rounded-lg text-center"
                  />
                  <select
                    value={newItemUnit}
                    onChange={e => setNewItemUnit(e.target.value as UnitType)}
                    className="col-span-3 text-xs p-2 bg-white border border-stone-300 rounded-lg"
                  >
                    <option value="kg">kg</option>
                    <option value="litre">litre</option>
                    <option value="packet">packet</option>
                    <option value="g">gram</option>
                    <option value="piece">piece</option>
                    <option value="bottle">bottle</option>
                    <option value="box">box</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    placeholder="₹"
                    value={newItemPrice}
                    onChange={e => setNewItemPrice(parseFloat(e.target.value) || 0)}
                    className="col-span-2 text-xs p-2 bg-white border border-stone-300 rounded-lg text-center"
                    title="Price per unit"
                  />
                </div>
                <button
                  onClick={handleAddNewItem}
                  disabled={!newItemName.trim()}
                  className="w-full py-1.5 text-xs font-bold bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-lg flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Product</span>
                </button>
              </div>
            )}
          </div>

          {/* Notes field */}
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1 flex items-center gap-1">
              <FileText className="w-3 h-3 text-stone-600" />
              <span>Shop Notes / Delivery Time (Optional)</span>
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Pick up at 6 PM, Pack in cloth bag, PhonePe paid"
              className="w-full text-xs text-stone-800 bg-white border border-stone-300 rounded-xl px-3 py-2 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Total Estimated Basket Amount */}
          <div className="flex items-center justify-between p-3 bg-stone-100 rounded-xl">
            <div>
              <span className="text-xs font-bold uppercase text-stone-600 block">Total Basket Amount</span>
              <span className="text-[10px] text-stone-500">Calculated from item catalog rates</span>
            </div>
            <span className="text-lg font-black text-stone-900">₹{totalAmount}</span>
          </div>
        </div>

        {/* Two Large Action Buttons (Section 4 Step 3) */}
        <div className="mt-5 grid grid-cols-2 gap-3 pt-3 border-t border-stone-200">
          <button
            onClick={() => setIsEditingMode(!isEditingMode)}
            className="w-full py-3.5 px-4 rounded-2xl border-2 border-stone-300 hover:bg-stone-100 active:scale-95 text-stone-800 font-bold text-sm sm:text-base transition-all"
          >
            {isEditingMode ? 'Done Editing' : '✏️ Edit Order'}
          </button>

          <button
            onClick={handleConfirmAndSave}
            className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Confirm and Save</span>
          </button>
        </div>
      </div>
    </div>
  );
};
