import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PHRASE_TRANSLATIONS } from '../data/fullSitePhrases';
import { SupportedLanguage } from '../data/translations';

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'SVG', 'PATH']);
const RTL_LANGUAGES = new Set<string>(['ar', 'ur', 'he', 'fa']);

const DYNAMIC_PREFIX_MAP: Array<{
  regex: RegExp;
  render: (m: RegExpMatchArray, lang: SupportedLanguage) => string;
}> = [
  {
    regex: /^My Orders \((\d+)\)$/,
    render: (m, lang) => {
      const label =
        PHRASE_TRANSLATIONS['My Orders']?.[lang as keyof (typeof PHRASE_TRANSLATIONS)['My Orders']] ||
        'My Orders';
      return `${label} (${m[1]})`;
    },
  },
  {
    regex: /^Event Bookings \((\d+)\)$/,
    render: (m, lang) => {
      const labels: Record<string, string> = {
        kn: 'ಕಾರ್ಯಕ್ರಮ ಬುಕಿಂಗ್‌ಗಳು',
        hi: 'इवेंट बुकिंग',
        te: 'ఈవెంట్ బుకింగ్‌లు',
        ta: 'நிகழ்வு முன்பதிவுகள்',
      };
      return `${labels[lang] || 'Event Bookings'} (${m[1]})`;
    },
  },
  {
    regex: /^Customized Orders \((\d+)\)$/,
    render: (m, lang) => {
      const labels: Record<string, string> = {
        kn: 'ಕಸ್ಟಮ್ ಆರ್ಡರ್‌ಗಳು',
        hi: 'कस्टम ऑर्डर',
        te: 'కస్టమ్ ఆర్డర్లు',
        ta: 'தனிப்பயன் ஆர்டர்கள்',
      };
      return `${labels[lang] || 'Customized Orders'} (${m[1]})`;
    },
  },
  {
    regex: /^Wishlist \((\d+)\)$/,
    render: (m, lang) => {
      const labels: Record<string, string> = {
        kn: 'ಇಷ್ಟಪಟ್ಟ ಪಟ್ಟಿ',
        hi: 'विशलिस्ट',
        te: 'కోరికల జాబితా',
        ta: 'விருப்பப்பட்டியல்',
      };
      return `${labels[lang] || 'Wishlist'} (${m[1]})`;
    },
  },
  {
    regex: /^Saved Addresses \((\d+)\)$/,
    render: (m, lang) => {
      const labels: Record<string, string> = {
        kn: 'ಉಳಿಸಿದ ವಿಳಾಸಗಳು',
        hi: 'सहेजे गए पते',
        te: 'సేవ్ చేసిన చిరునామాలు',
        ta: 'சேமித்த முகவரிகள்',
      };
      return `${labels[lang] || 'Saved Addresses'} (${m[1]})`;
    },
  },
  {
    regex: /^More from (.+)$/,
    render: (m, lang) => {
      const cat = PHRASE_TRANSLATIONS[m[1]]?.[lang as 'kn' | 'hi' | 'te' | 'ta'] || m[1];
      const prefix: Record<string, string> = {
        kn: `${cat} ವಿಭಾಗದಿಂದ ಇನ್ನಷ್ಟು`,
        hi: `${cat} से और उत्पाद`,
        te: `${cat} నుండి మరిన్ని`,
        ta: `${cat} பிரிவிலிருந்து மேலும்`,
      };
      return prefix[lang] || m[0];
    },
  },
  {
    regex: /^Explore all (.+) →$/,
    render: (m, lang) => {
      const cat = PHRASE_TRANSLATIONS[m[1]]?.[lang as 'kn' | 'hi' | 'te' | 'ta'] || m[1];
      const labels: Record<string, string> = {
        kn: `ಎಲ್ಲಾ ${cat} ನೋಡಿ →`,
        hi: `सभी ${cat} देखें →`,
        te: `అన్ని ${cat} చూడండి →`,
        ta: `அனைத்து ${cat} பார்க்கவும் →`,
      };
      return labels[lang] || m[0];
    },
  },
  {
    regex: /^Use (\d+) pts \(-₹([\d,]+)\)$/,
    render: (m, lang) => {
      const labels: Record<string, string> = {
        kn: `${m[1]} ಪಾಯಿಂಟ್ಸ್ ಬಳಸಿ (-₹${m[2]})`,
        hi: `${m[1]} पॉइंट्स उपयोग करें (-₹${m[2]})`,
        te: `${m[1]} పాయింట్లు వాడండి (-₹${m[2]})`,
        ta: `${m[1]} புள்ளிகள் பயன்படுத்து (-₹${m[2]})`,
      };
      return labels[lang] || m[0];
    },
  },
  {
    regex: /^Bloom Points(?: Discount)? \((\d+) pts\)$/,
    render: (m, lang) => {
      const labels: Record<string, string> = {
        kn: `ಬ್ಲೂಮ್ ಪಾಯಿಂಟ್ಸ್ (${m[1]} ಪಾಯಿಂಟ್ಸ್)`,
        hi: `ब्लूम पॉइंट्स (${m[1]} पॉइंट्स)`,
        te: `బ్లూమ్ పాయింట్లు (${m[1]} పాయింట్లు)`,
        ta: `ப்ளூம் புள்ளிகள் (${m[1]} புள்ளிகள்)`,
      };
      return labels[lang] || m[0];
    },
  },
  {
    regex: /^Status:\s*(.+)$/,
    render: (m, lang) => {
      const statusText = PHRASE_TRANSLATIONS[m[1].trim()]?.[lang as 'kn' | 'hi' | 'te' | 'ta'] || m[1];
      const prefix: Record<string, string> = {
        kn: 'ಸ್ಥಿತಿ',
        hi: 'स्थिति',
        te: 'స్థితి',
        ta: 'நிலை',
      };
      return `${prefix[lang] || 'Status'}: ${statusText}`;
    },
  },
];

