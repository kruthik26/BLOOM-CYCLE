import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PHRASE_TRANSLATIONS } from '../data/fullSitePhrases';

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'SVG', 'PATH']);

export const SiteTranslator: React.FC = () => {
  const { language } = useApp();
  const location = useLocation();
  const originalTextMap = useRef(new WeakMap<Text, string>());
  const originalPlaceholderMap = useRef(new WeakMap<Element, string>());
  const hasTranslatedRef = useRef(false);

  useEffect(() => {
    const translateText = (raw: string): string => {
      if (language === 'en') return raw;
      const trimmed = raw.trim();
      if (!trimmed) return raw;
      const normalized = trimmed.replace(/\s+/g, ' ');
      const entry = PHRASE_TRANSLATIONS[trimmed] || PHRASE_TRANSLATIONS[normalized];
      if (!entry) return raw;
      const translated = entry[language];
      if (!translated) return raw;
      const start = raw.indexOf(trimmed);
      return `${raw.slice(0, start)}${translated}${raw.slice(start + trimmed.length)}`;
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
          if (!originalTextMap.current.has(textNode) && val.trim()) {
            originalTextMap.current.set(textNode, val);
          }
          const orig = originalTextMap.current.get(textNode);
          if (orig !== undefined) {
            const nextVal = language === 'en' ? orig : translateText(orig);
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
        observer.observe(document.body, { childList: true, subtree: true });
      }
    };

    if (language === 'en') {
      applyTranslations();
      return;
    }

    const schedule = () => {
      if (timerId !== null) window.clearTimeout(timerId);
      timerId = window.setTimeout(applyTranslations, 120);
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
