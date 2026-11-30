import { OrderItem, UnitType, VoiceParseResult, ParseIntent, AppLanguage } from './types';

// Standard Kirana catalog with multilingual synonyms and typical market prices (INR)
export interface CatalogEntry {
  canonicalName: string;
  defaultUnit: UnitType;
  estimatedPricePerUnit: number;
  synonyms: string[];
}

export const KIRANA_CATALOG: CatalogEntry[] = [
  {
    canonicalName: 'Rice',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 55,
    synonyms: [
      'rice',
      'akki',
      'chawal',
      'sona masoori',
      'basmati',
      'bhatta',
      'arisi',
      'ಅಕ್ಕಿ',
      'ಚಾವಲ್',
      'चावल',
    ],
  },
  {
    canonicalName: 'Coconut Oil',
    defaultUnit: 'litre',
    estimatedPricePerUnit: 180,
    synonyms: [
      'coconut oil',
      'tengina enne',
      'tenginakayi enne',
      'nariyal tel',
      'nariyal ka tel',
      'coconut tel',
      'ತೆಂಗಿನ ಎಣ್ಣೆ',
      'नारियल तेल',
    ],
  },
  {
    canonicalName: 'Sunflower Oil',
    defaultUnit: 'litre',
    estimatedPricePerUnit: 135,
    synonyms: [
      'sunflower oil',
      'cooking oil',
      'oil',
      'enne',
      'tel',
      'refined oil',
      'surya kanti enne',
      'fortune oil',
      'ಎಣ್ಣೆ',
      'ಸೂರ್ಯಕಾಂತಿ ಎಣ್ಣೆ',
      'तेल',
    ],
  },
  {
    canonicalName: 'Sugar',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 44,
    synonyms: ['sugar', 'sakkare', 'chini', 'shakkar', 'sakre', 'ಸಕ್ಕರೆ', 'चीनी', 'शक्कर'],
  },
  {
    canonicalName: 'Wheat / Atta',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 45,
    synonyms: [
      'wheat',
      'atta',
      'godi',
      'gehun',
      'godi hittu',
      'aashirvaad atta',
      'flour',
      'ಗೋಧಿ',
      'ಗೋಧಿ ಹಿಟ್ಟು',
      'आटा',
      'गेहूं',
    ],
  },
  {
    canonicalName: 'Milk',
    defaultUnit: 'packet',
    estimatedPricePerUnit: 26,
    synonyms: ['milk', 'haalu', 'doodh', 'nandini milk', 'amul milk', 'paalu', 'ಹಾಲು', 'ನಂದಿನಿ ಹಾಲು', 'दूध'],
  },
  {
    canonicalName: 'Toor Dal',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 160,
    synonyms: [
      'toor dal',
      'tur dal',
      'togari bele',
      'arhar dal',
      'dal',
      'bele',
      'pappu',
      'ತೊಗರಿ ಬೇಳೆ',
      'ಬೇಳೆ',
      'अरहर दाल',
      'तूर दाल',
      'दाल',
    ],
  },
  {
    canonicalName: 'Moong Dal',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 130,
    synonyms: ['moong dal', 'hesaru bele', 'mung dal', 'yellow dal', 'ಹೆಸರು ಬೇಳೆ', 'मूंग दाल'],
  },
  {
    canonicalName: 'Tea Powder',
    defaultUnit: 'packet',
    estimatedPricePerUnit: 120,
    synonyms: [
      'tea',
      'tea powder',
      'chai patti',
      'chaha',
      'tata tea',
      'red label',
      'chai',
      'ಟೀ ಪುಡಿ',
      'ಚಹಾ',
      'चाय पत्ती',
      'चाय',
    ],
  },
  {
    canonicalName: 'Coffee Powder',
    defaultUnit: 'packet',
    estimatedPricePerUnit: 90,
    synonyms: ['coffee', 'coffee powder', 'filter coffee', 'bru', 'nescafe', 'ಕಾಫಿ ಪುಡಿ', 'कॉफ़ी'],
  },
  {
    canonicalName: 'Soap',
    defaultUnit: 'piece',
    estimatedPricePerUnit: 35,
    synonyms: ['soap', 'sabun', 'mysore sandal', 'lux', 'lifebuoy', 'dove', 'rin soap', 'ಸೋಪು', 'ಸಾಬೂನು', 'साबुन'],
  },
  {
    canonicalName: 'Shampoo',
    defaultUnit: 'bottle',
    estimatedPricePerUnit: 85,
    synonyms: ['shampoo', 'clinic plus', 'sunsilk', 'head and shoulders', 'pantene', 'ಶ್ಯಾಂಪೂ', 'शैम्पू'],
  },
  {
    canonicalName: 'Salt',
    defaultUnit: 'packet',
    estimatedPricePerUnit: 25,
    synonyms: ['salt', 'uppu', 'namak', 'tata salt', 'ಉಪ್ಪು', 'नमक'],
  },
  {
    canonicalName: 'Onions',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 35,
    synonyms: ['onion', 'onions', 'eerulli', 'pyaz', 'kanda', 'vengayam', 'ಈರುಳ್ಳಿ', 'प्याज'],
  },
  {
    canonicalName: 'Potatoes',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 30,
    synonyms: ['potato', 'potatoes', 'aalugadde', 'aloo', 'batata', 'ಆಲೂಗಡ್ಡೆ', 'आलू'],
  },
  {
    canonicalName: 'Tomatoes',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 25,
    synonyms: ['tomato', 'tomatoes', 'tamatar', 'thakkali', 'ಟೊಮೆಟೊ', 'ಟೊಮೇಟೊ', 'टमाटर'],
  },
  {
    canonicalName: 'Rava / Sooji',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 50,
    synonyms: ['rava', 'sooji', 'rave', 'bombay rava', 'suji', 'ರವೆ', 'ರವಾ', 'सूजी', 'रवा'],
  },
  {
    canonicalName: 'Maida',
    defaultUnit: 'kg',
    estimatedPricePerUnit: 48,
    synonyms: ['maida', 'all purpose flour', 'ಮೈದಾ', 'मैदा'],
  },
  {
    canonicalName: 'Ghee',
    defaultUnit: 'litre',
    estimatedPricePerUnit: 320,
    synonyms: ['ghee', 'thuppa', 'nandini ghee', 'ತುಪ್ಪ', 'घी'],
  },
  {
    canonicalName: 'Curd',
    defaultUnit: 'packet',
    estimatedPricePerUnit: 30,
    synonyms: ['curd', 'mosaru', 'dahi', 'yogurt', 'ಮೊಸರು', 'दही'],
  },
  {
    canonicalName: 'Biscuits',
    defaultUnit: 'packet',
    estimatedPricePerUnit: 20,
    synonyms: ['biscuit', 'biscuits', 'parle g', 'marie gold', 'good day', 'ಬಿಸ್ಕತ್ತು', 'बिस्कुट'],
  },
  {
    canonicalName: 'Bread',
    defaultUnit: 'packet',
    estimatedPricePerUnit: 40,
    synonyms: ['bread', 'pav', 'bun', 'ಬ್ರೆಡ್', 'ब्रेड', 'पाव'],
  },
  {
    canonicalName: 'Eggs',
    defaultUnit: 'piece',
    estimatedPricePerUnit: 7,
    synonyms: ['egg', 'eggs', 'mottai', 'ande', 'kodi mottai', 'ಮೊಟ್ಟೆ', 'अंडे', 'अंडा'],
  },
  {
    canonicalName: 'Detergent',
    defaultUnit: 'packet',
    estimatedPricePerUnit: 110,
    synonyms: [
      'detergent',
      'surf',
      'surf excel',
      'tide',
      'detergent powder',
      'washing powder',
      'ಡಿಟರ್ಜೆಂಟ್',
      'ಸರ್ಫ್',
      'डिटर्जेंट',
    ],
  },
  {
    canonicalName: 'Toothpaste',
    defaultUnit: 'piece',
    estimatedPricePerUnit: 65,
    synonyms: ['toothpaste', 'colgate', 'pepsodent', 'paste', 'close up', 'ಟೂತ್‌ಪೇಸ್ಟ್', 'टूथपेस्ट', 'पेस्ट'],
  },
];

