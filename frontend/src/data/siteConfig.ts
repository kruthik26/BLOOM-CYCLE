export const SITE_CONFIG = {
  brandName: 'Bloom Cycle',
  domain: 'www.bloomcycle.com',
  tagline: 'Giving Flowers a Second Life. Creating a Greener Tomorrow.',
  businessEmail: import.meta.env.VITE_BUSINESS_EMAIL || 'kruthikd836@gmail.com',
  whatsappNumber: import.meta.env.VITE_BUSINESS_WHATSAPP_NUMBER || '919686331480',
  phone: import.meta.env.VITE_BUSINESS_PHONE || '+91 9686331480',
  upiId: import.meta.env.VITE_BUSINESS_UPI_ID || '9686331480@ybl',
  address:
    import.meta.env.VITE_BUSINESS_ADDRESS ||
    'Bloom Cycle Atelier, Bull Temple Rd, Basavanagudi, Bengaluru, Karnataka 560019',
  googleMapsUrl:
    import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL ||
    'https://www.google.com/maps?q=Bloom+Cycle@12.941012,77.565526&z=16&output=embed',
  whatsappPrefill:
    'Hello Bloom Cycle! I would like to know more about your products and sustainable decorations.',
  social: {
    instagram: 'https://instagram.com/bloomcycle',
    facebook: 'https://facebook.com/bloomcycle',
  },
};

export function getWhatsAppUrl(customMessage?: string): string {
  const num = SITE_CONFIG.whatsappNumber.replace(/[^\d]/g, '');
  if (!num) return '';
  const text = encodeURIComponent(customMessage || SITE_CONFIG.whatsappPrefill);
  return `https://wa.me/${num}?text=${text}`;
}

export function getMailtoUrl(subject: string, body: string): string {
  if (!SITE_CONFIG.businessEmail) return '';
  return `mailto:${SITE_CONFIG.businessEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
