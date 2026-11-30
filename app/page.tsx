'use client';

import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { DashboardView } from '../components/DashboardView';
import { VoiceOrderView } from '../components/VoiceOrderView';
import { OrdersListView } from '../components/OrdersListView';
import { OrderConfirmationModal } from '../components/OrderConfirmationModal';
import { OrderDetailModal } from '../components/OrderDetailModal';
import { ManualOrderModal } from '../components/ManualOrderModal';
import { VoiceCommandBanner } from '../components/VoiceCommandBanner';
import { useSpeechRecognition } from '../lib/useSpeechRecognition';
import { useSpeechSynthesis } from '../lib/useSpeechSynthesis';
import {
  getStoredOrders,
  saveOrder,
  updateOrder,
  deleteOrder,
  setOrderStatus,
  findOrdersByCustomer,
  resetSampleOrders,
  useStoredOrders,
} from '../lib/orderStorage';
import { useStoredLanguage } from '../lib/hydrationHooks';
import { Order, AppLanguage, VoiceParseResult, OrderItem } from '../lib/types';
import { LANGUAGE_CONFIGS } from '../lib/languageConfig';
import { parseVoiceInput } from '../lib/voiceParser';
import { parseVoiceInputHybrid } from '../lib/voiceParserService';
import { CheckCircle2, X } from 'lucide-react';