// Persistent custom price store helper
const CUSTOM_PRICES_KEY = 'dukaanbol_custom_prices';

export function getCustomPriceCatalog(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CUSTOM_PRICES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function setCustomProductPrice(productName: string, price: number): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getCustomPriceCatalog();
    current[productName.toLowerCase()] = price;
    localStorage.setItem(CUSTOM_PRICES_KEY, JSON.stringify(current));
  } catch {}
}

// Number word mapping including Kannada and Devanagari numerals
const NUMBER_WORDS: Record<string, number> = {
  // English
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  half: 0.5,
  quarter: 0.25,
  // Kannada Transliteration
  ondu: 1,
  ondhu: 1,
  eradu: 2,
  yeradu: 2,
  mooru: 3,
  naalku: 4,
  aidhu: 5,
  aydu: 5,
  aaru: 6,
  eelu: 7,
  elu: 7,
  entu: 8,
  ombhatthu: 9,
  ombattu: 9,
  hatthu: 10,
  hattu: 10,
  ardha: 0.5,
  kaalu: 0.25,
  mukkaalu: 0.75,
  // Native Kannada Script
  'ಒಂದು': 1,
  'ಎರಡು': 2,
  'ಮೂರು': 3,
  'ನಾಲ್ಕು': 4,
  'ಐದು': 5,
  'ಆರು': 6,
  'ಏಳು': 7,
  'ಎಂಟು': 8,
  'ಒಂಬತ್ತು': 9,
  'ಹತ್ತು': 10,
  'ಅರ್ಧ': 0.5,
  'ಕಾಲು': 0.25,
  'ಮುಕ್ಕಾಲು': 0.75,
  '೧': 1,
  '೨': 2,
  '೩': 3,
  '೪': 4,
  '೫': 5,
  // Hindi Transliteration
  ek: 1,
  do: 2,
  teen: 3,
  chaar: 4,
  paanch: 5,
  chhe: 6,
  che: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
  aadha: 0.5,
  paav: 0.25,
  dedh: 1.5,
  dhai: 2.5,
  // Native Devanagari Script
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पांच': 5,
  'छह': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  'आधा': 0.5,
  'पाव': 0.25,
  'डेढ़': 1.5,
  'ढाई': 2.5,
  '१': 1,
  '२': 2,
  '३': 3,
  '४': 4,
  '५': 5,
};

