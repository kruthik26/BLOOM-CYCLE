import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flower2,
  HeartHandshake,
  Leaf,
  MessageSquareQuote,
  Recycle,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wand2,
} from 'lucide-react';
import { FloatingPetals } from '../components/FloatingPetals';
import { MangoThorana } from '../components/MangoThorana';
import { ProductCard } from '../components/ProductCard';
import { RotatingCategoryShowcase } from '../components/RotatingCategoryShowcase';
import { EventOrganisationSlider } from '../components/EventOrganisationSlider';
import { useApp } from '../context/AppContext';
import { EVENT_CATEGORIES } from '../data/eventDesigns';
import { CUSTOMER_REVIEWS, CustomerReview } from '../data/reviews';
import { SITE_CONFIG } from '../data/siteConfig';
import { TRANSLATIONS } from '../data/translations';

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Collect Discarded Flowers',
    desc: 'We partner with temples, wedding venues, and celebrations to rescue fresh floral offerings before they enter landfills or waterways.',
    icon: Flower2,
  },
  {
    step: '02',
    title: 'Sort & Process Petals',
    desc: 'Petals are carefully hand-sorted by species, de-stemmed, solar-dried, and milled into pure botanical powders and essences.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: 'Transform into Products',
    desc: 'Artisans craft charcoal-free agarbatti, dhoop, cold-process floral soaps, soy candles, natural fragrances, and keepsake frames.',
    icon: Recycle,
  },
  {
    step: '04',
    title: 'Create Sustainable Decor',
    desc: 'Our event stylists design foam-free mandaps, Haldi backdrops, and temple installations using reclaimed wood, brass, and circular florals.',
    icon: HeartHandshake,
  },
  {
    step: '05',
    title: 'Reduce Floral Waste & Impact',
    desc: 'Every celebration closes the loop—returning post-event blooms back into our recycling atelier with auditable weight tracking.',
    icon: Leaf,
  },
];

const WHY_BLOOM_CYCLE = [
  {
    title: '100% Foam-Free Floral Engineering',
    desc: 'Conventional event decor relies on toxic, non-biodegradable floral foam. We rig exclusively with reclaimed timber, bamboo, brass urlis, and natural jute.',
    icon: ShieldCheck,
  },
  {
    title: 'Temple & Venue Rescue Network',
    desc: 'Daily morning collections from partner temples and evening rescues from wedding mandaps keep thousands of kilograms of petals out of rivers.',
    icon: Recycle,
  },
  {
    title: 'Artisan Women-Led Upcycling',
    desc: 'Local women artisans hand-roll our charcoal-free agarbatti, pour botanical soaps, and press keepsake floral frames using traditional solar-drying.',
    icon: Users,
  },
  {
    title: '1 Year of Verified Circular Impact',
    desc: 'Across 148 decorated events and 18,650+ upcycled products in our first year, every order and celebration directly grows our measurable impact.',
    icon: Award,
  },
];

