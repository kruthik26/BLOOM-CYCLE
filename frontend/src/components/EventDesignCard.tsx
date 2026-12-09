import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Flower, Palette, Sparkles } from 'lucide-react';
import { EventDesign } from '../types';

interface EventDesignCardProps {
  design: EventDesign;
  onRequestQuote: (design: EventDesign) => void;
  onInspect?: (design: EventDesign) => void;
}

const EVENT_COLOR_THEMES = [
  {
    card: 'border-amber-200 bg-gradient-to-b from-white to-amber-50/75',
    badge: 'bg-amber-600 text-white',
    text: 'text-amber-700',
  },
  {
    card: 'border-rose-200 bg-gradient-to-b from-white to-rose-50/75',
    badge: 'bg-rose-600 text-white',
    text: 'text-rose-700',
  },
  {
    card: 'border-purple-200 bg-gradient-to-b from-white to-purple-50/75',
    badge: 'bg-purple-700 text-white',
    text: 'text-purple-700',
  },
  {
    card: 'border-emerald-200 bg-gradient-to-b from-white to-emerald-50/75',
    badge: 'bg-emerald-700 text-white',
    text: 'text-emerald-700',
  },
  {
    card: 'border-pink-200 bg-gradient-to-b from-white to-pink-50/75',
    badge: 'bg-magenta text-white',
    text: 'text-magenta',
  },
  {
    card: 'border-orange-200 bg-gradient-to-b from-white to-orange-50/75',
    badge: 'bg-coral text-white',
    text: 'text-coral-dark',
  },
];

export const EventDesignCard: React.FC<EventDesignCardProps> = ({
  design,
  onRequestQuote,
  onInspect,
}) => {
  const hash = design.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const theme = EVENT_COLOR_THEMES[hash % EVENT_COLOR_THEMES.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className={`group flex flex-col overflow-hidden rounded-2xl border shadow-soft transition-all duration-200 will-change-transform hover:-translate-y-1 hover:shadow-card ${theme.card}`}
    >
      <div
        onClick={() => onInspect?.(design)}
        className="relative aspect-[16/10] cursor-pointer overflow-hidden bg-cream-200"
      >
        <img
          src={design.imageUrl}
          alt={design.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 will-change-transform group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/60 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider shadow-sm backdrop-blur-sm ${theme.badge}`}>
            {design.id}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-cream">
          <span className="rounded-full bg-black/35 px-2.5 py-0.5 backdrop-blur-sm">
            {design.style}
          </span>
          <span className="rounded-full bg-black/35 px-2.5 py-0.5 backdrop-blur-sm">
            {design.eventSize} · {design.venueType}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-earth">
          <span className="font-semibold uppercase tracking-wider">{design.category}</span>
          <span className="inline-flex items-center gap-1 text-forest/70">
            <Palette className="h-3.5 w-3.5 text-gold-dark" />
            {design.colorTheme}
          </span>
        </div>

        <h3
          onClick={() => onInspect?.(design)}
          className="mt-1.5 cursor-pointer font-display text-xl font-semibold leading-snug text-forest group-hover:text-earth-dark"
        >
          {design.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-forest/70">
          {design.description}
        </p>

        <div className="mt-3 space-y-1 text-[11px] text-forest/75">
          <div className="flex items-center gap-1.5">
            <Flower className="h-3.5 w-3.5 shrink-0 text-gold-dark" />
            <span className="truncate">{design.flowerTypes.join(', ')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-sage-dark" />
            <span className="truncate">{design.recycledMaterials.join(', ')}</span>
          </div>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-forest/10">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-forest/55">Est. Range</span>
            <p className="text-sm font-bold text-forest">
              ₹{design.priceMinInr.toLocaleString('en-IN')} – ₹{design.priceMaxInr.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRequestQuote(design)}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream transition-colors hover:bg-forest-600"
          >
            <Calendar className="h-3.5 w-3.5" />
            Request a Quote
          </button>
        </div>
      </div>
    </motion.div>
  );
};
