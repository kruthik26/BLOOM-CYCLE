export type SupportedLanguage = 'en' | 'kn' | 'hi' | 'te' | 'ta';

export const LANGUAGE_OPTIONS: Array<{ code: SupportedLanguage; label: string; native: string }> = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'kn', label: 'Kannada', native: 'Kannada (ಕನ್ನಡ)' },
  { code: 'hi', label: 'Hindi', native: 'Hindi (हिन्दी)' },
  { code: 'te', label: 'Telugu', native: 'Telugu (తెలుగు)' },
  { code: 'ta', label: 'Tamil', native: 'Tamil (தமிழ்)' },
];

export const TRANSLATIONS: Record<
  SupportedLanguage,
  {
    nav: {
      home: string;
      shop: string;
      events: string;
      story: string;
      previousWork: string;
      impact: string;
      customDesign: string;
      contact: string;
    };
    hero: {
      headlinePart1: string;
      headlineHighlight: string;
      subtitle: string;
      shopBtn: string;
      planEventBtn: string;
      impactBtn: string;
      wasteCollected: string;
      wasteReused: string;
      productsCrafted: string;
      eventsDecorated: string;
    };
    sections: {
      donateHeading: string;
      feedbackHeading: string;
      storeMapHeading: string;
    };
  }
> = {
  en: {
    nav: {
      home: 'Home',
      shop: 'Shop',
      events: 'Event Decorations',
      story: 'Our Story',
      previousWork: 'Previous Work',
      impact: 'Environmental Impact',
      customDesign: 'Create Custom Design',
      contact: 'Contact Us',
    },
    hero: {
      headlinePart1: 'From Forgotten Flowers to',
      headlineHighlight: 'Beautiful Memories.',
      subtitle:
        'Transforming discarded flowers into meaningful products, extraordinary decorations and a greener tomorrow.',
      shopBtn: 'Shop Products',
      planEventBtn: 'Plan an Event',
      impactBtn: 'Explore Our Impact',
      wasteCollected: 'Waste Collected (1 Yr)',
      wasteReused: 'Waste Reused (1 Yr)',
      productsCrafted: 'Products Crafted',
      eventsDecorated: 'Events Decorated',
    },
    sections: {
      donateHeading: 'Donate Your Flowers — Free Pickup Scheduler',
      feedbackHeading: 'Customer Reviews & Event Feedback',
      storeMapHeading: 'Visit & Locate Bloom Cycle Store',
    },
  },
  kn: {
    nav: {
      home: 'ಮುಖಪುಟ',
      shop: 'ಮಳಿಗೆ',
      events: 'ಕಾರ್ಯಕ್ರಮ ಅಲಂಕಾರ',
      story: 'ನಮ್ಮ ಕಥೆ',
      previousWork: 'ಹಿಂದಿನ ಕೆಲಸಗಳು',
      impact: 'ಪರಿಸರ ಪ್ರಭಾವ',
      customDesign: 'ನಿಮ್ಮ ವಿನ್ಯಾಸ ರಚಿಸಿ',
      contact: 'ಸಂಪರ್ಕಿಸಿ',
    },
    hero: {
      headlinePart1: 'ಮರೆತ ಹೂವುಗಳಿಂದ',
      headlineHighlight: 'ಸುಂದರ ನೆನಪುಗಳತ್ತ.',
      subtitle:
        'ತ್ಯಾಜ್ಯ ಹೂವುಗಳನ್ನು ಅರ್ಥಪೂರ್ಣ ಉತ್ಪನ್ನಗಳು, ಭವ್ಯ ಅಲಂಕಾರಗಳು ಮತ್ತು ಹಸಿರು ನಾಳೆಯಾಗಿ ಪರಿವರ್ತಿಸುತ್ತಿದ್ದೇವೆ.',
      shopBtn: 'ಉತ್ಪನ್ನಗಳನ್ನು ಖರೀದಿಸಿ',
      planEventBtn: 'ಕಾರ್ಯಕ್ರಮ ಯೋಜಿಸಿ',
      impactBtn: 'ನಮ್ಮ ಪ್ರಭಾವ ನೋಡಿ',
      wasteCollected: 'ಸಂಗ್ರಹಿಸಿದ ಹೂವಿನ ತ್ಯಾಜ್ಯ',
      wasteReused: 'ಮರುಬಳಕೆ ಮಾಡಿದ ಹೂವು',
      productsCrafted: 'ತಯಾರಿಸಿದ ಉತ್ಪನ್ನಗಳು',
      eventsDecorated: 'ಅಲಂಕರಿಸಿದ ಕಾರ್ಯಕ್ರಮಗಳು',
    },
    sections: {
      donateHeading: 'ನಿಮ್ಮ ಹೂವುಗಳನ್ನು ದಾನ ಮಾಡಿ — ಉಚಿತ ಪಿಕಪ್',
      feedbackHeading: 'ಗ್ರಾಹಕರ ವಿಮರ್ಶೆಗಳು ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ',
      storeMapHeading: 'ಬ್ಲೂಮ್ ಸೈಕಲ್ ಮಳಿಗೆಯನ್ನು ಭೇಟಿ ಮಾಡಿ',
    },
  },
  hi: {
    nav: {
      home: 'होम',
      shop: 'शॉप',
      events: 'इवेंट सजावट',
      story: 'हमारी कहानी',
      previousWork: 'पिछले कार्य',
      impact: 'पर्यावरण प्रभाव',
      customDesign: 'कस्टम डिज़ाइन बनाएं',
      contact: 'संपर्क करें',
    },
    hero: {
      headlinePart1: 'भूले हुए फूलों से',
      headlineHighlight: 'खूबसूरत यादों तक।',
      subtitle:
        'बेकार फूलों को सार्थक उत्पादों, अद्भुत सजावट और एक हरे-भरे कल में बदलना।',
      shopBtn: 'उत्पाद खरीदें',
      planEventBtn: 'इवेंट बुक करें',
      impactBtn: 'हमारा प्रभाव देखें',
      wasteCollected: 'एकत्रित फूल कचरा',
      wasteReused: 'पुनः उपयोग किए गए फूल',
      productsCrafted: 'निर्मित उत्पाद',
      eventsDecorated: 'सजाए गए इवेंट',
    },
    sections: {
      donateHeading: 'अपने फूल दान करें — मुफ्त पिकअप शेड्यूलर',
      feedbackHeading: 'ग्राहक समीक्षाएं और प्रतिक्रिया',
      storeMapHeading: 'ब्लूम साइकिल स्टोर का स्थान देखें',
    },
  },
  te: {
    nav: {
      home: 'హోమ్',
      shop: 'షాప్',
      events: 'ఈవెంట్ అలంకరణలు',
      story: 'మా కథ',
      previousWork: 'గత ప్రాజెక్టులు',
      impact: 'పర్యావరణ ప్రభావం',
      customDesign: 'కస్టమ్ డిజైన్ చేయండి',
      contact: 'సంప్రదించండి',
    },
    hero: {
      headlinePart1: 'మరచిపోయిన పూల నుండి',
      headlineHighlight: 'అందమైన జ్ఞాపకాల వరకు.',
      subtitle:
        'వృథా పూలను అర్థవంతమైన ఉత్పత్తులు, అద్భుతమైన అలంకరణలు మరియు పచ్చని భవిష్యత్తుగా మారుస్తున్నాము.',
      shopBtn: 'ఉత్పత్తులు కొనండి',
      planEventBtn: 'ఈవెంట్ ప్లాన్ చేయండి',
      impactBtn: 'మా ప్రభావం చూడండి',
      wasteCollected: 'సేకరించిన పూల వ్యర్థాలు',
      wasteReused: 'తిరిగి వాడిన పూలు',
      productsCrafted: 'తయారు చేసిన ఉత్పత్తులు',
      eventsDecorated: 'అలంకరించిన ఈవెంట్లు',
    },
    sections: {
      donateHeading: 'మీ పూలను దానం చేయండి — ఉచిత పికప్',
      feedbackHeading: 'కస్టమర్ సమీక్షలు & అభిప్రాయం',
      storeMapHeading: 'బ్లూమ్ సైకిల్ స్టోర్‌ను సందర్శించండి',
    },
  },
  ta: {
    nav: {
      home: 'முகப்பு',
      shop: 'கடை',
      events: 'நிகழ்வு அலங்காரம்',
      story: 'எங்கள் கதை',
      previousWork: 'முந்தைய பணிகள்',
      impact: 'சுற்றுச்சூழல் தாக்கம்',
      customDesign: 'தனிப்பயன் வடிவமைப்பு',
      contact: 'தொடர்பு கொள்ள',
    },
    hero: {
      headlinePart1: 'மறக்கப்பட்ட மலர்களில் இருந்து',
      headlineHighlight: 'அழகான நினைவுகளுக்கு.',
      subtitle:
        'வீணாகும் மலர்களை பயனுள்ள பொருட்கள், அற்புதமான அலங்காரங்கள் மற்றும் பசுமையான நாளையாக மாற்றுகிறோம்.',
      shopBtn: 'பொருட்களை வாங்கவும்',
      planEventBtn: 'நிகழ்வை திட்டமிடுங்கள்',
      impactBtn: 'எங்கள் தாக்கத்தை அறியவும்',
      wasteCollected: 'சேகரிக்கப்பட்ட மலர் கழிவு',
      wasteReused: 'மறுபயன்படுத்தப்பட்ட மலர்கள்',
      productsCrafted: 'உருவாக்கப்பட்ட பொருட்கள்',
      eventsDecorated: 'அலங்கரிக்கப்பட்ட நிகழ்வுகள்',
    },
    sections: {
      donateHeading: 'உங்கள் மலர்களை தானம் செய்யுங்கள் — இலவச பிக்கப்',
      feedbackHeading: 'வாடிக்கையாளர் மதிப்புரைகள் & கருத்து',
      storeMapHeading: 'ப்ளூம் சைக்கிள் கடையை கண்டறியவும்',
    },
  },
};
