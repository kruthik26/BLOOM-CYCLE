import React from 'react';
import { Link } from 'react-router-dom';
import { Flower2, HeartHandshake, Leaf, Recycle } from 'lucide-react';

export const OurStoryPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
        Our Mission &amp; Craft
      </span>
      <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-6xl">
        Every Flower Deserves a Second Life.
      </h1>
      <p className="mt-5 text-base leading-relaxed text-forest/80">
        Every day, tonnes of sacred temple offerings and joyful wedding garlands are discarded
        after a few hours of celebration. Bloom Cycle was born to honour those blossoms—rescuing
        them from landfills and waterways, and transforming them into artisanal everyday products
        and circular event decorations.
      </p>

      <div className="mt-10 overflow-hidden rounded-3xl shadow-soft">
        <img
          src="/images/floral-products.png"
          alt="Bloom Cycle artisanal recycled flower products"
          className="h-80 w-full object-cover"
        />
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Flower2,
            title: 'Respectful Collection',
            text: 'Partnering directly with temples, wedding venues, and community halls for segregated floral collection.',
          },
          {
            icon: Recycle,
            title: 'Zero-Plastic Craft',
            text: 'Charcoal-free incense, cold-process soaps, soy candles, and foam-free event rigging.',
          },
          {
            icon: HeartHandshake,
            title: 'Artisan Livelihoods',
            text: 'Empowering local women-led workshops in sorting, sun-drying, rolling, and natural dyeing.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
              <Icon className="h-6 w-6 text-gold-dark" />
              <h2 className="mt-4 font-display text-2xl font-semibold text-forest">{item.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-forest/75">{item.text}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 flex flex-wrap gap-4">
        <Link to="/shop" className="btn-primary">
          <Leaf className="h-4 w-4" /> Shop Recycled Products
        </Link>
        <Link to="/custom-design" className="btn-gold">
          Create Your Custom Design
        </Link>
      </div>
    </div>
  );
};
