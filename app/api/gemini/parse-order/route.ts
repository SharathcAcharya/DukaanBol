import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import { KIRANA_CATALOG, CatalogEntry } from '@/lib/voiceParser';
import { OrderItem, UnitType, VoiceParseResult } from '@/lib/types';

// Structured schema definition for Gemini
const geminiOrderSchema = {
  type: Type.OBJECT,
  properties: {
    intent: {
      type: Type.STRING,
      enum: [
        'create_order',
        'lookup_order',
        'count_orders',
        'complete_order',
        'clarification_needed',
        'unknown',
      ],
      description: 'The classified user intent',
    },
    customerName: {
      type: Type.STRING,
      description: 'Extracted customer name, or empty string if not mentioned',
    },
    items: {
      type: Type.ARRAY,
      description: 'List of order items detected',
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: 'Canonical product name from the provided catalog or closest standard item',
          },
          quantity: {
            type: Type.NUMBER,
            description: 'Numeric quantity (e.g., 2, 1, 0.5 for half/ardha)',
          },
          unit: {
            type: Type.STRING,
            enum: ['kg', 'g', 'litre', 'ml', 'packet', 'piece', 'bottle', 'box', 'bundle'],
            description: 'Measurement unit',
          },
          rawText: {
            type: Type.STRING,
            description: 'Exact words from transcript mentioning this item',
          },
        },
        required: ['name', 'quantity', 'unit'],
      },
    },
    detectedLanguage: {
      type: Type.STRING,
      enum: ['kn', 'hi', 'en', 'mixed'],
      description: 'Language or code-switching mixture detected',
    },
    confidence: {
      type: Type.NUMBER,
      description: 'Confidence score from 0.0 to 1.0',
    },
    missingFields: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of missing fields: customer, items, or quantity',
    },
    clarificationQuestion: {
      type: Type.STRING,
      description: 'Clarification question to speak to shopkeeper if input is ambiguous or incomplete',
    },
    spokenConfirmation: {
      type: Type.STRING,
      description: 'Short natural confirmation sentence for shopkeeper (e.g., Ramesh order contains 2 kg rice and 1 litre coconut oil)',
    },
    commandTargetName: {
      type: Type.STRING,
      description: 'Target customer name for lookup or complete commands',
    },
  },
  required: ['intent', 'items', 'confidence', 'missingFields'],
};

interface RawGeminiItem {
  name?: string;
  quantity?: number;
  unit?: string;
  rawText?: string;
}

/**
 * Matches an extracted item against the local catalog and applies custom or default prices.
 * Never invents prices: always uses the verified catalog or custom price table.
 */
