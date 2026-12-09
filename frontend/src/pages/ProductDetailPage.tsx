import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Flower2,
  Heart,
  Leaf,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import { CUSTOMER_REVIEWS, CustomerReview } from '../data/reviews';
import { recordProductView } from '../utils/viewTracker';
import { Product } from '../types';
import { getLocalProductRecommendations } from '../utils/recommendations';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, addToCart, toggleWishlist, wishlist, user } = useApp();

  const product = products.find((p) => p.id === id);
  const [youMayAlsoLike, setYouMayAlsoLike] = useState<Product[]>([]);
  const [frequentlyViewedTogether, setFrequentlyViewedTogether] = useState<Product[]>([]);
  const [addedRecId, setAddedRecId] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    recordProductView(product);

    const localRecs = getLocalProductRecommendations(product, products, 4);
    setYouMayAlsoLike(localRecs.youMayAlsoLike);
    setFrequentlyViewedTogether(localRecs.frequentlyViewedTogether);

    let active = true;
    fetch(
      `/api/catalog/recommendations?productId=${encodeURIComponent(product.id)}&category=${encodeURIComponent(product.category)}&limit=4`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const byId = new Map(products.map((p) => [p.id, p]));
        const mapList = (rawList: Array<{ productId?: string }>) =>
          rawList
            .map((r) => byId.get(String(r.productId || '')))
            .filter((p): p is Product => Boolean(p) && p!.id !== product.id);

        const apiLike = Array.isArray(data.youMayAlsoLike) ? mapList(data.youMayAlsoLike) : [];
        const apiTogether = Array.isArray(data.frequentlyViewedTogether)
          ? mapList(data.frequentlyViewedTogether)
          : [];

        if (apiLike.length > 0) setYouMayAlsoLike(apiLike);
        if (apiTogether.length > 0) setFrequentlyViewedTogether(apiTogether);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [product?.id, products]);
  const [qty, setQty] = useState(1);
  const [selectedCustom, setSelectedCustom] = useState<string>('');
  const [added, setAdded] = useState(false);

  const initialProductReviews = CUSTOMER_REVIEWS.filter((r) => r.type === 'Product');
  const [reviews, setReviews] = useState<CustomerReview[]>(initialProductReviews);
  const [revForm, setRevForm] = useState({
    userName: user?.name || '',
    city: '',
    rating: 5,
    comment: '',
  });
  const [revSubmitted, setRevSubmitted] = useState(false);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : String(product?.rating || 5.0);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revForm.userName.trim() || !revForm.comment.trim() || !product) return;
    setReviews((prev) => [
      {
        id: `PREV-${Date.now()}`,
        userName: revForm.userName.trim(),
        city: revForm.city.trim() || 'India',
        type: 'Product',
        itemTitle: product.name,
        rating: revForm.rating,
        comment: revForm.comment.trim(),
        date: 'Just now',
      },
      ...prev,
    ]);
    setRevForm({ userName: user?.name || '', city: '', rating: 5, comment: '' });
    setRevSubmitted(true);
    setTimeout(() => setRevSubmitted(false), 3500);
  };

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl text-forest">Product Not Found</h1>
        <Link to="/shop" className="btn-primary mt-6">
          Back to Shop
        </Link>
      </div>
    );
  }

  const isWished = wishlist.includes(product.id);

  const handleAdd = () => {
    addToCart(product, qty, selectedCustom || product.customizationOptions[0]);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest/70 hover:text-forest"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        {/* Image */}
        <div className="overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-soft">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full max-h-[540px] w-full object-cover"
          />
        </div>

        {/* Details */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-forest/10 px-3 py-1 text-xs font-semibold text-forest">
              {product.category}
            </span>
            <span className="text-xs font-mono text-forest/50">{product.id}</span>
            {product.isSampleCatalog && (
              <span className="badge-demo">Sample Catalogue Item</span>
            )}
          </div>

          <h1 className="mt-4 font-display text-4xl font-semibold text-forest sm:text-5xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-4">
            <div className="flex items-center gap-1 text-sm font-semibold text-forest">
              <Star className="h-4 w-4 fill-gold text-gold" />
              {avgRating}
              <span className="font-normal text-forest/60">
                ({reviews.length} customer reviews)
              </span>
            </div>
            <span className="text-xs text-forest/60">
              Stock: {product.stockQuantity} units (demonstration)
            </span>
          </div>

          <p className="mt-5 text-3xl font-bold text-forest">
            ₹{product.priceInr.toLocaleString('en-IN')}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-forest/80">{product.description}</p>

          {/* Environmental Impact Box */}
          <div className="mt-6 rounded-2xl border border-sage bg-forest-50 p-4">
            <div className="flex items-start gap-3">
              <Leaf className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                  Environmental Benefit
                </p>
                <p className="mt-1 text-xs leading-relaxed text-forest/80">
                  {product.environmentalBenefit}
                </p>
                {product.flowersRecycledGrams && (
                  <p className="mt-1.5 text-[11px] font-medium text-earth-dark">
                    Estimated floral biomass upcycled per unit: ~{product.flowersRecycledGrams}g
                    (illustrative estimate)
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Ingredients & Flower Type */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-forest/10 bg-white p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-forest">
                <Flower2 className="h-4 w-4 text-gold-dark" />
                Flower Source
              </p>
              <p className="mt-1 text-xs text-forest/75">{product.flowerType}</p>
            </div>
            <div className="rounded-xl border border-forest/10 bg-white p-4">
              <p className="text-xs font-semibold text-forest">Ingredients &amp; Materials</p>
              <p className="mt-1 text-xs text-forest/75">{product.ingredients.join(', ')}</p>
            </div>
          </div>

          {/* Customization */}
          <div className="mt-6">
            <label className="text-xs font-semibold uppercase tracking-wider text-forest">
              Customization Option
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.customizationOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedCustom(opt)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    (selectedCustom || product.customizationOptions[0]) === opt
                      ? 'bg-forest text-cream'
                      : 'border border-forest/15 bg-white text-forest hover:bg-forest/5'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-forest/20 bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-4 py-2.5 text-sm font-bold text-forest"
              >
                -
              </button>
              <span className="px-3 text-sm font-semibold text-forest">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="px-4 py-2.5 text-sm font-bold text-forest"
              >
                +
              </button>
            </div>

            <button type="button" onClick={handleAdd} className="btn-primary flex-1">
              {added ? (
                <>
                  <Check className="h-4 w-4" /> Added to Cart
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" /> Add to Cart
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                addToCart(product, qty, selectedCustom || product.customizationOptions[0]);
                navigate('/checkout');
              }}
              className="btn-gold"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/20 bg-white text-forest hover:bg-forest/5"
              aria-label="Wishlist"
            >
              <Heart className={`h-5 w-5 ${isWished ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Customer Reviews, Ratings & Feedback */}
      <section className="mt-16 border-t border-plum/10 pt-14">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Rating Summary + Write Review Form */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-plum/10 bg-white p-6 shadow-soft">
              <h2 className="font-display text-3xl font-semibold text-plum">
                Ratings &amp; Reviews
              </h2>
              <div className="mt-4 flex items-center gap-4">
                <div className="text-center">
                  <p className="font-display text-5xl font-bold text-plum">{avgRating}</p>
                  <div className="mt-1 flex justify-center gap-0.5 text-coral">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-plum/65">{reviews.length} reviews</p>
                </div>
                <div className="flex-1 space-y-1.5 text-xs">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = reviews.filter((r) => r.rating === star).length;
                    const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                    return (
                      <div key={star} className="flex items-center gap-2">
                        <span className="w-7 font-semibold text-plum">{star}★</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-blush">
                          <div
                            className="h-full rounded-full bg-coral"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-plum/60">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="space-y-3 rounded-3xl border border-plum/10 bg-white p-6 shadow-soft"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-semibold text-plum">
                  Leave Product Feedback
                </h3>
                {revSubmitted && (
                  <span className="rounded-full bg-leaf/15 px-3 py-0.5 text-[11px] font-semibold text-leaf-dark">
                    Review posted!
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Your Name *"
                  value={revForm.userName}
                  onChange={(e) => setRevForm({ ...revForm, userName: e.target.value })}
                  className="input-luxury"
                />
                <input
                  placeholder="City"
                  value={revForm.city}
                  onChange={(e) => setRevForm({ ...revForm, city: e.target.value })}
                  className="input-luxury"
                />
              </div>
              <select
                value={revForm.rating}
                onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}
                className="input-luxury"
              >
                <option value={5}>★★★★★ — Excellent (5/5)</option>
                <option value={4}>★★★★☆ — Very Good (4/5)</option>
                <option value={3}>★★★☆☆ — Good (3/5)</option>
                <option value={2}>★★☆☆☆ — Fair (2/5)</option>
                <option value={1}>★☆☆☆☆ — Needs Improvement (1/5)</option>
              </select>
              <textarea
                required
                rows={3}
                placeholder={`Share your experience with ${product.name}...`}
                value={revForm.comment}
                onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })}
                className="input-luxury"
              />
              <button type="submit" className="btn-primary w-full text-xs">
                Submit Review
              </button>
            </form>
          </div>

          {/* Review Cards */}
          <div className="space-y-4 lg:col-span-7">
            <h3 className="font-display text-2xl font-semibold text-plum">
              Verified Customer Feedback ({reviews.length})
            </h3>
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-plum/10 bg-white p-5 shadow-soft"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-plum">{rev.userName}</p>
                    <p className="text-[11px] text-plum/60">
                      {rev.city} · {rev.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 text-coral">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-plum/80 sm:text-sm">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1: You May Also Like (Same Category, Dynamic & Non-Repetitive) */}
      {youMayAlsoLike.length > 0 && (
        <section className="mt-20 border-t border-forest/10 pt-14">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
                More from {product.category}
              </span>
              <h2 className="mt-1 font-display text-3xl font-semibold text-forest">
                You May Also Like
              </h2>
            </div>
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="text-xs font-semibold text-magenta hover:underline"
            >
              Explore all {product.category} →
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {youMayAlsoLike.map((p) => (
              <ProductCard key={`like-${p.id}`} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Section 2: Frequently Viewed Together (Complementary Related Categories + Individual Add to Cart) */}
      {frequentlyViewedTogether.length > 0 && (
        <section className="mt-16 rounded-3xl border border-forest/10 bg-white/90 p-6 shadow-soft sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf-dark">
                Complete Your Ritual
              </span>
              <h2 className="mt-1 font-display text-3xl font-semibold text-forest">
                Frequently Viewed Together
              </h2>
              <p className="mt-1 text-xs text-forest/70">
                Complementary eco-friendly items curated to pair with {product.name}.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {frequentlyViewedTogether.map((item) => {
              const isAddedNow = addedRecId === item.id;
              return (
                <div
                  key={`fvt-${item.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-forest/10 bg-cream/60 shadow-soft transition-all duration-200 will-change-transform hover:-translate-y-1 hover:shadow-card"
                >
                  <Link
                    to={`/shop/${item.id}`}
                    className="relative aspect-[4/3] overflow-hidden bg-cream-200"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-forest shadow-sm">
                      {item.category}
                    </span>
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <Link
                      to={`/shop/${item.id}`}
                      className="font-display text-lg font-semibold leading-snug text-forest hover:text-magenta line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                      <span className="text-base font-bold text-forest">
                        ₹{item.priceInr.toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(item, 1);
                          setAddedRecId(item.id);
                          window.setTimeout(() => {
                            setAddedRecId((curr) => (curr === item.id ? null : curr));
                          }, 1800);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                          isAddedNow
                            ? 'bg-leaf text-white'
                            : 'bg-forest text-cream hover:bg-magenta'
                        }`}
                      >
                        {isAddedNow ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Added
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="h-3.5 w-3.5" />
                            Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
