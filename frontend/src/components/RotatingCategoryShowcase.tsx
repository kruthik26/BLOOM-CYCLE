import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Flower2,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';

interface ShowcaseItem {
  id: string;
  kind: 'Product Category';
  title: string;
  shortLabel: string;
  subtitle: string;
  flowerNote: string;
  to: string;
  accentClass: string;
  image: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'cat-soap',
    kind: 'Product Category',
    title: 'Recycled Flower Soaps',
    shortLabel: 'Soaps',
    subtitle: 'Cold-process botanical bars infused with solar-dried temple marigold & rose petals.',
    flowerNote: 'Marigold, Rose & Jasmine',
    to: '/shop?category=Recycled%20Flower%20Soaps',
    accentClass: 'from-magenta/20 to-coral/15',
    image: '/images/cat-soap.jpg',
  },
  {
    id: 'cat-candles',
    kind: 'Product Category',
    title: 'Floral Soy Candles',
    shortLabel: 'Candles',
    subtitle: 'Hand-poured soy wax candles in amber glass & brass topped with pressed rosebuds.',
    flowerNote: 'Damask Rose & Jasmine',
    to: '/shop?category=Floral%20Candles',
    accentClass: 'from-coral/20 to-blush',
    image: '/images/cat-candle.jpg',
  },
  {
    id: 'cat-incense',
    kind: 'Product Category',
    title: 'Agarbatti & Dhoop Sticks',
    shortLabel: 'Agarbatti',
    subtitle: 'Charcoal-free incense & dhoop cones hand-rolled from sacred temple floral offerings.',
    flowerNote: 'Hibiscus, Lotus & Marigold',
    to: '/shop?category=Agarbatti',
    accentClass: 'from-leaf/20 to-magenta/15',
    image: '/images/cat-incense.jpg',
  },
  {
    id: 'cat-perfume',
    kind: 'Product Category',
    title: 'Floral Perfume Products',
    shortLabel: 'Perfumes',
    subtitle: 'Small-batch botanical attars and room mists distilled from rescued mogra and damask roses.',
    flowerNote: 'Mogra, Rose & Lavender',
    to: '/shop?category=Floral%20Perfume%20Products',
    accentClass: 'from-plum/20 to-magenta/15',
    image: '/images/cat-perfume.jpg',
  },
  {
    id: 'cat-frames',
    kind: 'Product Category',
    title: 'Floral Photo Frames',
    shortLabel: 'Frames',
    subtitle: 'Reclaimed wood frames preserving pressed wedding garlands and temple blossoms in resin.',
    flowerNote: 'Pressed Wedding Blooms',
    to: '/shop?category=Floral%20Photo%20Frames',
    accentClass: 'from-coral/25 to-leaf/15',
    image: '/images/cat-frame.jpg',
  },
  {
    id: 'cat-hampers',
    kind: 'Product Category',
    title: 'Floral Gift Hampers',
    shortLabel: 'Hampers',
    subtitle: 'Woven cane eco-hampers, botanical frames, and natural floral attars for gifting.',
    flowerNote: 'Pressed Roses & Marigold',
    to: '/shop?category=Gift%20Hampers',
    accentClass: 'from-magenta/20 to-leaf/20',
    image: '/images/cat-hamper.jpg',
  },
];

