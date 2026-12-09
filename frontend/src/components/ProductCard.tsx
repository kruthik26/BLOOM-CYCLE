import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Product } from '../types';
import { useApp } from '../context/AppContext';

interface ProductCardProps {
  product: Product;
}

const PRODUCT_COLOR_THEMES = [
  {
    card: 'border-rose-200 bg-gradient-to-b from-white to-rose-50/70',
    badge: 'bg-rose-600 text-white',
    btn: 'bg-rose-600 hover:bg-rose-700 text-white',
    accentText: 'text-rose-700',
  },
  {
    card: 'border-amber-200 bg-gradient-to-b from-white to-amber-50/70',
    badge: 'bg-amber-600 text-white',
    btn: 'bg-amber-600 hover:bg-amber-700 text-white',
    accentText: 'text-amber-700',
  },
  {
    card: 'border-purple-200 bg-gradient-to-b from-white to-purple-50/70',
    badge: 'bg-purple-700 text-white',
    btn: 'bg-purple-700 hover:bg-purple-800 text-white',
    accentText: 'text-purple-700',
  },
  {
    card: 'border-emerald-200 bg-gradient-to-b from-white to-emerald-50/70',
    badge: 'bg-emerald-700 text-white',
    btn: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    accentText: 'text-emerald-700',
  },
  {
    card: 'border-orange-200 bg-gradient-to-b from-white to-orange-50/70',
    badge: 'bg-coral text-white',
    btn: 'bg-coral hover:bg-coral-dark text-white',
    accentText: 'text-coral-dark',
  },
  {
    card: 'border-pink-200 bg-gradient-to-b from-white to-pink-50/70',
    badge: 'bg-magenta text-white',
    btn: 'bg-magenta hover:bg-plum text-white',
    accentText: 'text-magenta',
  },
];

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, wishlist } = useApp();
  const navigate = useNavigate();
  const isWished = wishlist.includes(product.id);
  const hash = product.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const theme = PRODUCT_COLOR_THEMES[hash % PRODUCT_COLOR_THEMES.length];

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product, 1);
    navigate('/checkout');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className={`group flex flex-col overflow-hidden rounded-2xl border shadow-soft transition-all duration-200 will-change-transform hover:-translate-y-1 hover:shadow-card ${theme.card}`}
    >
      <Link to={`/shop/${product.id}`} className="relative aspect-[4/3] overflow-hidden bg-cream-200">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 will-change-transform group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.isSampleCatalog && (
            <span className="rounded-full bg-cream/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-earth-dark shadow-sm backdrop-blur-sm">
              Sample Catalogue
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-forest shadow-sm backdrop-blur-sm transition-transform hover:scale-110"
        >
          <Heart className={`h-4 w-4 ${isWished ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${theme.badge}`}>
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-forest">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.rating} ({product.reviewCount})
          </span>
        </div>

        <Link to={`/shop/${product.id}`} className="mt-2">
          <h3 className="font-display text-xl font-semibold leading-snug text-forest group-hover:text-earth-dark transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-forest/70">
          {product.description}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-forest-500">
          <Sparkles className="h-3.5 w-3.5 text-gold-dark shrink-0" />
          <span className="truncate">{product.flowerType}</span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-forest/10">
          <div>
            <span className="text-lg font-bold text-forest">
              ₹{product.priceInr.toLocaleString('en-IN')}
            </span>
            <p className="text-[10px] text-forest/55">
              {product.stockQuantity > 0 ? `${product.stockQuantity} in sample stock` : 'Out of stock'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-forest/20 bg-cream text-forest transition-colors hover:bg-forest hover:text-cream"
              title="Add to Cart"
            >
              <ShoppingBag className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${theme.btn}`}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
