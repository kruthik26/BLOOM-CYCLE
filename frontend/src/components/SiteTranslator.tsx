import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PHRASE_TRANSLATIONS } from '../data/fullSitePhrases';
import { SupportedLanguage } from '../data/translations';

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'SVG', 'PATH']);
const RTL_LANGUAGES = new Set<string>(['ar', 'ur', 'he', 'fa']);

const PRESERVED_EXACT = new Set([
  'Bloom Cycle',
  'PetalCraft',
  'BLOOM10',
  'GREEN15',
  'BLOOMDONOR10',
  'UPI',
  'Razorpay',
  'WhatsApp',
  'Google Pay (GPay)',
  'PhonePe',
  'Paytm',
]);

const DYNAMIC_PREFIX_MAP: Array<{
  regex: RegExp;
  render: (m: RegExpMatchArray, lang: SupportedLanguage) => string;
}> = [
  {
    regex: /^My Orders \((\d+)\)$/,
    render: (m, lang) => {
      const label =
        PHRASE_TRANSLATIONS['My Orders']?.[lang as 'kn' | 'hi' | 'te' | 'ta'] || 'My Orders';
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
      const statusText =
        PHRASE_TRANSLATIONS[m[1].trim()]?.[lang as 'kn' | 'hi' | 'te' | 'ta'] || m[1];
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

function shouldAutoTranslateString(trimmed: string): boolean {
  if (!trimmed || trimmed.length < 2) return false;
  if (PRESERVED_EXACT.has(trimmed)) return false;
  if (!/[A-Za-z]{2,}/.test(trimmed)) return false;
  if (/^(https?:\/\/|mailto:|tel:|\/images\/)/i.test(trimmed)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
  if (/^(BC|EVT|PRJ|ORD|PKP|AI)-[A-Z0-9-]+$/i.test(trimmed)) return false;
  if (/^[₹+\d\s.,:/()-]+$/.test(trimmed)) return false;
  return true;
}

function readLangCache(lang: SupportedLanguage): Record<string, string> {
  if (lang === 'en') return {};
  try {
    const raw = localStorage.getItem(`bc_tr_cache_${lang}`);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function writeLangCache(lang: SupportedLanguage, cache: Record<string, string>): void {
  if (lang === 'en') return;
  try {
    const keys = Object.keys(cache);
    if (keys.length > 2500) {
      const trimmed: Record<string, string> = {};
      for (const k of keys.slice(-2000)) trimmed[k] = cache[k];
      localStorage.setItem(`bc_tr_cache_${lang}`, JSON.stringify(trimmed));
      return;
    }
    localStorage.setItem(`bc_tr_cache_${lang}`, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

export const SiteTranslator: React.FC = () => {
  const { language } = useApp();
  const location = useLocation();
  const originalTextMap = useRef(new WeakMap<Text, string>());
  const lastTranslatedMap = useRef(new WeakMap<Text, string>());
  const originalPlaceholderMap = useRef(new WeakMap<Element, string>());
  const originalTitleMap = useRef(new WeakMap<Element, string>());
  const hasTranslatedRef = useRef(false);
  const inFlightKeys = useRef(new Set<string>());

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = RTL_LANGUAGES.has(language) ? 'rtl' : 'ltr';

    let active = true;
    const cache = readLangCache(language);

    const lookupTranslation = (raw: string): { text: string; needsRemote: boolean; key?: string } => {
      if (language === 'en') return { text: raw, needsRemote: false };
      const trimmed = raw.trim();
      if (!trimmed) return { text: raw, needsRemote: false };
      const normalized = trimmed.replace(/\s+/g, ' ');
      const start = raw.indexOf(trimmed);
      const lead = raw.slice(0, start);
      const trail = raw.slice(start + trimmed.length);

      const entry = PHRASE_TRANSLATIONS[trimmed] || PHRASE_TRANSLATIONS[normalized];
      if (entry && entry[language]) {
        return { text: `${lead}${entry[language]}${trail}`, needsRemote: false };
      }

      for (const rule of DYNAMIC_PREFIX_MAP) {
        const match = normalized.match(rule.regex);
        if (match) {
          return { text: `${lead}${rule.render(match, language)}${trail}`, needsRemote: false };
        }
      }

      const cached = cache[normalized];
      if (cached && cached !== normalized) {
        return { text: `${lead}${cached}${trail}`, needsRemote: false };
      }

      if (shouldAutoTranslateString(normalized)) {
        return { text: raw, needsRemote: true, key: normalized };
      }

      return { text: raw, needsRemote: false };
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

    const translateBatchViaBrowser = async (texts: string[]): Promise<Record<string, string>> => {
      const out: Record<string, string> = {};
      if (texts.length === 0) return out;

      // Batch up to 15 phrases per request using newline separator to avoid rate-limiting
      const joined = texts.map((t) => t.replace(/\r?\n/g, ' ')).join('\n');
      try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
          language
        )}&dt=t&q=${encodeURIComponent(joined)}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = (await res.json()) as unknown[];
          const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
          const fullTranslated = segments
            .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
            .join('');
          const lines = fullTranslated.split('\n');
          if (lines.length === texts.length) {
            for (let i = 0; i < texts.length; i++) {
              const tr = lines[i].trim();
              if (tr && tr !== texts[i]) out[texts[i]] = tr;
            }
            return out;
          }
        }
      } catch {
        // Fall through to individual fallback
      }

      // Fallback: single-phrase Google or MyMemory for any remaining items
      for (const text of texts) {
        if (!active) break;
        try {
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
            language
          )}&dt=t&q=${encodeURIComponent(text)}`;
          const res = await fetch(url);
          if (res.ok) {
            const data = (await res.json()) as unknown[];
            const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
            const tr = segments
              .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
              .join('')
              .trim();
            if (tr && tr !== text) {
              out[text] = tr;
              continue;
            }
          }
        } catch {
          // Try MyMemory below
        }

        try {
          const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            text.slice(0, 480)
          )}&langpair=en|${encodeURIComponent(language)}`;
          const mmRes = await fetch(mmUrl);
          if (mmRes.ok) {
            const mmData = (await mmRes.json()) as {
              responseStatus?: number;
              responseData?: { translatedText?: string };
            };
            const tr = (mmData?.responseData?.translatedText || '').trim();
            if (
              mmData?.responseStatus === 200 &&
              tr &&
              tr !== text &&
              !tr.toUpperCase().includes('MYMEMORY WARNING')
            ) {
              out[text] = tr;
            }
          }
        } catch {
          // Ignore network error
        }
      }

      return out;
    };

    const fetchMissingTranslations = async (missingKeys: string[]) => {
      if (language === 'en' || missingKeys.length === 0) return;
      const toFetch = missingKeys.filter((k) => {
        const fullKey = `${language}::${k}`;
        const cachedVal = cache[k];
        if (inFlightKeys.current.has(fullKey) || (cachedVal && cachedVal !== k)) return false;
        inFlightKeys.current.add(fullKey);
        return true;
      });
      if (toFetch.length === 0) return;

      for (let i = 0; i < toFetch.length; i += 15) {
        if (!active) return;
        const batch = toFetch.slice(i, i + 15);
        try {
          // 1. Fast batched browser translation (15 phrases per request)
          const browserMap = await translateBatchViaBrowser(batch);
          let translatedCount = 0;
          const unresolved: string[] = [];
          for (const k of batch) {
            if (browserMap[k] && browserMap[k] !== k) {
              cache[k] = browserMap[k];
              translatedCount++;
            } else {
              unresolved.push(k);
            }
          }

          // 2. Backend fallback for any unresolved items
          if (unresolved.length > 0 && active) {
            const res = await fetch('/api/ai/translate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ targetLang: language, texts: unresolved }),
            });
            if (res.ok) {
              const data = (await res.json()) as { translations?: Record<string, string> };
              if (data.translations) {
                for (const k of unresolved) {
                  const tr = data.translations[k];
                  if (tr && tr !== k) {
                    cache[k] = tr;
                    translatedCount++;
                  }
                }
              }
            }
          }

          if (translatedCount > 0) {
            writeLangCache(language, cache);
            if (active) applyTranslations();
          }
        } catch {
          // Non-fatal if offline
        } finally {
          for (const k of batch) {
            inFlightKeys.current.delete(`${language}::${k}`);
          }
        }
      }
    };

    const applyTranslations = () => {
      if (!document.body || !active) return;
      if (language === 'en' && !hasTranslatedRef.current) return;

      observer?.disconnect();

      const missingSet = new Set<string>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let current = walker.nextNode();
      while (current) {
        const textNode = current as Text;
        if (!shouldSkipNode(textNode)) {
          const val = textNode.nodeValue ?? '';
          const prevOut = lastTranslatedMap.current.get(textNode);

          if (
            !originalTextMap.current.has(textNode) ||
            (prevOut !== undefined && val !== prevOut && /[A-Za-z]{2,}/.test(val))
          ) {
            if (val.trim()) {
              originalTextMap.current.set(textNode, val);
            }
          }

          const orig = originalTextMap.current.get(textNode);
          if (orig !== undefined) {
            if (language === 'en') {
              lastTranslatedMap.current.set(textNode, orig);
              if (textNode.nodeValue !== orig) textNode.nodeValue = orig;
            } else {
              const res = lookupTranslation(orig);
              if (res.needsRemote && res.key) missingSet.add(res.key);
              lastTranslatedMap.current.set(textNode, res.text);
              if (textNode.nodeValue !== res.text) {
                textNode.nodeValue = res.text;
              }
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
        if (language === 'en') {
          if (el.getAttribute('placeholder') !== orig) el.setAttribute('placeholder', orig);
        } else {
          const res = lookupTranslation(orig);
          if (res.needsRemote && res.key) missingSet.add(res.key);
          if (el.getAttribute('placeholder') !== res.text) {
            el.setAttribute('placeholder', res.text);
          }
        }
      });

      const titled = document.body.querySelectorAll('[title]');
      titled.forEach((el) => {
        if (shouldSkipNode(el)) return;
        const title = el.getAttribute('title') || '';
        if (!originalTitleMap.current.has(el)) {
          originalTitleMap.current.set(el, title);
        }
        const orig = originalTitleMap.current.get(el) || '';
        if (language === 'en') {
          if (el.getAttribute('title') !== orig) el.setAttribute('title', orig);
        } else {
          const res = lookupTranslation(orig);
          if (res.needsRemote && res.key) missingSet.add(res.key);
          if (el.getAttribute('title') !== res.text) {
            el.setAttribute('title', res.text);
          }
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

      if (missingSet.size > 0) {
        void fetchMissingTranslations(Array.from(missingSet));
      }
    };

    if (language === 'en') {
      applyTranslations();
      return () => {
        active = false;
      };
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
      active = false;
      inFlightKeys.current.clear();
      observer?.disconnect();
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [language, location.pathname]);

  return null;
};
