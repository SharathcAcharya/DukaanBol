import { AppLanguage, LanguageConfig } from './types';

export const LANGUAGE_CONFIGS: Record<AppLanguage, LanguageConfig> = {
  kn: {
    code: 'kn',
    speechCode: 'kn-IN',
    label: 'Kannada / Kanglish',
    nativeLabel: 'ಕನ್ನಡ / Kanglish',
    greeting: 'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಅಂಗಡಿ ಆರ್ಡರ್ ಸೇರಿಸಲು ಸಿದ್ಧರಿದ್ದೀರಾ?',
    listeningPrompt: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ. ಗ್ರಾಹಕರ ಹೆಸರು ಮತ್ತು ಸಾಮಾನುಗಳ ಆರ್ಡರ್ ಹೇಳಿ.',
    saveConfirmationPrompt: (customer: string, itemCount: number) =>
      `${customer} ಅವರ ${itemCount} ಸಾಮಾನುಗಳ ಆರ್ಡರ್ ಖಚಿತಪಡಿಸಿ ಸೇರಿಸಲಾ?`,
    orderSavedSpeech: (customer: string) =>
      `${customer} ಅವರ ಆರ್ಡರ್ ಯಶಸ್ವಿಯಾಗಿ ಸೇವ್ ಆಗಿದೆ!`,
    samplePhrases: [
      {
        title: 'Kanglish Order (Classic)',
        text: 'Ramesh ge two kilos rice and one litre coconut oil add maadu.',
        description: 'Common Bengaluru / Karnataka shop phrase with English quantities.',
      },
      {
        title: 'Pure Kannada Mixed Order',
        text: 'Suresh ge eradu kilo sakkare mathu ondu packet nandini haalu haaku.',
        description: 'Kannada numbers and daily staples.',
      },
      {
        title: 'Multi-Item Order',
        text: 'Anand ge five kilos godi hittu, ardha kilo toor dal mathu 2 litres sunflower oil add maadu.',
        description: 'Flour, dal, oil with fractional quantity (ardha = half).',
      },
      {
        title: 'Check Pending Orders',
        text: 'How many pending orders are there?',
        description: 'Voice query to check store backlog.',
      },
      {
        title: 'Complete Order by Voice',
        text: 'Mark Ramesh order as completed.',
        description: 'Voice command to update status without touching screen.',
      },
    ],
  },
  hi: {
    code: 'hi',
    speechCode: 'hi-IN',
    label: 'Hindi / Hinglish',
    nativeLabel: 'हिंदी / Hinglish',
    greeting: 'नमस्ते! आज के ऑर्डर रिकॉर्ड करने के लिए तैयार हैं?',
    listeningPrompt: 'सुन रहा हूँ। ग्राहक का नाम और सामान का ऑर्डर बोलिए।',
    saveConfirmationPrompt: (customer: string, itemCount: number) =>
      `${customer} के ${itemCount} सामान का ऑर्डर क्या सेव करूँ?`,
    orderSavedSpeech: (customer: string) =>
      `${customer} का ऑर्डर सफलतापूर्वक सेव हो गया है!`,
    samplePhrases: [
      {
        title: 'Hinglish Daily Order',
        text: 'Ramesh ke liye 2 kilo chawal aur 1 litre nariyal tel add karo.',
        description: 'Common North/Central Indian shopkeeper syntax.',
      },
      {
        title: 'Hindi Staples & Milk',
        text: 'Suresh ke liye do kilo chini aur ek packet doodh likho.',
        description: 'Sugar and milk with Hindi numbers.',
      },
      {
        title: 'Multi-Item Ration',
        text: 'Priya ke liye 5 kilo atta, aadha kilo arhar dal aur 2 litre tel likho.',
        description: 'Atta, dal and oil with "aadha" (half).',
      },
      {
        title: 'Check Orders Command',
        text: 'Kitne pending order hai?',
        description: 'Instant vocal backlog audit.',
      },
      {
        title: 'Complete Order Command',
        text: 'Ramesh ka order complete karo.',
        description: 'Mark order completed with speech.',
      },
    ],
  },
  en: {
    code: 'en',
    speechCode: 'en-IN',
    label: 'Indian English',
    nativeLabel: 'English (India)',
    greeting: 'Namaskara! Ready to manage your shop orders?',
    listeningPrompt: "I'm listening. Tell me the customer's name and order.",
    saveConfirmationPrompt: (customer: string, itemCount: number) =>
      `${customer}'s order contains ${itemCount} items. Should I save this order?`,
    orderSavedSpeech: (customer: string) =>
      `${customer}'s order has been saved successfully!`,
    samplePhrases: [
      {
        title: 'Standard Kirana Order',
        text: 'Add 2 kilos of rice and 1 litre of coconut oil for Ramesh.',
        description: 'Standard natural English kirana entry.',
      },
      {
        title: 'Fast Quick Order',
        text: 'Ramesh order two kg rice and one litre coconut oil.',
        description: 'Shortened colloquial format.',
      },
      {
        title: 'Multi-Item Grocery Basket',
        text: 'For Priya add 5 kg atta, 2 packets milk, half kg sugar and 1 bottle shampoo.',
        description: 'Various units: kg, packets, bottles.',
      },
      {
        title: 'Voice Query',
        text: 'How many pending orders are there?',
        description: 'Checks count of open deliveries/pickups.',
      },
      {
        title: 'Voice Completion',
        text: 'Mark Ramesh order as completed.',
        description: 'Hands-free completion when customer pays.',
      },
    ],
  },
};