export default function DukaanBolApp() {
  // Navigation view
  const [activeView, setActiveView] = useState<'dashboard' | 'voice' | 'orders'>('dashboard');

  // Language state synchronized with LocalStorage without hydration mismatch
  const [currentLanguage, handleLanguageChange] = useStoredLanguage();

  // Orders state synchronized with LocalStorage without hydration mismatch
  const [orders, setOrders] = useStoredOrders();

  // Track whether the current transcript originated from a simulated demo preset or live speech
  const [isDemoInput, setIsDemoInput] = useState<boolean>(false);

  // Track whether the current order was structured via Gemini AI or local parser
  const [isAiEnhanced, setIsAiEnhanced] = useState<boolean>(false);

  // Modals state
  const [confirmingParseResult, setConfirmingParseResult] = useState<VoiceParseResult | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isManualModalOpen, setIsManualModalOpen] = useState<boolean>(false);

  // Voice Command assistant modal state
  const [activeCommandResult, setActiveCommandResult] = useState<VoiceParseResult | null>(null);
  const [commandMatchingOrders, setCommandMatchingOrders] = useState<Order[]>([]);

  // Success toast state
  const [successToast, setSuccessToast] = useState<{ message: string; sub?: string } | null>(null);

  // Speech Recognition Hook
  const {
    isSupported: isSpeechSupported,
    status: speechStatus,
    transcript,
    interimTranscript,
    errorMessage: speechError,
    startListening,
    stopListening,
    resetTranscript,
    setTranscriptManual,
  } = useSpeechRecognition(currentLanguage);

  // Speech Synthesis Hook
  const {
    isMuted,
    toggleMute,
    speak,
  } = useSpeechSynthesis();

  const showToast = (message: string, sub?: string) => {
    setSuccessToast({ message, sub });
    setTimeout(() => {
      setSuccessToast(null);
    }, 4500);
  };

  // Switch to Voice studio and start listening
  const handleStartVoice = () => {
    setIsDemoInput(false);
    setActiveView('voice');
    resetTranscript();
    startListening(currentLanguage);
    speak(LANGUAGE_CONFIGS[currentLanguage].listeningPrompt, currentLanguage);
  };

  // Demo preset selector for judges
  const handleSelectPreset = async (text: string, lang: AppLanguage) => {
    setIsDemoInput(true);
    handleLanguageChange(lang);
    setTranscriptManual(text);
    setActiveView('voice');

    // Run hybrid parser (Gemini if key is active, instant local fallback otherwise)
    try {
      const { result, isAiEnhanced: isAi } = await parseVoiceInputHybrid(text, lang);
      setIsAiEnhanced(isAi);

      if (result.intent !== 'create_order') {
        handleExecuteCommand(result);
      } else {
        setConfirmingParseResult(result);
      }
    } catch {
      const parsed = parseVoiceInput(text, lang);
      setIsAiEnhanced(false);
      if (parsed.intent !== 'create_order') {
        handleExecuteCommand(parsed);
      } else {
        setConfirmingParseResult(parsed);
      }
    }
  };

  // Handle Voice Command dispatch
  const handleExecuteCommand = (result: VoiceParseResult) => {
    const currentList = getStoredOrders();

    if (result.intent === 'count_orders') {
      const pendings = currentList.filter(o => o.status === 'pending');
      setCommandMatchingOrders(pendings);
      setActiveCommandResult(result);

      const msg = `You have ${pendings.length} pending orders.`;
      speak(msg, currentLanguage);
    } else if (result.intent === 'complete_order') {
      const targetName = result.commandTargetName || '';
      const matches = findOrdersByCustomer(targetName, 'pending');

      setCommandMatchingOrders(matches);
      setActiveCommandResult(result);

      if (matches.length === 0) {
        speak(`No pending orders found for ${targetName || 'this customer'}.`, currentLanguage);
      } else if (matches.length === 1) {
        speak(`Would you like to mark ${matches[0].customerName}'s order as completed?`, currentLanguage);
      } else {
        speak(`Multiple pending orders found for ${targetName}. Please select which one to complete.`, currentLanguage);
      }
    } else if (result.intent === 'lookup_order') {
      const targetName = result.commandTargetName || '';
      const matches = findOrdersByCustomer(targetName);

      setCommandMatchingOrders(matches);
      setActiveCommandResult(result);

      if (matches.length === 0) {
        speak(`No order found for ${targetName}.`, currentLanguage);
      } else {
        speak(`Found ${matches.length} order for ${targetName}.`, currentLanguage);
      }
    }
  };

  // Confirmation modal: Confirm and Save Order (Step 4)
  const handleConfirmSaveOrder = (orderData: {
    customerName: string;
    items: OrderItem[];
    notes?: string;
    language: AppLanguage;
    source: 'voice' | 'manual' | 'demo';
    transcript: string;
  }) => {
    const actualSource = isDemoInput ? 'demo' : orderData.source;

    const newOrder = saveOrder({
      customerName: orderData.customerName,
      items: orderData.items,
      status: 'pending',
      notes: orderData.notes,
      language: orderData.language,
      source: actualSource,
      transcript: orderData.transcript,
    });

    const updated = getStoredOrders();
    setOrders(updated);
    setConfirmingParseResult(null);
    resetTranscript();

    showToast(`Order #${newOrder.id} saved successfully!`, `${newOrder.customerName} • ${newOrder.items.length} items`);

    // Section 4 Step 5: Automatically show in orders list
    setActiveView('orders');
  };

  // Manual Order save
  const handleSaveManualOrder = (orderData: {
    customerName: string;
    items: OrderItem[];
    notes?: string;
    language: AppLanguage;
    source: 'manual';
    transcript?: string;
  }) => {
    const newOrder = saveOrder({
      customerName: orderData.customerName,
      items: orderData.items,
      status: 'pending',
      notes: orderData.notes,
      language: orderData.language,
      source: 'manual',
    });

    const updated = getStoredOrders();
    setOrders(updated);
    showToast(`Order #${newOrder.id} saved successfully!`, `${newOrder.customerName} (Manual entry)`);
    setActiveView('orders');
  };

  // Mark status toggle
  const handleMarkCompleted = (id: string) => {
    const updated = setOrderStatus(id, 'completed');
    if (updated) {
      setOrders(getStoredOrders());
      showToast(`Order #${updated.id} marked as completed!`, `${updated.customerName} order fulfilled`);
      speak(`${updated.customerName}'s order marked completed.`);
    }
  };

  const handleMarkPending = (id: string) => {
    const updated = setOrderStatus(id, 'pending');
    if (updated) {
      setOrders(getStoredOrders());
      showToast(`Order #${updated.id} moved to pending.`, `${updated.customerName} order reopened`);
      speak(`${updated.customerName}'s order moved to pending.`);
    }
  };

  // Delete order
  const handleDeleteOrder = (id: string) => {
    deleteOrder(id);
    setOrders(getStoredOrders());
    showToast('Order deleted.', 'Removed from database');
  };

  // Update order
  const handleUpdateOrder = (id: string, updates: Partial<Order>) => {
    const updated = updateOrder(id, updates);
    if (updated) {
      setOrders(getStoredOrders());
      setSelectedOrder(updated);
      showToast('Order updated.', 'Changes saved persistently');
    }
  };

  // Reset demo sample data
  const handleResetData = () => {
    const fresh = resetSampleOrders();
    setOrders(fresh);
    showToast('Sample store data restored!', 'Reset 3 demo orders');
    speak('Sample orders reset successfully.');
  };

  const pendingCount = orders.filter(o => o.status === 'pending').length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] text-stone-900 font-sans selection:bg-amber-100 selection:text-amber-900">
      {/* Top Navbar */}
      <Navbar
        currentLanguage={currentLanguage}
        onLanguageChange={handleLanguageChange}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onResetData={handleResetData}
        activeView={activeView}
        onNavigate={setActiveView}
        pendingCount={pendingCount}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-12">
        {activeView === 'dashboard' && (
          <DashboardView
            orders={orders}
            currentLanguage={currentLanguage}
            onStartVoice={handleStartVoice}
            onOpenManualModal={() => setIsManualModalOpen(true)}
            onSelectPreset={handleSelectPreset}
            onNavigateOrders={() => setActiveView('orders')}
            onSelectOrder={setSelectedOrder}
            onMarkCompleted={handleMarkCompleted}
          />
        )}

        {activeView === 'voice' && (
          <VoiceOrderView
            currentLanguage={currentLanguage}
            onLanguageChange={handleLanguageChange}
            isListening={speechStatus === 'listening'}
            isSpeechSupported={isSpeechSupported}
            isDemoInput={isDemoInput}
            transcript={transcript}
            interimTranscript={interimTranscript}
            errorMessage={speechError}
            onStartListening={() => {
              setIsDemoInput(false);
              startListening(currentLanguage);
            }}
            onStopListening={stopListening}
            onResetTranscript={() => {
              setIsDemoInput(false);
              resetTranscript();
            }}
            onTranscriptChange={setTranscriptManual}
            onConfirmOrderSetup={(res, isAi) => {
              setIsAiEnhanced(Boolean(isAi));
              setConfirmingParseResult(res);
            }}
            onExecuteCommand={handleExecuteCommand}
            onSpeak={speak}
            onSelectPreset={handleSelectPreset}
            onOpenManualModal={() => setIsManualModalOpen(true)}
          />
        )}

        {activeView === 'orders' && (
          <OrdersListView
            orders={orders}
            onSelectOrder={setSelectedOrder}
            onMarkCompleted={handleMarkCompleted}
            onMarkPending={handleMarkPending}
            onDeleteOrder={handleDeleteOrder}
            onStartVoice={handleStartVoice}
            onOpenManualModal={() => setIsManualModalOpen(true)}
          />
        )}
      </main>

      {/* Floating Success Toast */}
      {successToast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-stone-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-stone-800 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-200 max-w-sm">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex-1 pr-2">
            <p className="text-xs sm:text-sm font-bold text-white">{successToast.message}</p>
            {successToast.sub && (
              <p className="text-[11px] text-stone-400">{successToast.sub}</p>
            )}
          </div>
          <button
            onClick={() => setSuccessToast(null)}
            className="text-stone-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modals */}
      {/* 1. Step 3 & 4: Order Confirmation Modal */}
      {confirmingParseResult && (
        <OrderConfirmationModal
          parseResult={confirmingParseResult}
          currentLanguage={currentLanguage}
          isAiEnhanced={isAiEnhanced}
          onConfirmSave={handleConfirmSaveOrder}
          onCancel={() => setConfirmingParseResult(null)}
          onSpeak={speak}
        />
      )}

      {/* 2. Order Detail & Actions Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateOrder={handleUpdateOrder}
          onDeleteOrder={handleDeleteOrder}
          onSpeak={speak}
        />
      )}

      {/* 3. Manual Entry Fallback Modal */}
      {isManualModalOpen && (
        <ManualOrderModal
          currentLanguage={currentLanguage}
          onSaveManualOrder={handleSaveManualOrder}
          onClose={() => setIsManualModalOpen(false)}
          onSpeak={speak}
        />
      )}

      {/* 4. Voice Command Assistant Response Modal */}
      {activeCommandResult && (
        <VoiceCommandBanner
          commandResult={activeCommandResult}
          matchingOrders={commandMatchingOrders}
          onConfirmCompleteOrder={handleMarkCompleted}
          onSelectOrderToView={order => {
            setActiveCommandResult(null);
            setSelectedOrder(order);
          }}
          onClose={() => setActiveCommandResult(null)}
        />
      )}

      {/* Mobile Bottom Thumb Navigation */}
      <MobileBottomNav
        activeView={activeView}
        onNavigate={setActiveView}
        pendingCount={pendingCount}
      />
    </div>
  );
}
