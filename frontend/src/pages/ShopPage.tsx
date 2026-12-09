import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Info, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { getSuggestedProducts } from '../utils/viewTracker';

const PAGE_SIZE = 24;

export const ShopPage: React.FC = () => {
  const { products } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setPage(1);
  }, [searchParams]);
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'rating'>('popular');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (p.priceInr > maxPrice) return false;
        if (inStockOnly && p.stockQuantity <= 0) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.flowerType.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.priceInr - b.priceInr;
        if (sortBy === 'price-desc') return b.priceInr - a.priceInr;
        if (sortBy === 'rating') return b.rating - a.rating;
        return b.reviewCount - a.reviewCount;
      });
  }, [products, selectedCategory, maxPrice, inStockOnly, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const suggestedProducts = useMemo(() => getSuggestedProducts(products, 4), [products]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setPage(1);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-forest/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
            Sustainable Marketplace
          </span>
          <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-5xl">
            Upcycled Floral Products
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-forest/75">
            Explore {products.length} handcrafted soaps, soy candles, charcoal-free agarbatti, dhoop,
            pooja essentials, and keepsakes made from rescued flowers.
          </p>
        </div>
      </div>

      {/* Personalized Suggestions Based on Viewing History */}
      {suggestedProducts.length > 0 && (
        <section className="mt-8 rounded-2xl border border-magenta/20 bg-blush/35 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-magenta">
            <Sparkles className="h-4 w-4" />
            Suggested Based on Your Viewing
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {suggestedProducts.map((product) => (
              <ProductCard key={`sug-${product.id}`} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Filters & Search */}
      <div className="mt-8 grid gap-4 rounded-2xl border border-forest/10 bg-white p-5 shadow-soft lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-forest/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search soaps, marigold, agarbatti..."
            className="input-luxury pl-10"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="input-luxury"
            aria-label="Filter by category"
          >
            <option value="All">All Categories ({products.length})</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 lg:col-span-3">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-forest/60" />
          <div className="w-full">
            <div className="flex justify-between text-[11px] font-medium text-forest/70">
              <span>Max Price</span>
              <span>₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={150}
              max={3000}
              step={50}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
              className="w-full accent-forest"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 lg:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="input-luxury"
            aria-label="Sort products"
          >
            <option value="popular">Popularity</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleCategoryChange('All')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
            selectedCategory === 'All'
              ? 'bg-forest text-cream'
              : 'border border-forest/15 bg-white text-forest hover:bg-forest/5'
          }`}
        >
          All
        </button>
        {PRODUCT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-forest text-cream'
                : 'border border-forest/15 bg-white text-forest hover:bg-forest/5'
            }`}
          >
            {cat}
          </button>
        ))}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-forest">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="rounded accent-forest"
          />
          Available only
        </label>
      </div>

      {/* Results Count */}
      <p className="mt-6 text-xs text-forest/65">
        Showing {paginated.length} of {filtered.length} products (Page {page} of {totalPages})
      </p>

      {/* Grid */}
      {paginated.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-forest/10 bg-white p-12 text-center">
          <p className="font-display text-2xl text-forest">No matching floral products found</p>
          <p className="mt-2 text-sm text-forest/65">
            Try clearing your search or widening your price range.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {paginated.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
            <button
              key={pNum}
              type="button"
              onClick={() => {
                setPage(pNum);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`h-10 w-10 rounded-full text-xs font-semibold transition-colors ${
                page === pNum
                  ? 'bg-forest text-cream'
                  : 'border border-forest/15 bg-white text-forest hover:bg-forest/5'
              }`}
            >
              {pNum}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