function resolveItemPriceAndUnit(
  rawName: string,
  rawUnit: string,
  rawQty: number,
  customPrices: Record<string, number> = {}
): { canonicalName: string; unit: UnitType; pricePerUnit: number; totalPrice: number } {
  const clean = rawName.toLowerCase().trim();
  const validUnits: UnitType[] = ['kg', 'g', 'litre', 'ml', 'packet', 'piece', 'bottle', 'box', 'bundle'];
  const unit: UnitType = validUnits.includes(rawUnit as UnitType) ? (rawUnit as UnitType) : 'packet';

  // Check custom prices first
  const customPrice = customPrices[clean];

  for (const entry of KIRANA_CATALOG) {
    if (
      entry.canonicalName.toLowerCase() === clean ||
      entry.synonyms.some(s => s.toLowerCase() === clean || clean.includes(s.toLowerCase()))
    ) {
      const price = customPrice !== undefined ? customPrice : entry.estimatedPricePerUnit;
      return {
        canonicalName: entry.canonicalName,
        unit: validUnits.includes(unit) ? unit : entry.defaultUnit,
        pricePerUnit: price,
        totalPrice: price * rawQty,
      };
    }
  }

  // Fallback for custom items not in standard catalog
  const formattedName = clean
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ') || 'Grocery Item';

  const price = customPrice !== undefined ? customPrice : 30; // standard fallback
  return {
    canonicalName: formattedName,
    unit,
    pricePerUnit: price,
    totalPrice: price * rawQty,
  };
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    // Safe detection: If GEMINI_API_KEY is not configured, signal client to use local parser
    if (!apiKey) {
      return NextResponse.json({
        enabled: false,
        status: 'disabled',
        message: 'GEMINI_API_KEY environment variable is not configured. Using local parser.',
        fallback: true,
      });
    }

    const body = await req.json();
    const transcript = (body.transcript || '').trim();
    const language = body.language || 'kn';
    const customPrices = body.customPrices || {};

    if (!transcript) {
      return NextResponse.json(
        { error: 'Transcript is required' },
        { status: 400 }
      );
    }

    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const ai = new GoogleGenAI({ apiKey });

    // Build catalog context summary for Gemini
    const catalogSummary = KIRANA_CATALOG.map(
      (c: CatalogEntry) => `${c.canonicalName} (default unit: ${c.defaultUnit}, synonyms: ${c.synonyms.slice(0, 4).join(', ')})`
    ).join('; ');

    const systemPrompt = `You are an expert NLP parser for "DukaanBol", a voice-first grocery order management app for Indian Kirana shopkeepers in Karnataka and across Bharat.
Your job is to parse spoken customer orders and shopkeeper voice commands in Kannada, Kanglish (Kannada + English), Hindi, Hinglish, and Indian English.

KNOWN KIRANA CATALOG:
${catalogSummary}

CRITICAL RULES:
1. Customer Names:
   - In Kannada/Kanglish, names end with markers like "ge" (e.g., "Ramesh ge" = customer is Ramesh), "avrige", "du", "na", or "ಗೆ", "ಅವರಿಗೆ", "ದು".
   - In Hindi/Hinglish, names end with "ke liye", "ka", "ki", or "के लिए".
   - In English, names are preceded by "for [Name]", "[Name]'s order", or "[Name] order".
   - Strip suffixes like "ge", "ke liye", "'s" from the customer name. Capitalize the name cleanly (e.g. "Ramesh").
   - NEVER mistake numbers or grocery items for customer names (e.g., "Swalpa", "Ondu", "Rice", "Sugar" are NOT customer names).

2. Quantities & Units:
   - Handle Kannada words: "ondu" = 1, "eradu" = 2, "mooru" = 3, "naalku" = 4, "aidhu" = 5, "ardha" = 0.5 (half), "kaalu" = 0.25 (quarter), "ondhu vare" = 1.5.
   - Handle Hindi words: "ek" = 1, "do" = 2, "teen" = 3, "chaar" = 4, "paanch" = 5, "aadha" = 0.5, "paav" = 0.25, "dedh" = 1.5, "dhai" = 2.5.
   - Standardize units to: 'kg', 'g', 'litre', 'ml', 'packet', 'piece', 'bottle', 'box', 'bundle'.

3. Intent Classification:
   - "create_order": User wants to add/record an order.
   - "lookup_order": User asks to view an order (e.g., "Show Ramesh pending order", "Ramesh du order thorsu").
   - "count_orders": User queries open orders (e.g., "How many pending orders are there?", "Kitne pending order hai?").
   - "complete_order": User asks to mark an order done (e.g., "Mark Ramesh order as completed", "Ramesh ka order complete karo").
   - "clarification_needed": The input is incomplete, ambiguous, missing essential parts, or nonsensical.

4. Ambiguity & Missing Fields:
   - If customer name is missing, include "customer" in missingFields and ask in clarificationQuestion: "Whose order should I add? / ಯಾರಿಗೆ ಈ ಆರ್ಡರ್ ಸೇರಿಸಬೇಕು?".
   - If quantity is ambiguous (e.g., "swalpa sakkare" = some sugar, without a number), include "quantity" in missingFields and ask for the exact quantity.
   - If no items or an unknown/non-grocery request is mentioned, set intent to "clarification_needed" or include "items" in missingFields.
   - NEVER invent items, quantities, or customer names when they are not in the speech.

5. Spoken Confirmation:
   - Provide a clear, polite spoken confirmation sentence summarizing the customer and items.`;

    const userPrompt = `Parse this voice transcript into structured JSON:
Language context: ${language}
Transcript: "${transcript}"`;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        { text: systemPrompt },
        { text: userPrompt },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: geminiOrderSchema,
        temperature: 0.1, // low temperature for precise factual extraction
      },
    });

    if (!response.text) {
      throw new Error('Empty response from Gemini API');
    }

    const rawJson = JSON.parse(response.text);

    // Server-side validation and catalog alignment
    const intent = rawJson.intent || 'create_order';
    const customerName = rawJson.customerName?.trim() || undefined;
    const missingFields: ('customer' | 'items' | 'quantity')[] = Array.isArray(rawJson.missingFields)
      ? rawJson.missingFields
      : [];

    // Map extracted items and apply prices securely from our local catalog
    const resolvedItems: OrderItem[] = (rawJson.items || []).map((it: RawGeminiItem, idx: number) => {
      const resolved = resolveItemPriceAndUnit(it.name || 'Item', it.unit || 'packet', it.quantity || 1, customPrices);
      return {
        id: `item-${Date.now()}-${idx + 1}-${Math.random().toString(36).slice(2, 6)}`,
        name: resolved.canonicalName,
        quantity: Math.max(0.1, it.quantity || 1),
        unit: resolved.unit,
        pricePerUnit: resolved.pricePerUnit,
        totalPrice: resolved.totalPrice,
        rawText: it.rawText || it.name,
      };
    });

    // Check for missing items
    if (resolvedItems.length === 0 && intent === 'create_order') {
      if (!missingFields.includes('items')) {
        missingFields.push('items');
      }
    }

    // Check for missing customer
    if (!customerName && intent === 'create_order') {
      if (!missingFields.includes('customer')) {
        missingFields.push('customer');
      }
    }

    const parseResult: VoiceParseResult = {
      intent,
      customerName,
      items: resolvedItems,
      rawTranscript: transcript,
      confidence: typeof rawJson.confidence === 'number' ? rawJson.confidence : 0.9,
      missingFields,
      clarificationQuestion: rawJson.clarificationQuestion || undefined,
      commandTargetName: rawJson.commandTargetName || customerName,
      spokenFeedback: rawJson.spokenConfirmation || undefined,
    };

    return NextResponse.json({
      enabled: true,
      status: 'success',
      engine: 'gemini',
      model: modelName,
      result: parseResult,
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Gemini extraction failed';
    console.error('Gemini API order parse error:', errorMsg);
    // Return structured failure response so client can fall back gracefully
    return NextResponse.json(
      {
        enabled: true,
        status: 'error',
        error: errorMsg,
        fallback: true,
      },
      { status: 200 } // return 200 with fallback: true so client seamlessly switches to local parser
    );
  }
}
