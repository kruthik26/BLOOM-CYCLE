import React from 'react';
import { MessageCircle } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '../data/siteConfig';

export const WhatsAppFloat: React.FC = () => {
  const fallbackText = encodeURIComponent(SITE_CONFIG.whatsappPrefill);
  const url = getWhatsAppUrl() || `https://wa.me/?text=${fallbackText}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Bloom Cycle"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-leaf px-4 py-3 text-sm font-semibold text-white shadow-luxury transition-all duration-300 hover:scale-105 hover:bg-leaf-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral sm:bottom-6 sm:right-6"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
};
