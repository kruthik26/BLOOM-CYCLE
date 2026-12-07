import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { EVENT_CATEGORIES } from '../data/eventDesigns';
import { useApp } from '../context/AppContext';

export const EventsPage: React.FC = () => {
  const { eventDesigns } = useApp();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-forest/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
            13 Curated Categories · {eventDesigns.length.toLocaleString()} Designs
          </span>
          <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-5xl">
            Sustainable Event Decorations
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-forest/75">
            Every category features 100+ unique, foam-free decoration concepts crafted with rescued
            flowers, reclaimed timber, brass, and biodegradable textiles.
          </p>
        </div>
        <Link to="/custom-design" className="btn-gold self-start md:self-auto">
          <Sparkles className="h-4 w-4" />
          Create Your Custom Design
        </Link>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {EVENT_CATEGORIES.map((cat, idx) => {
          const count = eventDesigns.filter((d) => d.category === cat.name).length;
          return (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.04 }}
            >
              <Link
                to={`/events/${cat.slug}`}
                className="card-luxury group flex h-full flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={cat.heroImage}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1 text-[11px] font-semibold text-forest">
                    {count} Unique Designs
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-display text-2xl font-semibold text-forest group-hover:text-earth-dark">
                    {cat.name}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-forest/75">{cat.tagline}</p>
                  <div className="mt-auto pt-4 flex items-center justify-between text-xs font-semibold text-forest">
                    <span>
                      Est. ₹{cat.baseMin.toLocaleString('en-IN')} – ₹
                      {cat.baseMax.toLocaleString('en-IN')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-earth-dark group-hover:translate-x-1 transition-transform">
                      Explore Gallery <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