export const RotatingCategoryShowcase: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SHOWCASE_ITEMS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, isPaused]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SHOWCASE_ITEMS.length);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const activeItem = SHOWCASE_ITEMS[activeIndex];

  return (
    <section
      aria-label="Rotating Category Showcase"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-purple-50/60 to-amber-50/60 py-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-purple-200/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-magenta/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-magenta">
              <Sparkles className="h-3.5 w-3.5" />
              Orbiting Product Showcase
            </span>
            <h2 className="mt-2 font-display text-4xl font-semibold text-plum sm:text-5xl">
              Explore Upcycled Products
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume category rotation' : 'Pause category rotation'}
              className="inline-flex items-center gap-1.5 rounded-full border border-plum/20 bg-white px-4 py-2 text-xs font-semibold text-plum transition hover:border-magenta hover:text-magenta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous category"
              className="rounded-full border border-plum/20 bg-white p-2.5 text-plum transition hover:border-magenta hover:bg-magenta hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next category"
              className="rounded-full border border-plum/20 bg-white p-2.5 text-plum transition hover:border-magenta hover:bg-magenta hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Rotating Orbit with Photos on All Nodes + Active Spotlight */}
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
          <div className="relative flex items-center justify-center py-8 lg:col-span-6">
            <div className="relative mx-auto h-[270px] w-[270px] sm:h-[400px] sm:w-[400px]">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-magenta/15 via-coral/15 to-amber-200/25 blur-xl" />
              <div className="absolute inset-6 rounded-full border border-dashed border-magenta/40 bg-white/35 backdrop-blur-sm" />
              <div className="absolute inset-12 rounded-full border border-plum/15 bg-white/75 shadow-inner backdrop-blur-md sm:inset-16" />

              {/* Center featured medallion */}
              <motion.div
                key={activeItem.id}
                initial={prefersReducedMotion ? false : { scale: 0.92, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-16 flex flex-col items-center justify-center overflow-hidden rounded-full border-4 border-white bg-plum shadow-luxury sm:inset-20"
              >
                <img
                  src={activeItem.image}
                  alt={activeItem.title}
                  className="h-full w-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-plum/90 via-plum/30 to-transparent" />
                <div className="absolute bottom-4 px-3 text-center text-white">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-coral-light">
                    {activeItem.kind}
                  </p>
                  <p className="font-display text-base font-semibold leading-tight sm:text-lg">
                    {activeItem.shortLabel}
                  </p>
                </div>
              </motion.div>

              {/* Orbiting photo nodes */}
              {SHOWCASE_ITEMS.map((item, idx) => {
                const angleDeg = (idx - activeIndex) * (360 / SHOWCASE_ITEMS.length) - 90;
                const rad = (angleDeg * Math.PI) / 180;
                const radiusPct = 44;
                const left = `${50 + radiusPct * Math.cos(rad)}%`;
                const top = `${50 + radiusPct * Math.sin(rad)}%`;
                const isSelected = idx === activeIndex;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Select ${item.title}`}
                    aria-pressed={isSelected}
                    style={{ left, top }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                      isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                    }`}
                  >
                    <div
                      className={`h-14 w-14 overflow-hidden rounded-full border-2 shadow-card transition-all sm:h-16 sm:w-16 ${
                        isSelected
                          ? 'border-magenta ring-4 ring-blush'
                          : 'border-white group-hover:border-coral'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.shortLabel}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span
                      className={`mt-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold shadow-sm ${
                        isSelected
                          ? 'bg-magenta text-white'
                          : 'bg-white/95 text-plum group-hover:text-magenta'
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Active Category Detail Card + Quick Selector Pills */}
          <div className="space-y-5 lg:col-span-6">
            <motion.div
              key={activeItem.id + '-card'}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className={`rounded-3xl border border-plum/10 bg-gradient-to-br ${activeItem.accentClass} bg-white p-8 shadow-soft`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-magenta shadow-sm">
                  <Flower2 className="h-3.5 w-3.5" />
                  {activeItem.kind}
                </span>
                <span className="text-xs font-medium text-plum/60">
                  {activeIndex + 1} / {SHOWCASE_ITEMS.length}
                </span>
              </div>

              <h3 className="mt-4 font-display text-3xl font-semibold text-plum sm:text-4xl">
                {activeItem.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-plum/75 sm:text-base">
                {activeItem.subtitle}
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/80 px-3.5 py-2 text-xs font-medium text-leaf-dark">
                <span>Featured Florals:</span>
                <strong className="text-plum">{activeItem.flowerNote}</strong>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link to={activeItem.to} className="btn-primary">
                  Explore {activeItem.shortLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            {/* Accessible Category Pill Tabs */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Category quick select">
              {SHOWCASE_ITEMS.map((item, idx) => (
                <button
                  key={item.id + '-tab'}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                    idx === activeIndex
                      ? 'bg-plum text-white shadow-sm'
                      : 'border border-plum/15 bg-white text-plum/75 hover:border-magenta hover:text-magenta'
                  }`}
                >
                  {item.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
