import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Mail,
  MessageSquareHeart,
  Send,
  Sparkles,
  X,
  ChevronUp,
} from 'lucide-react';
import { PRODUCTS_CATALOG } from '../data/products';
import { EVENT_DESIGNS_CATALOG, EVENT_CATEGORIES } from '../data/eventDesigns';
import { useApp } from '../context/AppContext';
import { SITE_CONFIG, getWhatsAppUrl } from '../data/siteConfig';

interface Message {
  role: 'bot' | 'user';
  text: string;
  links?: Array<{ label: string; to: string }>;
  escalateToContact?: boolean;
}

const QUICK_PROMPTS = [
  'What soaps & candles do you have?',
  'Tell me about wedding & Haldi designs',
  'How can I create my own custom design?',
  'Show 1-year flower recycling impact',
];

export const AIChatWidget: React.FC = () => {
  const { totalCollectedKg, totalReusedKg, totalProductsCreated, totalEventsDecorated } =
    useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      text: 'Namaste! How can I help you today? Ask me about our recycled-flower products, event decoration designs, pricing, or creating your own custom decor.',
    },
  ]);
  const [loading, setLoading] = useState(false);

  const buildCatalogueReply = (userText: string): Message => {
    const q = userText.toLowerCase();

    if (q.includes('namaste') || q === 'hi' || q === 'hello' || q === 'hey') {
      return {
        role: 'bot',
        text: 'Namaste! How can I help you? You can ask me about recycled-flower soaps, candles, agarbatti, wedding/Haldi decor designs, or how to create your own custom design.',
      };
    }

    if (q.includes('contact') || q.includes('whatsapp') || q.includes('email') || q.includes('phone') || q.includes('call')) {
      return {
        role: 'bot',
        text: `You can reach Bloom Cycle directly on WhatsApp at ${SITE_CONFIG.phone} or email us at ${SITE_CONFIG.businessEmail}.`,
        escalateToContact: true,
      };
    }

    if (q.includes('order') || q.includes('track') || q.includes('refund') || q.includes('cancel')) {
      return {
        role: 'bot',
        text: `For personal order status or refund assistance, please sign in to your Account Order History or contact us on WhatsApp (${SITE_CONFIG.phone}) or email (${SITE_CONFIG.businessEmail}).`,
        escalateToContact: true,
      };
    }

    if (q.includes('custom') || q.includes('own design') || q.includes('create')) {
      return {
        role: 'bot',
        text: 'You can design your own celebration setup in our PetalCraft Studio! Choose your event type, budget in INR, color palette, and preferred flowers to get a tailored decor plan and quote.',
        links: [{ label: 'Create Your Custom Design →', to: '/custom-design' }],
      };
    }

    if (q.includes('impact') || q.includes('waste') || q.includes('recycle') || q.includes('year')) {
      return {
        role: 'bot',
        text: `Across our 1-year completed circular floral journey, Bloom Cycle has collected ${totalCollectedKg.toLocaleString('en-IN')} kg of discarded flowers, reused ${totalReusedKg.toLocaleString('en-IN')} kg, crafted ${totalProductsCreated.toLocaleString('en-IN')} upcycled products, and decorated ${totalEventsDecorated} events.`,
        links: [{ label: 'View Environmental Impact →', to: '/environmental-impact' }],
      };
    }

    // Search matching products from live catalogue
    const matchedProducts = PRODUCTS_CATALOG.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.flowerType.toLowerCase().includes(q) ||
        q.split(/\s+/).some((word) => word.length > 3 && (p.name.toLowerCase().includes(word) || p.category.toLowerCase().includes(word)))
    ).slice(0, 3);

    // Search matching event designs/categories
    const matchedCategory = EVENT_CATEGORIES.find(
      (c) =>
        q.includes(c.name.toLowerCase()) ||
        q.includes(c.slug.replace('-', ' '))
    );
    const matchedDesigns = EVENT_DESIGNS_CATALOG.filter(
      (d) =>
        (matchedCategory && d.category === matchedCategory.name) ||
        d.name.toLowerCase().includes(q) ||
        d.flowerTypes.some((f) => q.includes(f.toLowerCase()))
    ).slice(0, 3);

    if (matchedProducts.length > 0 && (q.includes('product') || q.includes('soap') || q.includes('candle') || q.includes('agarbatti') || q.includes('dhoop') || q.includes('frame') || q.includes('hamper') || q.includes('price') || q.includes('shop') || matchedDesigns.length === 0)) {
      const summary = matchedProducts
        .map((p) => `• ${p.name} (₹${p.priceInr}) — ${p.flowerType}`)
        .join('\n');
      return {
        role: 'bot',
        text: `Here are matching recycled-flower products from our Shop:\n${summary}`,
        links: matchedProducts.map((p) => ({ label: p.name, to: `/shop/${p.id}` })),
      };
    }

    if (matchedCategory || matchedDesigns.length > 0 || q.includes('decor') || q.includes('event') || q.includes('wedding') || q.includes('marriage') || q.includes('haldi')) {
      const cat = matchedCategory || EVENT_CATEGORIES[0];
      const topDesigns = (matchedDesigns.length > 0 ? matchedDesigns : EVENT_DESIGNS_CATALOG.slice(0, 2))
        .map((d) => `• ${d.name} (₹${d.priceMinInr.toLocaleString('en-IN')} – ₹${d.priceMaxInr.toLocaleString('en-IN')})`)
        .join('\n');
      return {
        role: 'bot',
        text: `We offer foam-free ${cat.name} decorations crafted from rescued flowers:\n${topDesigns}`,
        links: [
          { label: `Browse ${cat.name} Designs`, to: `/events/${cat.slug}` },
          { label: 'Create Custom Design', to: '/custom-design' },
        ],
      };
    }

    return {
      role: 'bot',
      text: 'Namaste! I can help you explore our 120+ recycled-flower products (soaps, candles, agarbatti, dhoop, frames, hampers) and 13 event decoration categories, or connect you with our team.',
      links: [
        { label: 'Browse Shop', to: '/shop' },
        { label: 'Event Decorations', to: '/events' },
      ],
      escalateToContact: true,
    };
  };

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;
    const userText = textToSend.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    // First try backend assistant when available, otherwise use rich live catalogue answer
    let responseMsg: Message | null = null;
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.poweredBy && data.poweredBy !== 'Bloom Cycle Guide' && data.reply) {
          responseMsg = {
            role: 'bot',
            text: data.reply,
            escalateToContact: Boolean(data.escalateToContact),
          };
        }
      }
    } catch {
      // Fall back to live frontend catalogue lookup
    }

    if (!responseMsg) {
      responseMsg = buildCatalogueReply(userText);
    }

    setMessages((prev) => [...prev, responseMsg!]);
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* RIGHT-BOTTOM CHATBOT LAUNCHER STACKED DIRECTLY ABOVE WHATSAPP */}
      <div className="fixed bottom-20 right-5 z-40 sm:bottom-24 sm:right-6">
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open Bloom Concierge Chatbot"
            className="group flex items-center gap-2.5 rounded-full border border-magenta/25 bg-gradient-to-r from-plum to-magenta px-4 py-3 text-left text-white shadow-luxury transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <Sparkles className="h-4 w-4 text-coral-light" />
            <span className="text-xs font-semibold sm:text-sm">Bloom Help</span>
            <ChevronUp className="h-4 w-4 text-white/80 transition-transform group-hover:-translate-y-0.5" />
          </button>
        )}
      </div>

      {/* RIGHT-BOTTOM CHAT PANEL */}
      <AnimatePresence>
        {open && (
          <motion.aside
            aria-label="Bloom Concierge Support Chat"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            className="fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-plum/15 bg-ivory shadow-luxury sm:bottom-24 sm:right-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-plum to-magenta px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <Bot className="h-5 w-5 text-coral-light" />
                </div>
                <div>
                  <p className="font-display text-lg font-semibold leading-none">
                    Bloom Concierge
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/80">
                    Products · Designs · Custom Quotes
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Bloom Concierge Chat"
                className="rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Suggestion Chips */}
            <div className="flex flex-wrap gap-1.5 border-b border-plum/10 bg-blush/50 px-3.5 py-2.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-magenta/20 bg-white px-2.5 py-1 text-[10px] font-medium text-plum transition hover:border-magenta hover:text-magenta"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="max-h-72 space-y-2.5 overflow-y-auto p-4 text-xs">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'ml-8 bg-plum text-white'
                      : 'mr-6 border border-plum/10 bg-white text-plum shadow-sm'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.links.map((lnk) => (
                        <Link
                          key={lnk.to + lnk.label}
                          to={lnk.to}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center rounded-full bg-blush px-2.5 py-1 text-[10px] font-semibold text-magenta hover:bg-magenta hover:text-white"
                        >
                          {lnk.label}
                        </Link>
                      ))}
                    </div>
                  )}
                  {m.escalateToContact && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Link
                        to="/contact"
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-full bg-blush px-2.5 py-1 text-[11px] font-semibold text-magenta hover:bg-magenta hover:text-white"
                      >
                        <MessageSquareHeart className="h-3 w-3" />
                        Contact Form
                      </Link>
                      <a
                        href={getWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-leaf/15 px-2.5 py-1 text-[11px] font-semibold text-leaf-dark hover:bg-leaf hover:text-white"
                      >
                        WhatsApp {SITE_CONFIG.phone}
                      </a>
                      <a
                        href={`mailto:${SITE_CONFIG.businessEmail}`}
                        className="inline-flex items-center gap-1 rounded-full bg-plum/10 px-2.5 py-1 text-[11px] font-semibold text-plum hover:bg-plum hover:text-white"
                      >
                        {SITE_CONFIG.businessEmail}
                      </a>
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <p className="text-[11px] italic text-plum/60">Checking Bloom Cycle catalogue...</p>
              )}
            </div>

            {/* Quick Footer Links */}
            <div className="flex items-center justify-between border-t border-plum/10 bg-blush/40 px-4 py-2 text-[11px]">
              <Link
                to="/custom-design"
                onClick={() => setOpen(false)}
                className="font-semibold text-magenta hover:underline"
              >
                Create Custom Design →
              </Link>
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 font-medium text-plum/75 hover:text-magenta"
              >
                <Mail className="h-3 w-3" /> Contact Us
              </Link>
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-plum/10 bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about soaps, wedding decor, prices..."
                aria-label="Ask Bloom Concierge a question"
                className="flex-1 rounded-xl border border-plum/15 bg-ivory px-3 py-2 text-xs text-plum placeholder:text-plum/45 focus:border-magenta focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Send message"
                className="rounded-xl bg-magenta p-2 text-white transition hover:bg-plum disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
