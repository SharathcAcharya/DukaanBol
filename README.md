# DukaanBol (ದೂಕಾನ್ ಬೋಲ್ / दुकान बोल)
### Voice-First Order Management for Local Indian Kirana Shops & Grocery Vendors
*Built for the Scaler × Wispr Flow Build for Bharat Prototype Challenge*

[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4.3-38bdf8?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![Web Speech API](https://img.shields.io/badge/Web_Speech_API-Native-orange)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ed?style=flat&logo=docker)](https://www.docker.com/)
[![Zero External Keys Required](https://img.shields.io/badge/API_Keys-0_Required-success)](#)

---

## 1. Problem Statement & The Kirana Reality

Across India, over **13 million Kirana shops** (neighbourhood grocery mom-and-pop stores) form the backbone of the retail economy. During morning and evening peak hours, a single shopkeeper faces an intense rush:
- Multiple walk-in customers placing rapid verbal orders simultaneously.
- Phone calls from regular patrons dictating weekly ration lists.
- WhatsApp voice messages and handwritten notes scattered on slips of paper.

In this high-pressure, noisy shop environment:
- Shopkeepers miss individual items or record incorrect quantities.
- Handwritten slips get lost, leading to customer disputes and delayed pickups.
- Traditional software (billing POS, spreadsheets, inventory apps) requires tedious typing and screen navigation that shopkeepers simply do not have time for while weighing grains or packing oil packets.

### The Solution: DukaanBol
**DukaanBol** (*"Shop Speaks"*) is an accessible, voice-first order recording and tracking web application designed specifically for Indian shopkeepers. Instead of typing, the shopkeeper simply taps a large microphone button and speaks naturally in **Kannada, Kanglish (Kannada + English), Hindi, Hinglish, or Indian English**.

DukaanBol extracts the customer name, items, quantities, and units, verifies the order by reading it aloud to the shopkeeper, and saves it into an organized pending order queue—all in seconds.

---

## 2. Key Features

### 🎙️ 1. Native Voice Order Recording
- **One-Tap Microphone**: Prominent, high-contrast mic button with visual audio ripple animation.
- **Natural Dialect Understanding**: Handles real-world multilingual phrases such as:
  > *"Ramesh ge two kilos rice and one litre coconut oil add maadu."*
- **Intelligent Extraction Engine**: Identifies:
  - Customer name (`Ramesh`)
  - Products (`Rice`, `Coconut Oil`)
  - Quantities & Units (`2 kg`, `1 litre`)
  - Estimated basket total based on local market benchmarks.
- **Multilingual Support**:
  - **Kannada / Kanglish (`kn-IN`)**: Handles Kannada prefixes/suffixes (`ge`, `du`, `avrige`, `add maadu`, `haaku`, `kodi`, `sakkare`, `haalu`, `bele`, etc.).
  - **Hindi / Hinglish (`hi-IN`)**: Handles Hindi order syntax (`ke liye`, `add karo`, `chawal`, `chini`, `doodh`, `tel`, etc.).
  - **Indian English (`en-IN`)**: Natural Indian English retail diction.

### 🔊 2. Spoken Voice Feedback (SpeechSynthesis)
- **Zero-Guess Confirmation Loop**: The app **never** saves an unconfirmed order.
- Reads the parsed order aloud in natural speech:
  > *"Ramesh's order contains two kilos of rice and one litre of coconut oil. Should I save this order?"*
- Verbal confirmation upon saving:
  > *"Order saved successfully!"*
- Mute/unmute toggle in the navbar for noisy or quiet store moments.

### ⚡ 3. Voice Commands for Existing Orders
Shopkeepers can inspect and manage orders completely hands-free:
- **Audit Open Orders**: *"How many pending orders are there?"* &rarr; Spoken reply: *"You have 3 pending orders."*
- **Find Orders**: *"Show Ramesh's pending order."* &rarr; Filters and opens Ramesh's order card.
- **Hands-Free Completion**: *"Mark Ramesh's order as completed."* &rarr; Confirms customer identity and marks order fulfilled.
- **Ambiguity Guard**: If multiple orders match a name, the app prompts the shopkeeper to choose rather than guessing.

### 🛡️ 4. Noise, Accents & Error Resilience
- **Live Editable Transcript**: If shop noise causes a slight mishear, the shopkeeper can tap **Edit** and correct the transcript with one touch.
- **Clarification Prompts**: If a customer name or product quantity is missing, DukaanBol asks:
  - *"Whose order should I add? Please mention the customer's name."*
  - *"Sorry, I couldn't understand the quantity. Could you please repeat it?"*
- **Manual Keyboard Fallback**: Accessible modal with quick one-click chips for popular items (Rice, Sugar, Milk, Dal, Atta, Oil) if microphone is unavailable or blocked.

### ✨ 5. Optional Google Gemini API Integration
DukaanBol features an optional server-side integration with **Google Gemini (`@google/genai` SDK)** using the fast and cost-effective **`gemini-2.5-flash`** model:
- **Server-Side Security**: `GEMINI_API_KEY` is kept strictly on the Next.js server (`/api/gemini/parse-order`) and never exposed to the client browser.
- **Enhanced Code-Switching**: Provides advanced multilingual NLU across complex mixed Kannada-English (Kanglish), Hindi-English (Hinglish), and regional dialects.
- **Strict Structured JSON Schema**: Responses are constrained to a rigid JSON schema (`Type.OBJECT`) and validated server-side.
- **Zero Hallucination / Price Safety**: Gemini never invents prices or product catalogs. Items are matched against the local Kirana catalog and custom prices.
- **Graceful Fallback Guarantee**: If `GEMINI_API_KEY` is not set, times out, or fails, DukaanBol automatically and seamlessly falls back to its deterministic local parser without losing the transcript.
- **Explicit Shopkeeper Confirmation**: Gemini NEVER directly creates, modifies, or completes an order. The parsed result is displayed to the shopkeeper for explicit review before saving.

### 📋 6. Kirana Order Book & WhatsApp Slip Generator
- **Persistent Storage**: Saved persistently in browser `LocalStorage` (retains orders across page refreshes and browser restarts).
- **Status Workflows**: Categorized into **Pending** (packing/pickup required) and **Completed** (delivered/paid).
- **1-Click WhatsApp Slip**: Generates a clean, formatted text bill that can be copied directly to WhatsApp for customers or delivery boys.
- **Print Receipt**: Quick browser print styling for physical order chits.

### 🧪 6. Judge & Demo Test Drawer
A dedicated evaluation drawer is built right into the interface so judges can test every feature instantly, even without microphone access or in quiet environments:
- Kanglish Order (Benchmark): `"Ramesh ge two kilos rice and one litre coconut oil add maadu."`
- Pure Kannada Order: `"Suresh ge eradu kilo sakkare mathu ondu packet nandini haalu haaku."`
- Hindi Order: `"Ramesh ke liye 2 kilo chawal aur 1 litre nariyal tel add karo."`
- English Multi-Item: `"Add 5 kg atta, 2 litres sunflower oil, and half kg toor dal for Priya."`
- Voice Count Query: `"How many pending orders are there?"`
- Voice Complete Action: `"Mark Ramesh order as completed."`

---

## 3. Technology Stack & Architecture

- **Framework**: Next.js 16 (App Router) with React 19 and TypeScript.
- **Styling**: Tailwind CSS v4 with custom Kirana-inspired warm palette (`#E65100` saffron/amber, `#FDFBF7` clean background, `#15803D` emerald success).
- **Icons**: Lucide React.
- **Speech Recognition**: Browser-native Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`).
- **Speech Synthesis**: Browser-native `window.speechSynthesis` with Indian accent matching (`kn-IN`, `hi-IN`, `en-IN`).
- **Data Persistence**: Client-side `LocalStorage` with automatic schema validation and sample seed data.
- **Celebration Effects**: Canvas Confetti for order confirmation delight.
- **Containerization**: Multi-stage Dockerfile and Docker Compose.
- **Zero Secrets**: Completely functional without `.env` keys, paid third-party AI APIs, or external server dependencies.

---

## 4. Getting Started

### Option A: Running with Docker Compose (Recommended for Judges)

The application starts with a single command:

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) in your browser (Google Chrome or Microsoft Edge recommended for full Web Speech API support).

To stop the container:
```bash
docker compose down
```

### Option B: Running Locally with Node / pnpm

Requirements: Node.js 20+ and pnpm (or npm).

```bash
# 1. Install dependencies
pnpm install

# 2. Run development server
pnpm dev

# Or build and run production server
pnpm build
pnpm start
```

Visit [http://localhost:3000](http://localhost:3000).

---

## 5. Microphone Permissions & Browser Compatibility

1. **Recommended Browsers**:
   - **Google Chrome** (Desktop & Android): Full native support for Web Speech Recognition and Speech Synthesis.
   - **Microsoft Edge** (Desktop): Full native support for Web Speech Recognition and Speech Synthesis.
   - **Safari / Firefox**: Fully supports Speech Synthesis; if Speech Recognition is unsupported or permission is denied, DukaanBol gracefully shows the **Manual Fallback** and **Judge Demo Drawer** without crashing or blocking the app.
2. **Granting Microphone Access**:
   - When you click "Speak an Order" or the microphone button, your browser will prompt for microphone permission. Click **Allow**.
   - If blocked accidentally, click the lock/tune icon in the browser address bar and toggle Microphone to **Allow**, then refresh the page.
3. **Offline / Demo Mode**:
   - If you do not have a microphone or are in a noisy room, click any sample in the **Quick Demo & Evaluation Mode** drawer to test the exact parsing and confirmation loop.

---

## 6. Project Structure

```
DukaanBol/
├── app/
│   ├── globals.css           # Tailwind CSS imports & custom voice ripple animations
│   ├── layout.tsx            # App root layout with mobile viewport config
│   └── page.tsx              # Main state coordinator & view switcher
├── components/
│   ├── Navbar.tsx            # Brand header, language toggle & audio mute
│   ├── MobileBottomNav.tsx   # Mobile-friendly thumb navigation
│   ├── DashboardView.tsx     # Metrics, greeting, quick speak CTA & recent orders
│   ├── VoiceOrderView.tsx    # Live microphone stage, audio pulse & editable transcript
│   ├── OrderConfirmationModal.tsx # Step 3 & 4 confirmation dialog with spoken TTS
│   ├── OrdersListView.tsx    # All orders table, search bar & status filters
│   ├── OrderDetailModal.tsx  # Detailed line items, receipt print & WhatsApp slip
│   ├── ManualOrderModal.tsx  # Keyboard entry fallback with popular item chips
│   ├── VoiceCommandBanner.tsx # Assistant responses for voice queries & status updates
│   └── DemoPresetDrawer.tsx  # One-click evaluation presets for competition judges
├── lib/
│   ├── types.ts              # TypeScript interfaces (Order, OrderItem, ParseResult, etc.)
│   ├── languageConfig.ts     # Kannada, Hindi, and English prompts and dialects
│   ├── voiceParser.ts        # Multilingual Kirana NLP parser with catalog synonyms
│   ├── orderStorage.ts       # LocalStorage persistence & seed data management
│   ├── useSpeechRecognition.ts # Web Speech API recognition hook
│   └── useSpeechSynthesis.ts # Web Speech API SpeechSynthesis hook
├── Dockerfile                # Multi-stage production container build
├── docker-compose.yml        # Zero-config Docker Compose runner
├── .dockerignore             # Clean build exclusions
├── .env.example              # Documented zero-secret environment file
├── DEMO_SCRIPT.md            # Under 3-minute video walkthrough script for judges
├── PITCH_DECK.md             # Scaler x Wispr Flow pitch deck outline
└── README.md                 # Complete documentation (this file)
```

---

## 7. Known Limitations & Roadmap for Production

| Current Prototype Scope | Production Roadmap (with Wispr Flow) |
|---|---|
| Browser Web Speech API (depends on browser engine) | Native **Wispr Flow SDK** for low-latency, edge-powered whisper transcription on mobile |
| Local catalog of 25+ daily Kirana staples | Dynamic custom catalog sync per shopkeeper (barcodes, local brand variants) |
| Client-side LocalStorage | Cloud sync with phone number login and multi-device support (owner + helper boy) |
| WhatsApp text slip export | Direct **WhatsApp Cloud API** integration to receive voice notes directly from customers |
| Desktop & Mobile Web | PWA with offline caching and Android APK packaged with React Native / Capacitor |

---

## 8. Scaler × Wispr Flow Build for Bharat Submission

- **Track**: Build for Bharat – Voice-First Commerce & Kirana Productivity
- **Target Audience**: Indian Kirana shop owners, grocery merchants, local vendors
- **Language Focus**: Kannada, Kanglish, Hindi, Hinglish, Indian English
- **Live Demo Link**: Ready for local inspection via `docker compose up --build` or `pnpm dev`
- **Zero Secrets Guarantee**: The application runs completely without requiring external API keys, credit cards, or proprietary cloud tokens.
