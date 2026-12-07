import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Calendar, Sparkles } from 'lucide-react';

interface EventOrgSlide {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  flowers: string;
  priceHint: string;
  to: string;
  image: string;
}

const EVENT_ORG_SLIDES: EventOrgSlide[] = [
  {
    id: 'marriage',
    title: 'Marriage & Mandap',
    shortLabel: 'Marriage',
    description:
      'Grand foam-free wedding mandaps, floral aisles, and jasmine-draped canopies crafted with rescued temple and wedding blooms.',
    flowers: 'Temple Marigold, Mogra & Lotus',
    priceHint: 'From ₹45,000',
    to: '/events/marriage',
    image: '/images/wedding-mandap.png',
  },
  {
    id: 'haldi',
    title: 'Haldi Ceremony',
    shortLabel: 'Haldi',
    description:
      'Sunlit marigold backdrops, brass urlis, and biodegradable floral showers designed for vibrant, joyful pre-wedding courtyards.',
    flowers: 'Saffron Marigold & Chrysanthemum',
    priceHint: 'From ₹22,000',
    to: '/events/haldi',
    image: '/images/haldi-decor.png',
  },
  {
    id: 'reception',
    title: 'Grand Reception',
    shortLabel: 'Reception',
    description:
      'Sculptural floral stages, candlelit botanical centerpieces, and upcycled petal installations for unforgettable evening receptions.',
    flowers: 'Damask Rose, Orchid & Jasmine',
    priceHint: 'From ₹55,000',
    to: '/events/reception',
    image: '/images/event-reception-ref.jpg',
  },
  {
    id: 'birthday',
    title: 'Birthday Celebrations',
    shortLabel: 'Birthday',
    description:
      'Editorial reclaimed-wood arches, pastel rose garlands, and warm golden-hour lounge scapes tailored for memorable milestones.',
    flowers: 'Pastel Roses, Marigold & Eucalyptus',
    priceHint: 'From ₹12,000',
    to: '/events/birthday',
    image: '/images/event-birthday.jpg',
  },
  {
    id: 'baby-shower',
    title: 'Baby Showers',
    shortLabel: 'Baby Shower',
    description:
      'Serene ivory canopies adorned with blush roses, hanging mogra jasmine strings, and hammered brass urlis filled with floating petals.',
    flowers: 'Blush Rose, Mogra & Jasmine',
    priceHint: 'From ₹16,000',
    to: '/events/baby-shower',
    image: '/images/event-babyshower.jpg',
  },
  {
    id: 'ganapathi',
    title: 'Ganapathi Decoration',
    shortLabel: 'Ganapathi',
    description:
      'Traditional teakwood mandapams dressed with mango leaf thoranas, saffron genda garlands, red hibiscus, and lotus urlis.',
    flowers: 'Marigold, Red Hibiscus & Lotus',
    priceHint: 'From ₹18,000',
    to: '/events/ganapathi-decoration',
    image: '/images/event-ganapathi.jpg',
  },
  {
    id: 'temple',
    title: 'Temple & Pooja Decor',
    shortLabel: 'Temple',
    description:
      'Sacred mango-leaf thoranas, genda garlands, and zero-plastic mandir arches that return every petal into circular incense & compost.',
    flowers: 'Mogra, Tulsi & Temple Marigold',
    priceHint: 'From ₹18,000',
    to: '/events/temple-decoration',
    image: '/images/cat-pooja.jpg',
  },
  {
    id: 'engagement',
    title: 'Engagement & Ring Ceremony',
    shortLabel: 'Engagement',
    description:
      'Romantic circular floral frames, candlelit pathways, and hand-woven botanical seating crafted from rescued celebration blooms.',
    flowers: 'Damask Rose, Jasmine & Carnation',
    priceHint: 'From ₹30,000',
    to: '/events/engagement',
    image: '/images/hero-floral.png',
  },
];

export const EventOrganisationSlider: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % EVENT_ORG_SLIDES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const active = EVENT_ORG_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + EVENT_ORG_SLIDES.length) % EVENT_ORG_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % EVENT_ORG_SLIDES.length);
  };

  return (
    <section
      aria-label="Event Organisation Showcase"
      className="relative w-full overflow-hidden border-y border-plum/10 bg-ivory py-14 sm:py-20 lg:py-24"
    >
      {/* Subtle, consistent botanical decorative accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        className="pointer-events-none absolute -left-12 -top-12 h-64 w-64 text-plum/[0.04]"
        fill="currentColor"
      >
        <path d="M120 18c18 28 18 62 0 90-18-28-18-62 0-90zm0 114c18 28 18 62 0 90-18-28-18-62 0-90zm102-12c-28 18-62 18-90 0 28-18 62-18 90 0zm-114 0c-28 18-62 18-90 0 28-18 62-18 90 0z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        className="pointer-events-none absolute -bottom-16 -right-12 h-72 w-72 text-magenta/[0.04]"
        fill="currentColor"
      >
        <path d="M120 18c18 28 18 62 0 90-18-28-18-62 0-90zm0 114c18 28 18 62 0 90-18-28-18-62 0-90zm102-12c-28 18-62 18-90 0 28-18 62-18 90 0zm-114 0c-28 18-62 18-90 0 28-18 62-18 90 0z" />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Side: Editorial Typography, Details, CTAs & Small Square Thumbnails */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-md border border-plum/15 bg-cream px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-magenta">
              <Sparkles className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
              Event Organisation Types
            </div>

            <div className="mt-5 min-h-[210px] sm:min-h-[225px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, x: -24 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-plum sm:text-5xl lg:text-[3.25rem]">
                    {active.title}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-plum/80 sm:text-base">
                    {active.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-plum/70">
                    <span>{active.flowers}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-magenta">{active.priceHint}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/booking" className="btn-primary !px-6 !py-3">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                Book Event
              </Link>
              <Link to={active.to} className="btn-secondary !px-6 !py-3">
                View Gallery
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Small Square Thumbnails + Prev/Next Controls */}
            <div className="mt-8 border-t border-plum/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {EVENT_ORG_SLIDES.map((item, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show ${item.title}`}
                        title={item.title}
                        className={`relative h-10 w-10 cursor-pointer overflow-hidden rounded-md transition-all duration-200 sm:h-11 sm:w-11 ${
                          isSelected
                            ? 'ring-2 ring-magenta ring-offset-2 ring-offset-ivory scale-105'
                            : 'opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.shortLabel}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous event type"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-plum/15 bg-white text-plum transition-colors hover:bg-plum hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next event type"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-plum/15 bg-white text-plum transition-colors hover:bg-plum hover:text-white"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Large 4:3 Landscape Rectangular Photograph with Subtle Blurred Same-Image Backdrop */}
          <div className="lg:col-span-7">
            <div className="relative mx-auto w-full max-w-[640px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 64 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, x: -64 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="relative"
                >
                  {/* Subtle blurred ambient background using the same image */}
                  <img
                    src={active.image}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)] rounded-lg object-cover opacity-35 blur-2xl"
                  />

                  {/* Sharp 4:3 landscape rectangular main photograph */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[6px] shadow-[0_20px_50px_-12px_rgba(59,18,55,0.28)]">
                    <img
                      src={active.image}
                      alt={active.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