// Unit normalizer
const UNIT_MAP: Record<string, UnitType> = {
  // Kilogram
  kg: 'kg',
  kgs: 'kg',
  kilo: 'kg',
  kilos: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  'ಕಿಲೋ': 'kg',
  'ಕಿಲೋಗ್ರಾಂ': 'kg',
  'किलो': 'kg',
  'किलोग्राम': 'kg',
  // Grams
  g: 'g',
  gm: 'g',
  gms: 'g',
  gram: 'g',
  grams: 'g',
  'ಗ್ರಾಂ': 'g',
  'ग्राम': 'g',
  // Litre
  l: 'litre',
  lt: 'litre',
  ltr: 'litre',
  ltrs: 'litre',
  liter: 'litre',
  liters: 'litre',
  litre: 'litre',
  litres: 'litre',
  'ಲೀಟರ್': 'litre',
  'लीटर': 'litre',
  // Millilitre
  ml: 'ml',
  millilitre: 'ml',
  millilitres: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  'ಮಿಲಿ': 'ml',
  'मिली': 'ml',
  // Packet
  packet: 'packet',
  packets: 'packet',
  pkt: 'packet',
  pkts: 'packet',
  pouch: 'packet',
  pouches: 'packet',
  'ಪ್ಯಾಕೆಟ್': 'packet',
  'ಪಾಕೆಟ್': 'packet',
  'पैकेट': 'packet',
  // Pieces
  piece: 'piece',
  pieces: 'piece',
  pc: 'piece',
  pcs: 'piece',
  item: 'piece',
  items: 'piece',
  nag: 'piece',
  nagalu: 'piece',
  'ಪೀಸ್': 'piece',
  'ನಗ': 'piece',
  'पीस': 'piece',
  // Bottle
  bottle: 'bottle',
  bottles: 'bottle',
  'ಬಾಟಲ್': 'bottle',
  'बोतल': 'bottle',
  // Box
  box: 'box',
  boxes: 'box',
  dabba: 'box',
  dabbas: 'box',
  'ಡಬ್ಬ': 'box',
  'डिब्बा': 'box',
  // Bundle
  bundle: 'bundle',
  bundles: 'bundle',
  kattu: 'bundle',
  'ಕಟ್ಟು': 'bundle',
  'बंडल': 'bundle',
};