export const SiteTranslator: React.FC = () => {
  const { language } = useApp();
  const location = useLocation();
  const originalTextMap = useRef(new WeakMap<Text, string>());
  const lastTranslatedMap = useRef(new WeakMap<Text, string>());
  const originalPlaceholderMap = useRef(new WeakMap<Element, string>());
  const hasTranslatedRef = useRef(false);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = RTL_LANGUAGES.has(language) ? 'rtl' : 'ltr';

    const translateText = (raw: string): string => {
      if (language === 'en') return raw;
      const trimmed = raw.trim();
      if (!trimmed) return raw;
      const normalized = trimmed.replace(/\s+/g, ' ');
      const start = raw.indexOf(trimmed);
      const lead = raw.slice(0, start);
      const trail = raw.slice(start + trimmed.length);

      const entry = PHRASE_TRANSLATIONS[trimmed] || PHRASE_TRANSLATIONS[normalized];
      if (entry && entry[language]) {
        return `${lead}${entry[language]}${trail}`;
      }

      for (const rule of DYNAMIC_PREFIX_MAP) {
        const match = normalized.match(rule.regex);
        if (match) {
          return `${lead}${rule.render(match, language)}${trail}`;
        }
      }

      return raw;
    };

    const shouldSkipNode = (node: Node | null): boolean => {
      let cur = node instanceof Element ? node : node?.parentElement || null;
      while (cur) {
        if (SKIP_TAGS.has(cur.tagName)) return true;
        if (cur.getAttribute('data-no-translate') === 'true') return true;
        if (cur.getAttribute('aria-hidden') === 'true') return true;
        cur = cur.parentElement;
      }
      return false;
    };

    let observer: MutationObserver | null = null;
    let timerId: number | null = null;

    const applyTranslations = () => {
      if (!document.body) return;
      if (language === 'en' && !hasTranslatedRef.current) return;

      observer?.disconnect();

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let current = walker.nextNode();
      while (current) {
        const textNode = current as Text;
        if (!shouldSkipNode(textNode)) {
          const val = textNode.nodeValue ?? '';
          const prevOut = lastTranslatedMap.current.get(textNode);

          // If React updated this text node's content dynamically, refresh its source text
          if (!originalTextMap.current.has(textNode) || (prevOut !== undefined && val !== prevOut)) {
            if (val.trim()) {
              originalTextMap.current.set(textNode, val);
            }
          }

          const orig = originalTextMap.current.get(textNode);
          if (orig !== undefined) {
            const nextVal = language === 'en' ? orig : translateText(orig);
            lastTranslatedMap.current.set(textNode, nextVal);
            if (textNode.nodeValue !== nextVal) {
              textNode.nodeValue = nextVal;
            }
          }
        }
        current = walker.nextNode();
      }

      const fields = document.body.querySelectorAll('input[placeholder], textarea[placeholder]');
      fields.forEach((el) => {
        if (shouldSkipNode(el)) return;
        const placeholder = el.getAttribute('placeholder') || '';
        if (!originalPlaceholderMap.current.has(el)) {
          originalPlaceholderMap.current.set(el, placeholder);
        }
        const orig = originalPlaceholderMap.current.get(el) || '';
        const nextVal = language === 'en' ? orig : translateText(orig);
        if (el.getAttribute('placeholder') !== nextVal) {
          el.setAttribute('placeholder', nextVal);
        }
      });

      hasTranslatedRef.current = language !== 'en';

      if (language !== 'en' && observer) {
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      }
    };

    if (language === 'en') {
      applyTranslations();
      return;
    }

    const schedule = () => {
      if (timerId !== null) window.clearTimeout(timerId);
      timerId = window.setTimeout(applyTranslations, 80);
    };

    observer = new MutationObserver(() => {
      schedule();
    });

    applyTranslations();

    return () => {
      observer?.disconnect();
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [language, location.pathname]);

  return null;
};