export const HomePage: React.FC = () => {
  const {
    products,
    totalCollectedKg,
    totalReusedKg,
    totalProductsCreated,
    totalEventsDecorated,
    token,
    user,
    language,
  } = useApp();
  const tr = TRANSLATIONS[language];
  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const prefersReducedMotion = useReducedMotion();

  const [donationForm, setDonationForm] = useState({
    donorName: user?.name || '',
    donorType: 'Temple' as 'Temple' | 'Wedding Hall' | 'Family / Home' | 'Community / Corporate',
    phone: user?.phone || '',
    email: user?.email || '',
    pickupAddress: '',
    pickupDate: '',
    estimatedWeightKg: 25,
    flowerTypes: 'Marigold, Rose & Jasmine Offerings',
  });
  const [donationSubmitting, setDonationSubmitting] = useState(false);
  const [donationResult, setDonationResult] = useState<{
    pickupId: string;
    couponCode: string;
    rewardPointsEarned: number;
  } | null>(null);

  const handleDonationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDonationSubmitting(true);
    try {
      const res = await fetch('/api/bookings/donate-flowers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(donationForm),
      });
      if (res.ok) {
        const data = await res.json();
        setDonationResult({
          pickupId: data.pickupId,
          couponCode: data.couponCode || 'BLOOMDONOR10',
          rewardPointsEarned: data.rewardPointsEarned || Math.round(donationForm.estimatedWeightKg * 10),
        });
        setDonationSubmitting(false);
        return;
      }
    } catch {
      // Offline fallback
    }
    setDonationResult({
      pickupId: `PKP-${Date.now().toString().slice(-5)}`,
      couponCode: 'BLOOMDONOR10',
      rewardPointsEarned: Math.max(50, Math.round(donationForm.estimatedWeightKg * 10)),
    });
    setDonationSubmitting(false);
  };

  const [reviews, setReviews] = useState<CustomerReview[]>(CUSTOMER_REVIEWS);
  const [reviewFilter, setReviewFilter] = useState<'All' | 'Event Decoration' | 'Product'>('All');
  const [fbForm, setFbForm] = useState({
    userName: '',
    city: '',
    type: 'Product' as 'Event Decoration' | 'Product',
    itemTitle: '',
    rating: 5,
    comment: '',
  });
  const [fbSubmitted, setFbSubmitted] = useState(false);

  const visibleReviews =
    reviewFilter === 'All' ? reviews : reviews.filter((r) => r.type === reviewFilter);

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbForm.userName.trim() || !fbForm.comment.trim()) return;
    setReviews((prev) => [
      {
        id: `REV-${Date.now()}`,
        userName: fbForm.userName.trim(),
        city: fbForm.city.trim() || 'India',
        type: fbForm.type,
        itemTitle: fbForm.itemTitle.trim() || fbForm.type,
        rating: fbForm.rating,
        comment: fbForm.comment.trim(),
        date: 'Just now',
      },
      ...prev,
    ]);
    setFbForm({
      userName: '',
      city: '',
      type: 'Product',
      itemTitle: '',
      rating: 5,
      comment: '',
    });
    setFbSubmitted(true);
    setTimeout(() => setFbSubmitted(false), 3500);
  };

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '15%']);

  return (
    <div className="relative overflow-x-hidden bg-ivory">
      {/* Full-homepage gentle falling & moving flowers and petals */}
      <FloatingPetals count={20} className="fixed inset-0 z-20" />

      {/* HERO SECTION — overlaps beneath the full Mango Leaf Thorana */}
      <section
        ref={heroRef}
        className="relative flex min-h-[86vh] items-center overflow-hidden pt-20 sm:pt-24"
        style={{ backgroundColor: 'var(--bc-bg)' }}
      >
        <MangoThorana />

        {/* Full-Width Parallax Floral Hero Backdrop seamlessly blurred & blended into theme background */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: parallaxY }}
          className="pointer-events-none absolute inset-0 w-full"
        >
          <div className="relative h-full w-full [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.28)_30%,rgba(0,0,0,0.88)_65%,black_100%)]">
            <img
              src="/images/home-hero-bg.jpg"
              alt="Bloom Cycle traditional floral mandap decoration"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-center opacity-85 contrast-[1.04] saturate-[1.06]"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 backdrop-blur-[2px] [mask-image:linear-gradient(to_right,black_0%,transparent_52%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, var(--bc-bg) 8%, color-mix(in srgb, var(--bc-bg) 72%, transparent) 38%, transparent 78%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(0deg, var(--bc-bg) 0%, transparent 28%, color-mix(in srgb, var(--bc-bg) 35%, transparent) 100%)',
            }}
          />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="max-w-2xl"
          >
            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-plum sm:text-6xl lg:text-7xl">
              {tr.hero.headlinePart1}{' '}
              <span className="italic text-magenta">{tr.hero.headlineHighlight}</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-plum/80 sm:text-lg">
              {tr.hero.subtitle}
            </p>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link to="/shop" className="btn-primary">
                {tr.hero.shopBtn}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/events" className="btn-gold">
                <Wand2 className="h-4 w-4" />
                {tr.hero.planEventBtn}
              </Link>
              <Link to="/environmental-impact" className="btn-secondary">
                {tr.hero.impactBtn}
              </Link>
            </div>

            {/* 1-Year Completed Work & Live Impact Strip */}
            <div className="mt-12 grid grid-cols-2 gap-4 rounded-2xl border border-plum/10 bg-white/90 p-5 shadow-soft backdrop-blur-md sm:max-w-xl sm:grid-cols-4">
              <div>
                <p className="font-display text-2xl font-bold text-plum">
                  {totalCollectedKg.toLocaleString('en-IN')} kg
                </p>
                <p className="text-[11px] font-medium text-plum/65">{tr.hero.wasteCollected}</p>
              </div>
              <div className="sm:border-l sm:border-plum/10 sm:pl-4">
                <p className="font-display text-2xl font-bold text-magenta">
                  {totalReusedKg.toLocaleString('en-IN')} kg
                </p>
                <p className="text-[11px] font-medium text-plum/65">{tr.hero.wasteReused}</p>
              </div>
              <div className="sm:border-l sm:border-plum/10 sm:pl-4">
                <p className="font-display text-2xl font-bold text-coral-dark">
                  {totalProductsCreated.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] font-medium text-plum/65">{tr.hero.productsCrafted}</p>
              </div>
              <div className="sm:border-l sm:border-plum/10 sm:pl-4">
                <p className="font-display text-2xl font-bold text-leaf">
                  {totalEventsDecorated.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] font-medium text-plum/65">{tr.hero.eventsDecorated}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SLIDING EVENT ORGANISATION SHOWCASE RIGHT AFTER HERO */}
      <EventOrganisationSlider />

      {/* ROTATING ANIMATED PRODUCT CATEGORY SHOWCASE */}
      <RotatingCategoryShowcase />

      {/* FEATURED SUSTAINABLE PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-magenta">
              Artisanal Upcycled Goods
            </span>
            <h2 className="mt-2 font-display text-4xl font-semibold text-plum sm:text-5xl">
              Crafted from Rescued Blooms
            </h2>
          </div>
          <Link to="/shop" className="btn-secondary self-start sm:self-auto">
            View All 120+ Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* WHY BLOOM CYCLE — 1-YEAR MILESTONE & SUSTAINABILITY PILLARS */}
      <section className="border-y border-plum/10 bg-blush/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-magenta">
              1 Year of Circular Florals
            </span>
            <h2 className="mt-2 font-display text-4xl font-semibold text-plum sm:text-5xl">
              Luxury Aesthetics, Zero Floral Waste
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-plum/75 sm:text-base">
              Over the past year, Bloom Cycle has built a trusted circular supply chain connecting
              temples, wedding venues, eco-conscious families, and skilled local artisans.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_BLOOM_CYCLE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-plum/10 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blush text-magenta">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-plum">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-plum/75">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* EVERY FLOWER DESERVES ANOTHER LIFE — CENTERPIECE + NUMBERED PILLARS */}
      <section className="relative bg-plum py-24 text-ivory">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-coral-light">
              The Circular Floral Journey
            </span>
            <h2 className="mt-3 font-display text-4xl font-semibold text-white sm:text-5xl">
              Every flower deserves another life.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ivory/80 sm:text-base">
              Sacred temple offerings and celebration garlands carry devotion and joy. Our five-step
              atelier ensures they never end up in landfills or polluted waterways.
            </p>
          </div>

          <div className="mt-16 grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-4">
              {JOURNEY_STEPS.slice(0, 2).map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm transition hover:border-coral/60 hover:bg-white/10"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-3xl font-bold text-coral-light">
                        {item.step}
                      </span>
                      <Icon className="h-5 w-5 text-coral-light" />
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ivory/75">{item.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col items-center justify-center lg:col-span-4">
              <div className="relative h-72 w-72 overflow-hidden rounded-full border-4 border-coral/40 shadow-luxury sm:h-80 sm:w-80">
                <img
                  src="/images/wedding-mandap.png"
                  alt="Circular floral craftsmanship at Bloom Cycle"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-plum/70 via-transparent to-transparent" />
              </div>
              <Link to="/our-story" className="btn-gold mt-6">
                Discover Our Story
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-6 lg:col-span-4">
              {JOURNEY_STEPS.slice(2, 4).map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm transition hover:border-coral/60 hover:bg-white/10"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-3xl font-bold text-coral-light">
                        {item.step}
                      </span>
                      <Icon className="h-5 w-5 text-coral-light" />
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ivory/75">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur-sm">
            <span className="text-xs font-bold uppercase tracking-widest text-coral-light">
              Step 05 · Auditable Impact
            </span>
            <h3 className="mt-1 font-display text-2xl font-semibold text-white">
              {JOURNEY_STEPS[4].title}
            </h3>
            <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-ivory/80 sm:text-sm">
              {JOURNEY_STEPS[4].desc}
            </p>
          </div>
        </div>
      </section>

      {/* EVENT DECORATION CATEGORIES */}
      <section className="bg-blush/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-magenta">
                13 Celebration Categories
              </span>
              <h2 className="mt-2 font-display text-4xl font-semibold text-plum sm:text-5xl">
                Sustainable Event Decorations
              </h2>
            </div>
            <Link to="/events" className="btn-primary self-start sm:self-auto">
              Browse All 13 Categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {EVENT_CATEGORIES.slice(0, 6).map((cat) => (
              <Link
                key={cat.slug}
                to={`/events/${cat.slug}`}
                className="card-luxury group relative block aspect-[16/11] overflow-hidden"
              >
                <img
                  src={cat.heroImage}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-plum-900/85 via-plum-900/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-coral-light">
                    Curated Designs
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-semibold">{cat.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-white/80">{cat.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — CUSTOMER GUIDANCE */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-50/70 via-white to-amber-50/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-magenta/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-magenta">
              <Sparkles className="h-3.5 w-3.5" />
              Simple &amp; Transparent
            </span>
            <h2 className="mt-3 font-display text-4xl font-semibold text-plum sm:text-5xl">
              How to Order or Book Your Celebration
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                num: '1',
                title: 'Choose Products or Decor',
                body: 'Browse 120+ recycled-flower soaps, candles, agarbatti, and hampers in our Shop, or explore 13 event categories.',
                cardClass: 'border-rose-200 bg-gradient-to-br from-white via-rose-50/60 to-blush/50',
                badgeClass: 'bg-magenta text-white',
                tagClass: 'text-magenta',
              },
              {
                num: '2',
                title: 'Customize & Request Quote',
                body: 'Use PetalCraft Studio to craft your own custom decor plan with your preferred flowers, color palette, and INR budget.',
                cardClass: 'border-amber-200 bg-gradient-to-br from-white via-amber-50/60 to-orange-50/50',
                badgeClass: 'bg-coral text-white',
                tagClass: 'text-coral-dark',
              },
              {
                num: '3',
                title: 'Close the Floral Loop',
                body: 'Every verified purchase and confirmed event booking automatically logs recycled and collected flower weights to our ledger.',
                cardClass: 'border-emerald-200 bg-gradient-to-br from-white via-emerald-50/60 to-teal-50/40',
                badgeClass: 'bg-leaf text-white',
                tagClass: 'text-leaf-dark',
              },
            ].map((step) => (
              <div
                key={step.num}
                className={`rounded-3xl border p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card ${step.cardClass}`}
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold shadow-sm ${step.badgeClass}`}
                >
                  {step.num}
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-plum">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-plum/75 sm:text-sm">{step.body}</p>
                <div className={`mt-4 flex items-center gap-1.5 text-xs font-semibold ${step.tagClass}`}>
                  <CheckCircle2 className="h-4 w-4" /> Verified Circular Process
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PETALCRAFT CUSTOM STUDIO SPOTLIGHT */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-plum to-magenta-dark text-white shadow-luxury">
          <div className="grid items-center lg:grid-cols-2">
            <div className="p-8 sm:p-12 lg:p-16">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-coral-light">
                <Sparkles className="h-3.5 w-3.5" />
                PETALCRAFT CUSTOM STUDIO
              </span>
              <h2 className="mt-5 font-display text-4xl font-semibold leading-tight sm:text-5xl">
                Create Your Own Custom Decoration
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
                Describe your celebration in your own words—our PetalCraft Studio matches your
                event type, budget, and colour palette to real Bloom Cycle designs and eco-friendly
                keepsakes.
              </p>
              <div className="mt-6 rounded-xl border border-white/20 bg-white/10 p-4 text-xs italic text-white/85">
                &ldquo;I want a traditional South Indian wedding decoration with yellow and white
                recycled flowers, a beautiful entrance, stage decoration and sustainable floral
                arrangements within ₹50,000.&rdquo;
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/custom-design" className="btn-gold">
                  <Wand2 className="h-4 w-4" />
                  Create Your Custom Design
                </Link>
                <Link
                  to="/previous-work"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  View 1-Year Portfolio
                </Link>
              </div>
            </div>
            <div className="relative h-72 lg:h-full">
              <img
                src="/images/haldi-decor.png"
                alt="Sustainable floral courtyard decoration"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* DONATE YOUR FLOWERS — PICKUP SCHEDULER (TEMPLES & VENUES) */}
      <section id="donate-flowers" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-magenta/20 bg-white shadow-luxury">
          <div className="grid lg:grid-cols-12">
            {/* Left Info & Collection Address */}
            <div className="flex flex-col justify-between bg-gradient-to-br from-leaf-dark via-plum to-magenta p-8 text-white lg:col-span-5 sm:p-10">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-coral-light">
                  <Recycle className="h-3.5 w-3.5" />
                  Temples · Wedding Halls · Families
                </span>
                <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  Donate Your Flowers — Free Pickup Scheduler
                </h2>
                <p className="mt-3 text-xs leading-relaxed text-white/85 sm:text-sm">
                  Have leftover flowers after a temple pooja, wedding, or festival? Schedule a
                  pickup and earn <strong>Bloom Reward Points</strong> plus a{' '}
                  <strong>10% Eco-Discount Coupon (BLOOMDONOR10)</strong>.
                </p>

                <div className="mt-6 rounded-2xl border border-white/20 bg-white/10 p-4 text-xs space-y-1.5">
                  <p className="font-bold uppercase tracking-wider text-coral-light">
                    Bloom Cycle Collection Center Address
                  </p>
                  <p className="font-semibold text-white">{SITE_CONFIG.address}</p>
                  <p className="text-white/80">
                    Pickup Helpline: {SITE_CONFIG.phone} · {SITE_CONFIG.businessEmail}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 text-xs text-white/80">
                <Award className="h-4 w-4 shrink-0 text-coral-light" />
                <span>Earn 10 Bloom Reward Points for every 1 kg of flowers donated!</span>
              </div>
            </div>

            {/* Right Pickup Form */}
            <div className="bg-gradient-to-br from-blush/60 via-white to-emerald-50/50 p-8 lg:col-span-7 sm:p-10">
              {donationResult ? (
                <div className="rounded-2xl border border-leaf/30 bg-blush/40 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-leaf" />
                  <h3 className="mt-3 font-display text-2xl font-semibold text-plum">
                    Flower Pickup Scheduled!
                  </h3>
                  <p className="mt-1 text-xs text-plum/75">
                    Pickup ID: <strong>{donationResult.pickupId}</strong> · Our collection team will
                    arrive at your address on the scheduled date.
                  </p>
                  <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-xs shadow-soft">
                    <span className="font-bold text-magenta">
                      Coupon: {donationResult.couponCode} (10% OFF)
                    </span>
                    <span className="text-plum/30">|</span>
                    <span className="font-bold text-leaf-dark">
                      +{donationResult.rewardPointsEarned} Bloom Reward Points
                    </span>
                  </div>
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => setDonationResult(null)}
                      className="btn-secondary py-2 px-5 text-xs"
                    >
                      Schedule Another Pickup
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleDonationSubmit} className="space-y-4">
                  <h3 className="font-display text-2xl font-semibold text-plum">
                    Schedule a Flower Waste Pickup
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Temple / Venue / Your Name *"
                      value={donationForm.donorName}
                      onChange={(e) =>
                        setDonationForm({ ...donationForm, donorName: e.target.value })
                      }
                      className="input-luxury"
                    />
                    <select
                      value={donationForm.donorType}
                      onChange={(e) =>
                        setDonationForm({
                          ...donationForm,
                          donorType: e.target.value as typeof donationForm.donorType,
                        })
                      }
                      className="input-luxury"
                    >
                      <option value="Temple">Temple</option>
                      <option value="Wedding Hall">Wedding Hall</option>
                      <option value="Family / Home">Family / Home</option>
                      <option value="Community / Corporate">Community / Corporate</option>
                    </select>
                    <input
                      required
                      placeholder="Phone Number *"
                      value={donationForm.phone}
                      onChange={(e) => setDonationForm({ ...donationForm, phone: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email Address *"
                      value={donationForm.email}
                      onChange={(e) => setDonationForm({ ...donationForm, email: e.target.value })}
                      className="input-luxury"
                    />
                  </div>
                  <input
                    required
                    placeholder="Full Pickup Address (Temple/Hall Name, Street, Area, Pincode) *"
                    value={donationForm.pickupAddress}
                    onChange={(e) =>
                      setDonationForm({ ...donationForm, pickupAddress: e.target.value })
                    }
                    className="input-luxury"
                  />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      required
                      type="date"
                      value={donationForm.pickupDate}
                      onChange={(e) =>
                        setDonationForm({ ...donationForm, pickupDate: e.target.value })
                      }
                      className="input-luxury"
                    />
                    <input
                      required
                      type="number"
                      min={1}
                      placeholder="Est. Weight (kg)"
                      value={donationForm.estimatedWeightKg}
                      onChange={(e) =>
                        setDonationForm({
                          ...donationForm,
                          estimatedWeightKg: Number(e.target.value),
                        })
                      }
                      className="input-luxury"
                    />
                    <input
                      placeholder="Flower Types (e.g. Marigold, Rose)"
                      value={donationForm.flowerTypes}
                      onChange={(e) =>
                        setDonationForm({ ...donationForm, flowerTypes: e.target.value })
                      }
                      className="input-luxury"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={donationSubmitting}
                    className="btn-gold w-full sm:w-auto"
                  >
                    {donationSubmitting ? 'Scheduling Pickup...' : 'Schedule Free Flower Pickup'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS & EVENT FEEDBACK */}
      <section className="border-t border-plum/10 bg-blush/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-magenta">
                <MessageSquareQuote className="h-3.5 w-3.5" />
                Community Love
              </span>
              <h2 className="mt-2 font-display text-4xl font-semibold text-plum sm:text-5xl">
                Customer Reviews &amp; Event Feedback
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', 'Event Decoration', 'Product'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setReviewFilter(tab)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    reviewFilter === tab
                      ? 'bg-plum text-white'
                      : 'border border-plum/15 bg-white text-plum hover:border-magenta'
                  }`}
                >
                  {tab === 'All' ? 'All Reviews' : `${tab}s`}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleReviews.slice(0, 8).map((rev, idx) => {
              const cardThemes = [
                'border-magenta/25 bg-gradient-to-br from-white via-blush/70 to-blush',
                'border-coral/30 bg-gradient-to-br from-white via-amber-50/70 to-blush/50',
                'border-leaf/25 bg-gradient-to-br from-white via-emerald-50/60 to-ivory',
                'border-plum/20 bg-gradient-to-br from-white via-plum-50/80 to-blush/40',
              ];
              const badgeThemes = [
                'bg-magenta text-white',
                'bg-coral text-white',
                'bg-leaf text-white',
                'bg-plum text-white',
              ];
              return (
                <div
                  key={rev.id}
                  className={`flex flex-col justify-between rounded-2xl border p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-card ${
                    cardThemes[idx % cardThemes.length]
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-3 py-0.5 text-[10px] font-bold shadow-sm ${
                          badgeThemes[idx % badgeThemes.length]
                        }`}
                      >
                        {rev.type}
                      </span>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, sIdx) => (
                          <Star key={sIdx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="mt-3 text-xs font-bold text-plum">{rev.itemTitle}</p>
                    <p className="mt-2 text-xs leading-relaxed text-plum/80">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-2.5 border-t border-plum/10 pt-3 text-[11px] text-plum/70">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        badgeThemes[idx % badgeThemes.length]
                      }`}
                    >
                      {rev.userName.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <strong className="block text-plum">{rev.userName}</strong>
                      <span>
                        {rev.city} · {rev.date}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Feedback Form */}
          <form
            onSubmit={handleFeedbackSubmit}
            className="mt-12 rounded-3xl bg-gradient-to-br from-plum via-magenta-dark to-magenta p-6 text-white shadow-luxury sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-3xl font-semibold text-white">
                  Share Your Feedback
                </h3>
                <p className="text-xs text-white/85">
                  Attended a Bloom Cycle event or tried our recycled-flower products? Leave a review!
                </p>
              </div>
              {fbSubmitted && (
                <span className="rounded-full bg-leaf px-4 py-1.5 text-xs font-semibold text-white shadow-sm">
                  Thank you! Your feedback has been added above.
                </span>
              )}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <input
                required
                placeholder="Your Name *"
                value={fbForm.userName}
                onChange={(e) => setFbForm({ ...fbForm, userName: e.target.value })}
                className="input-luxury"
              />
              <input
                placeholder="City (e.g. Bengaluru)"
                value={fbForm.city}
                onChange={(e) => setFbForm({ ...fbForm, city: e.target.value })}
                className="input-luxury"
              />
              <select
                value={fbForm.type}
                onChange={(e) =>
                  setFbForm({
                    ...fbForm,
                    type: e.target.value as 'Event Decoration' | 'Product',
                  })
                }
                className="input-luxury"
              >
                <option value="Product">Product Review</option>
                <option value="Event Decoration">Event Decoration Review</option>
              </select>
              <input
                placeholder="Product or Event Name"
                value={fbForm.itemTitle}
                onChange={(e) => setFbForm({ ...fbForm, itemTitle: e.target.value })}
                className="input-luxury"
              />
              <select
                value={fbForm.rating}
                onChange={(e) => setFbForm({ ...fbForm, rating: Number(e.target.value) })}
                className="input-luxury"
              >
                <option value={5}>★★★★★ (5/5)</option>
                <option value={4}>★★★★☆ (4/5)</option>
                <option value={3}>★★★☆☆ (3/5)</option>
              </select>
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                required
                placeholder="Write your experience with our recycled-flower products or event decor..."
                value={fbForm.comment}
                onChange={(e) => setFbForm({ ...fbForm, comment: e.target.value })}
                className="input-luxury flex-1"
              />
              <button type="submit" className="btn-gold shrink-0">
                Submit Feedback
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* STORE LOCATION — GOOGLE MAP */}
      {SITE_CONFIG.googleMapsUrl && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-plum/10 bg-white shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-plum/10 px-6 py-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-plum">
                  Visit &amp; Locate Bloom Cycle Store
                </h2>
                <p className="text-xs text-plum/70">{SITE_CONFIG.address}</p>
              </div>
              <Link to="/contact" className="btn-secondary py-2 px-4 text-xs">
                Contact &amp; Directions
              </Link>
            </div>
              <iframe
                title="Bloom Cycle Store Location Map"
                src={`${SITE_CONFIG.googleMapsUrl}${SITE_CONFIG.googleMapsUrl.includes('?') ? '&' : '?'}hl=${language}`}
              className="h-72 w-full border-0"
              loading="lazy"
            />
          </div>
        </section>
      )}
    </div>
  );
};