// Action / filler words to strip out cleanly
const FILLER_WORDS = [
  'add maadu',
  'add madi',
  'haaku',
  'haku',
  'kodi',
  'kodo',
  'serisu',
  'bareyi',
  'bareyiri',
  'swalpa',
  'thoda',
  'kuch',
  'some',
  'little',
  'ಸ್ವಲ್ಪ',
  'ಆಡ್ ಮಾಡು',
  'ಹಾಕು',
  'ಕೊಡಿ',
  'ಸೇರಿಸು',
  'add karo',
  'daalo',
  'likho',
  'banao',
  'chahiye',
  'add',
  'please',
  'note',
  'write',
  'put',
  'order',
  'ಆರ್ಡರ್',
  'ऑर्डर',
  'ಆಡ್ ಕರೋ',
  'डालो',
  'लिखो',
  'दीजिए',
];

/**
 * Normalizes numbers and fractions in raw text
 */
function normalizeQuantityText(token: string): number | null {
  const clean = token.toLowerCase().trim();

  // Check direct number
  const directNum = parseFloat(clean);
  if (!isNaN(directNum) && directNum > 0) {
    return directNum;
  }

  // Check fraction words like "1/2" or "1.5"
  if (clean === '1/2' || clean === '½') return 0.5;
  if (clean === '1/4' || clean === '¼') return 0.25;
  if (clean === '3/4' || clean === '¾') return 0.75;

  // Check word dictionary
  if (NUMBER_WORDS[clean] !== undefined) {
    return NUMBER_WORDS[clean];
  }

  return null;
}

/**
 * Detects voice commands for order queries or status updates
 */
