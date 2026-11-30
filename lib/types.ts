export type OrderStatus = 'pending' | 'completed' | 'cancelled';

export type UnitType =
  | 'kg'
  | 'g'
  | 'litre'
  | 'ml'
  | 'packet'
  | 'piece'
  | 'bottle'
  | 'box'
  | 'bundle';

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unit: UnitType;
  pricePerUnit?: number;
  totalPrice?: number;
  rawText?: string;
}

export interface Order {
  id: string; // e.g. DKB-1042
  customerName: string;
  customerPhone?: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  notes?: string;
  transcript?: string;
  language?: 'kn' | 'hi' | 'en';
  source: 'voice' | 'manual' | 'demo';
  totalEstimatedAmount?: number;
}

export type ParseIntent =
  | 'create_order'
  | 'lookup_order'
  | 'count_orders'
  | 'complete_order'
  | 'unknown';

export interface VoiceParseResult {
  intent: ParseIntent;
  customerName?: string;
  items: OrderItem[];
  rawTranscript: string;
  confidence: number;
  missingFields: ('customer' | 'items' | 'quantity')[];
  clarificationQuestion?: string;
  commandTargetName?: string;
  commandQuery?: string;
  spokenFeedback?: string;
}

export type AppLanguage = 'kn' | 'hi' | 'en';

export interface LanguageConfig {
  code: AppLanguage;
  speechCode: string; // e.g., 'kn-IN', 'hi-IN', 'en-IN'
  label: string;
  nativeLabel: string;
  greeting: string;
  listeningPrompt: string;
  saveConfirmationPrompt: (customer: string, itemCount: number) => string;
  orderSavedSpeech: (customer: string) => string;
  samplePhrases: {
    title: string;
    text: string;
    description: string;
  }[];
}
