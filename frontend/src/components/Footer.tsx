import React from 'react';
import { Link } from 'react-router-dom';
import { Flower2, Instagram, Facebook, MessageCircle, Mail } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '../data/siteConfig';
import { PRODUCT_CATEGORIES } from '../data/products';
import { EVENT_CATEGORIES } from '../data/eventDesigns';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-forest/15 bg-forest text-cream-100">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 border border-gold/40">
                <Flower2 className="h-5 w-5 text-gold" />
              </div>
              <span className="font-display text-3xl font-semibold text-cream">Bloom Cycle</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/75">
              We rescue discarded flowers from temples, weddings, and celebrations—transforming
              them into artisanal soaps, candles, agarbatti, and zero-waste event decorations.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={SITE_CONFIG.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-gold hover:text-gold"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={SITE_CONFIG.social.facebook}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-gold hover:text-gold"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-gold hover:text-gold"
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              {SITE_CONFIG.businessEmail && (
                <a
                  href={`mailto:${SITE_CONFIG.businessEmail}`}
                  className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-3.5 py-1.5 text-xs text-cream/80 hover:border-gold hover:text-gold"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {SITE_CONFIG.businessEmail}
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg font-semibold text-gold">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
              <li><Link to="/our-story" className="hover:text-gold">About Us</Link></li>
              <li><Link to="/shop" className="hover:text-gold">Shop</Link></li>
              <li><Link to="/events" className="hover:text-gold">Event Decorations</Link></li>
              <li><Link to="/previous-work" className="hover:text-gold">Previous Work</Link></li>
              <li><Link to="/environmental-impact" className="hover:text-gold">Environmental Impact</Link></li>
              <li><Link to="/custom-design" className="hover:text-gold">PetalCraft Custom Studio</Link></li>
              <li><Link to="/contact" className="hover:text-gold">Contact Us</Link></li>
            </ul>
          </div>

          {/* Shop Categories */}
          <div>
            <h4 className="font-display text-lg font-semibold text-gold">Shop Categories</h4>
            <ul className="mt-4 space-y-2 text-sm text-cream/75">
              {PRODUCT_CATEGORIES.slice(0, 7).map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/shop?category=${encodeURIComponent(cat)}`}
                    className="hover:text-gold"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Event Categories */}
          <div>
            <h4 className="font-display text-lg font-semibold text-gold">Event Categories</h4>
            <ul className="mt-4 space-y-2 text-sm text-cream/75">
              {EVENT_CATEGORIES.slice(0, 7).map((cat) => (
                <li key={cat.slug}>
                  <Link to={`/events/${cat.slug}`} className="hover:text-gold">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Legal & Tagline */}
        <div className="mt-12 border-t border-cream/15 pt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-5 text-xs text-cream/65">
            <Link to="/policy/privacy" className="hover:text-gold">Privacy Policy</Link>
            <Link to="/policy/terms" className="hover:text-gold">Terms &amp; Conditions</Link>
            <Link to="/policy/shipping" className="hover:text-gold">Shipping Policy</Link>
            <Link to="/policy/returns" className="hover:text-gold">Return &amp; Refund Policy</Link>
          </div>
          <p className="font-display text-base italic text-gold">
            &ldquo;Giving Flowers a Second Life. Creating a Greener Tomorrow.&rdquo;
          </p>
        </div>

        <p className="mt-4 text-xs text-cream/45">
          &copy; {new Date().getFullYear()} Bloom Cycle ({SITE_CONFIG.domain}). All rights reserved.
        </p>
      </div>
    </footer>
  );
};