export function detectVoiceCommand(
  text: string
): { intent: ParseIntent; target?: string; query?: string } | null {
  const lower = text.toLowerCase().trim();

  // 1. Pending count query
  if (
    lower.includes('how many pending') ||
    lower.includes('pending orders count') ||
    lower.includes('pending order eshtu') ||
    lower.includes('kitne pending') ||
    lower.includes('total pending') ||
    lower.includes('pending count') ||
    lower.includes('pending orders ide') ||
    lower.includes('orders pending') ||
    lower.includes('ಎಷ್ಟು ಪೆಂಡಿಂಗ್') ||
    lower.includes('कितने पेंडिंग')
  ) {
    return { intent: 'count_orders', query: text };
  }

  // 2. Complete order command
  const completePatterns = [
    /mark\s+([\p{L}]+)(?:'s)?\s*(?:order)?\s*(?:as)?\s*complet(?:e|ed)/iu,
    /complet(?:e|ed)\s+([\p{L}]+)(?:'s)?\s*order/iu,
    /([\p{L}]+)\s*(?:du|ge|na)?\s*order\s*complete\s*(?:maadu|madi|karo)/iu,
    /([\p{L}]+)\s*ka\s*order\s*complete\s*karo/iu,
    /([\p{L}]+)\s*(?:ಅವರ|ದು|ಗೆ)?\s*(?:ಆರ್ಡರ್)?\s*ಕಂಪ್ಲೀಟ್/iu,
  ];

  for (const regex of completePatterns) {
    const match = lower.match(regex);
    if (match && match[1]) {
      const cleanTarget = cleanCustomerName(match[1]);
      if (cleanTarget) {
        return { intent: 'complete_order', target: cleanTarget };
      }
    }
  }

  // 3. Lookup order command
  const lookupPatterns = [
    /show\s+([\p{L}]+)(?:'s)?\s*(?:pending)?\s*order/iu,
    /find\s+([\p{L}]+)(?:'s)?\s*order/iu,
    /search\s+([\p{L}]+)(?:'s)?\s*order/iu,
    /([\p{L}]+)\s*(?:du|ge|na)\s*(?:pending)?\s*order\s*(?:thorsu|thorisi|nodu)/iu,
    /([\p{L}]+)\s*ka\s*(?:pending)?\s*order\s*(?:dikhao|dhundo)/iu,
    /([\p{L}]+)\s*(?:ಅವರ|ದು|ಗೆ)?\s*ತೋರ್ಸು/iu,
    /([\p{L}]+)\s*का\s*ऑर्डर\s*दिखाओ/iu,
  ];

  for (const regex of lookupPatterns) {
    const match = lower.match(regex);
    if (match && match[1]) {
      const cleanTarget = cleanCustomerName(match[1]);
      if (cleanTarget) {
        return { intent: 'lookup_order', target: cleanTarget };
      }
    }
  }

  return null;
}

/**
 * Cleans extracted customer name and capitalizes it
 */
function cleanCustomerName(raw: string): string {
  let name = raw.trim();
  // Strip trailing grammatical markers
  name = name.replace(/\b(ge|avrige|du|na|ke|liye|ka|ki|ji|order|ಗೆ|ಅವರಿಗೆ|ದು|ನ|के|लिए|का|की|जी|ಆರ್ಡರ್|ऑर्डर)\b/giu, '').trim();
  name = name.replace(/['’]s$/i, '').trim();
  if (!name) return '';
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/**
 * Extracts customer name from text
 */
function extractCustomer(text: string): { customerName?: string; remainingText: string } {
  let remaining = text.trim();

  // Pattern 1: Kannada format: "Ramesh ge ...", "Ramesh avrige ...", "ರಮೇಶ್ ಗೆ..."
  const knPattern = /^([\p{L}\p{M}]+)\s+(ge|avrige|du|na|ಗೆ|ಅವರಿಗೆ|ದು|ನ)(?!\p{L})/iu;
  const knMatch = remaining.match(knPattern);
  if (knMatch) {
    const name = cleanCustomerName(knMatch[1]);
    remaining = remaining.replace(knPattern, '').trim();
    return { customerName: name, remainingText: remaining };
  }

  // Pattern 2: Hindi format: "Ramesh ke liye ...", "Ramesh ka order ...", "रमेश के लिए..."
  const hiPattern = /^([\p{L}\p{M}]+)\s+(ke\s+liye|ka|ki|के\s+लिए|का|की)(?!\p{L})/iu;
  const hiMatch = remaining.match(hiPattern);
  if (hiMatch) {
    const name = cleanCustomerName(hiMatch[1]);
    remaining = remaining.replace(hiPattern, '').trim();
    return { customerName: name, remainingText: remaining };
  }

  // Pattern 3: English prefix / suffix: "For Ramesh ...", "... for Ramesh"
  const enForPrefix = /^for\s+([\p{L}\p{M}]+)(?!\p{L})/iu;
  const enPrefixMatch = remaining.match(enForPrefix);
  if (enPrefixMatch) {
    const name = cleanCustomerName(enPrefixMatch[1]);
    remaining = remaining.replace(enForPrefix, '').trim();
    return { customerName: name, remainingText: remaining };
  }

  const enForSuffix = /\bfor\s+([\p{L}\p{M}]+)(?:'s)?(?:\s+order)?(?:\.|\s)*$/iu;
  const enSuffixMatch = remaining.match(enForSuffix);
  if (enSuffixMatch) {
    const name = cleanCustomerName(enSuffixMatch[1]);
    remaining = remaining.replace(enForSuffix, '').trim();
    return { customerName: name, remainingText: remaining };
  }

  // Pattern 4: "Ramesh's order ..." or "Ramesh order ..."
  const enOrderPrefix = /^([\p{L}\p{M}]+)(?:'s)?\s+(?:order|ge|ke|ಆರ್ಡರ್|ऑर्डर)(?!\p{L})/iu;
  const enOrderMatch = remaining.match(enOrderPrefix);
  if (enOrderMatch && !['two', 'one', 'add', 'how', 'show', 'three', 'four'].includes(enOrderMatch[1].toLowerCase())) {
    const name = cleanCustomerName(enOrderMatch[1]);
    remaining = remaining.replace(enOrderPrefix, '').trim();
    return { customerName: name, remainingText: remaining };
  }

  // Pattern 5: First word looks like a name if it's not a number/keyword
  const firstWordMatch = remaining.match(/^([\p{Lu}\p{L}\p{M}][\p{L}\p{M}]+)\b/u);
  if (firstWordMatch) {
    const candidate = firstWordMatch[1].toLowerCase();
    const isKeyword =
      NUMBER_WORDS[candidate] !== undefined ||
      UNIT_MAP[candidate] !== undefined ||
      KIRANA_CATALOG.some(c => c.synonyms.includes(candidate)) ||
      FILLER_WORDS.some(f => f.toLowerCase() === candidate) ||
      ['add', 'for', 'please', 'two', 'one', 'show', 'mark', 'swalpa', 'thoda'].includes(candidate);

    if (!isKeyword) {
      const name = cleanCustomerName(firstWordMatch[1]);
      remaining = remaining.replace(/^([\p{Lu}\p{L}\p{M}][\p{L}\p{M}]+)\b/u, '').trim();
      return { customerName: name, remainingText: remaining };
    }
  }

  return { customerName: undefined, remainingText: remaining };
}

/**
 * Finds catalog item or creates custom item from candidate string,
 * prioritizing any shopkeeper-customized price stored in LocalStorage.
 */
function matchCatalogItem(rawName: string): { name: string; defaultUnit: UnitType; price: number } {
  const clean = rawName.toLowerCase().trim();
  const customPrices = getCustomPriceCatalog();

  for (const entry of KIRANA_CATALOG) {
    for (const syn of entry.synonyms) {
      if (clean === syn.toLowerCase() || clean.includes(syn.toLowerCase()) || syn.toLowerCase().includes(clean)) {
        const customPrice = customPrices[entry.canonicalName.toLowerCase()];
        return {
          name: entry.canonicalName,
          defaultUnit: entry.defaultUnit,
          price: customPrice !== undefined ? customPrice : entry.estimatedPricePerUnit,
        };
      }
    }
  }

  // Capitalize custom item
  const formattedName = clean
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const customPrice = customPrices[formattedName.toLowerCase()];

  return {
    name: formattedName || 'Grocery Item',
    defaultUnit: 'packet',
    price: customPrice !== undefined ? customPrice : 30, // fallback sample item price
  };
}

/**
 * Main parser: parses Kirana speech transcripts into structured orders or commands
 */
export function parseVoiceInput(
  transcript: string,
  language: AppLanguage = 'en'
): VoiceParseResult {
  const rawTranscript = transcript.trim();
  if (!rawTranscript) {
    return {
      intent: 'unknown',
      items: [],
      rawTranscript: '',
      confidence: 0,
      missingFields: ['customer', 'items'],
      clarificationQuestion: getClarificationQuestion('empty', language),
    };
  }

  // Check voice commands first
  const command = detectVoiceCommand(rawTranscript);
  if (command) {
    return {
      intent: command.intent,
      commandTargetName: command.target,
      commandQuery: command.query,
      items: [],
      rawTranscript,
      confidence: 0.95,
      missingFields: [],
    };
  }

  // Parse as order creation
  let workingText = rawTranscript;

  // Extract customer
  const { customerName, remainingText } = extractCustomer(workingText);
  workingText = remainingText;

  // Strip filler action words
  for (const filler of FILLER_WORDS) {
    const reg = /[a-zA-Z]/.test(filler)
      ? new RegExp(`\\b${filler}\\b`, 'giu')
      : new RegExp(`(?:^|\\s+)${filler}(?:\\s+|$|[.,!?])`, 'giu');
    workingText = workingText.replace(reg, ' ');
  }

  // Split into item segments by conjunctions: "and", "mathu", "ಮತ್ತು", "aur", "और", ","
  const segments = workingText
    .split(/(?:\s+(?:and|mathu|matthe|aur|jothege|plus|\+|ಮತ್ತು|ಮತ್ತೆ|ಜೊತೆಗೆ|और)\s+|,\s*)/iu)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  const items: OrderItem[] = [];
  const missingFields: ('customer' | 'items' | 'quantity')[] = [];

  if (!customerName) {
    missingFields.push('customer');
  }

  // Process each segment for quantity, unit and product
  for (const segment of segments) {
    const tokens = segment
      .split(/\s+/)
      .map(t => t.trim())
      .filter(Boolean);

    if (tokens.length === 0) continue;

    let quantity: number | null = null;
    let unit: UnitType | null = null;
    const productTokens: string[] = [];

    // Parse tokens in this segment
    let i = 0;
    while (i < tokens.length) {
      const token = tokens[i];
      const lowerToken = token.toLowerCase();

      // Check compound fractions like "one and a half" or "ondhu vare" or "eradu vare"
      if (
        (lowerToken === 'ondhu' || lowerToken === 'eradu' || lowerToken === 'one' || lowerToken === 'ಒಂದು' || lowerToken === 'ಎರಡು') &&
        i + 1 < tokens.length &&
        (tokens[i + 1].toLowerCase() === 'vare' || tokens[i + 1].toLowerCase() === 'half' || tokens[i + 1] === 'ವರೆ')
      ) {
        quantity = lowerToken === 'one' || lowerToken === 'ondhu' || lowerToken === 'ಒಂದು' ? 1.5 : 2.5;
        i += 2;
        continue;
      }

      // Check single token quantity
      const parsedQty = normalizeQuantityText(token);
      if (parsedQty !== null && quantity === null) {
        quantity = parsedQty;
        i++;
        continue;
      }

      // Check unit
      if (UNIT_MAP[lowerToken] && unit === null) {
        unit = UNIT_MAP[lowerToken];
        i++;
        continue;
      }

      // Skip words like "of" (e.g. "two kilos of rice")
      if (lowerToken === 'of' || lowerToken === 'kilo' || lowerToken === 'litres' || lowerToken === 'ಕಿಲೋ' || lowerToken === 'किलो') {
        i++;
        continue;
      }

      productTokens.push(token);
      i++;
    }

    const rawProductName = productTokens.join(' ').trim();
    if (rawProductName) {
      const catalogInfo = matchCatalogItem(rawProductName);
      const finalUnit = unit || catalogInfo.defaultUnit;
      const finalQty = quantity !== null && quantity > 0 ? quantity : 1;

      if (quantity === null) {
        missingFields.push('quantity');
      }

      const calculatedTotal = catalogInfo.price * finalQty;

      items.push({
        id: `item-${items.length + 1}-${Math.random().toString(36).slice(2, 6)}`,
        name: catalogInfo.name,
        quantity: finalQty,
        unit: finalUnit,
        pricePerUnit: catalogInfo.price,
        totalPrice: calculatedTotal,
        rawText: segment,
      });
    }
  }

  // Deduplicate items if user said "1 kg rice and 1 kg rice" -> combine quantities
  const mergedItems: OrderItem[] = [];
  for (const item of items) {
    const existing = mergedItems.find(
      m => m.name.toLowerCase() === item.name.toLowerCase() && m.unit === item.unit
    );
    if (existing) {
      existing.quantity += item.quantity;
      if (existing.pricePerUnit) {
        existing.totalPrice = existing.quantity * existing.pricePerUnit;
      }
    } else {
      mergedItems.push(item);
    }
  }

  if (mergedItems.length === 0) {
    missingFields.push('items');
  }

  // Compute confidence
  let confidence = 0.5;
  if (customerName) confidence += 0.25;
  if (mergedItems.length > 0) confidence += 0.25;

  let clarificationQuestion: string | undefined;
  if (missingFields.length > 0) {
    if (missingFields.includes('customer') && missingFields.includes('items')) {
      clarificationQuestion = getClarificationQuestion('empty', language);
    } else if (missingFields.includes('customer')) {
      clarificationQuestion = getClarificationQuestion('missing_customer', language);
    } else if (missingFields.includes('items')) {
      clarificationQuestion = getClarificationQuestion('missing_items', language);
    } else if (missingFields.includes('quantity')) {
      clarificationQuestion = getClarificationQuestion('missing_quantity', language);
    }
  }

  return {
    intent: 'create_order',
    customerName,
    items: mergedItems,
    rawTranscript,
    confidence,
    missingFields: Array.from(new Set(missingFields)),
    clarificationQuestion,
  };
}

/**
 * Returns localized clarification questions
 */
function getClarificationQuestion(
  type: 'empty' | 'missing_customer' | 'missing_items' | 'missing_quantity',
  language: AppLanguage
): string {
  switch (language) {
    case 'kn':
      if (type === 'missing_customer') {
        return 'ಯಾರಿಗೆ ಈ ಆರ್ಡರ್ ಸೇರಿಸಬೇಕು? ದಯವಿಟ್ಟು ಗ್ರಾಹಕರ ಹೆಸರು ಹೇಳಿ.';
      }
      if (type === 'missing_items') {
        return 'ಯಾವ ಸಾಮಾನುಗಳನ್ನು ಸೇರಿಸಬೇಕು? ದಯವಿಟ್ಟು ಸಾಮಾನು ಮತ್ತು ಪ್ರಮಾಣ ಹೇಳಿ.';
      }
      if (type === 'missing_quantity') {
        return 'ಪ್ರಮಾಣ ಸರಿಯಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಎಷ್ಟು ಕಿಲೋ ಅಥವಾ ಲೀಟರ್ ಎಂದು ಪುನರಾವರ್ತಿಸಿ.';
      }
      return 'ಆರ್ಡರ್ ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಗ್ರಾಹಕರ ಹೆಸರು ಮತ್ತು ಸಾಮಾನುಗಳನ್ನು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.';

    case 'hi':
      if (type === 'missing_customer') {
        return 'यह ऑर्डर किसके लिए है? कृपया ग्राहक का नाम बोलिए।';
      }
      if (type === 'missing_items') {
        return 'कौन सा सामान जोड़ना है? कृपया वस्तु और मात्रा बोलिए।';
      }
      if (type === 'missing_quantity') {
        return 'मात्रा समझ नहीं आई। कृपया कितने किलो या लीटर है फिर से बोलिए।';
      }
      return 'ऑर्डर समझ नहीं आया। कृपया ग्राहक का नाम और सामान फिर से बोलिए।';

    case 'en':
    default:
      if (type === 'missing_customer') {
        return "Whose order should I add? Please mention the customer's name.";
      }
      if (type === 'missing_items') {
        return 'Which items should I add? Please specify the product and quantity.';
      }
      if (type === 'missing_quantity') {
        return "Sorry, I couldn't understand the quantity. Could you please repeat it?";
      }
      return "I couldn't clearly understand. Please say the customer name and items again.";
  }
}
