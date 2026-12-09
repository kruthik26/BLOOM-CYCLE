import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Info, Search, X } from 'lucide-react';
import { EVENT_CATEGORIES } from '../data/eventDesigns';
import { useApp } from '../context/AppContext';
import { EventDesign } from '../types';
import { EventDesignCard } from '../components/EventDesignCard';
import { recordEventView } from '../utils/viewTracker';

const PAGE_SIZE = 24;

export const EventCategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { eventDesigns } = useApp();

  const categoryMeta = EVENT_CATEGORIES.find((c) => c.slug === slug);

  useEffect(() => {
    setSearch('');
    setStyleFilter('All');
    setVenueFilter('All');
    setSizeFilter('All');
    setColorFilter('All');
    setFlowerFilter('All');
    setPage(1);
    setInspectDesign(null);
    if (categoryMeta) {
      recordEventView(categoryMeta.name);
    }
  }, [slug, categoryMeta?.name]);

  const [search, setSearch] = useState('');
  const [styleFilter, setStyleFilter] = useState<string>('All');
  const [venueFilter, setVenueFilter] = useState<string>('All');
  const [sizeFilter, setSizeFilter] = useState<string>('All');
  const [colorFilter, setColorFilter] = useState<string>('All');
  const [flowerFilter, setFlowerFilter] = useState<string>('All');
  const [maxBudget, setMaxBudget] = useState<number>(300000);
  const [page, setPage] = useState(1);
  const [inspectDesign, setInspectDesign] = useState<EventDesign | null>(null);

  const categoryDesigns = useMemo(() => {
    if (!categoryMeta) return [];
    return eventDesigns.filter((d) => d.category === categoryMeta.name);
  }, [eventDesigns, categoryMeta]);

  const colorOptions = useMemo(
    () => Array.from(new Set(categoryDesigns.map((d) => d.colorTheme))),
    [categoryDesigns]
  );

  const flowerOptions = useMemo(
    () => Array.from(new Set(categoryDesigns.flatMap((d) => d.flowerTypes))),
    [categoryDesigns]
  );

  const filtered = useMemo(() => {
    return categoryDesigns.filter((d) => {
      if (styleFilter !== 'All' && d.style !== styleFilter) return false;
      if (venueFilter !== 'All' && !d.venueType.includes(venueFilter)) return false;
      if (sizeFilter !== 'All' && d.eventSize !== sizeFilter) return false;
      if (colorFilter !== 'All' && d.colorTheme !== colorFilter) return false;
      if (flowerFilter !== 'All' && !d.flowerTypes.includes(flowerFilter)) return false;
      if (d.priceMinInr > maxBudget) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          d.name.toLowerCase().includes(q) ||
          d.id.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [
    categoryDesigns,
    styleFilter,
    venueFilter,
    sizeFilter,
    colorFilter,
    flowerFilter,
    maxBudget,
    search,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (!categoryMeta) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl text-forest">Event Category Not Found</h1>
        <Link to="/events" className="btn-primary mt-6">
          View All Event Categories
        </Link>
      </div>
    );
  }

  const handleRequestQuote = (design: EventDesign) => {
    navigate(
      `/booking?category=${encodeURIComponent(design.category)}&designId=${encodeURIComponent(design.id)}&designName=${encodeURIComponent(design.name)}`
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest/70 hover:text-forest"
      >
        <ArrowLeft className="h-4 w-4" />
        All Event Categories
      </Link>

      <div className="mt-4 flex flex-col gap-4 border-b border-forest/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
            {categoryDesigns.length} Unique Decoration Concepts
          </span>
          <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-5xl">
            {categoryMeta.name} Decorations
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-forest/75">{categoryMeta.tagline}</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-2.5 text-xs text-earth-dark">
          <Info className="h-4 w-4 shrink-0" />
          <span>Custom floral gallery — tailored to your venue.</span>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-8 grid gap-3 rounded-2xl border border-forest/10 bg-white p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-forest/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search design name or ID..."
            className="input-luxury pl-10"
          />
        </div>

        <select
          value={styleFilter}
          onChange={(e) => {
            setStyleFilter(e.target.value);
            setPage(1);
          }}
          className="input-luxury"
        >
          <option value="All">All Styles</option>
          <option value="Traditional">Traditional</option>
          <option value="Modern">Modern</option>
          <option value="Luxury">Luxury</option>
          <option value="Minimalist">Minimalist</option>
        </select>

        <select
          value={venueFilter}
          onChange={(e) => {
            setVenueFilter(e.target.value);
            setPage(1);
          }}
          className="input-luxury"
        >
          <option value="All">Indoor &amp; Outdoor</option>
          <option value="Indoor">Indoor</option>
          <option value="Outdoor">Outdoor</option>
        </select>

        <select
          value={sizeFilter}
          onChange={(e) => {
            setSizeFilter(e.target.value);
            setPage(1);
          }}
          className="input-luxury"
        >
          <option value="All">All Event Sizes</option>
          <option value="Small">Small Events</option>
          <option value="Medium">Medium Events</option>
          <option value="Large">Large Events</option>
        </select>

        <select
          value={colorFilter}
          onChange={(e) => {
            setColorFilter(e.target.value);
            setPage(1);
          }}
          className="input-luxury"
        >
          <option value="All">All Color Themes</option>
          {colorOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={flowerFilter}
          onChange={(e) => {
            setFlowerFilter(e.target.value);
            setPage(1);
          }}
          className="input-luxury"
        >
          <option value="All">All Flower Types</option>
          {flowerOptions.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>

        <div className="sm:col-span-2 flex flex-col justify-center">
          <div className="flex justify-between text-[11px] font-medium text-forest/75">
            <span>Max Starting Budget</span>
            <span>₹{maxBudget.toLocaleString('en-IN')}</span>
          </div>
          <input
            type="range"
            min={10000}
            max={300000}
            step={5000}
            value={maxBudget}
            onChange={(e) => {
              setMaxBudget(Number(e.target.value));
              setPage(1);
            }}
            className="mt-1 w-full accent-forest"
          />
        </div>
      </div>

      <p className="mt-6 text-xs text-forest/65">
        Showing {paginated.length} of {filtered.length} designs in {categoryMeta.name} (Page {page}{' '}
        of {totalPages})
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {paginated.map((design) => (
          <EventDesignCard
            key={design.id}
            design={design}
            onRequestQuote={handleRequestQuote}
            onInspect={setInspectDesign}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-12 flex flex-wrap justify-center gap-2">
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

      {/* Design Detail Modal */}
      {inspectDesign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-900/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-cream p-6 shadow-luxury sm:p-8">
            <button
              type="button"
              onClick={() => setInspectDesign(null)}
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-forest shadow-sm"
            >
              <X className="h-5 w-5" />
            </button>

            <img
              src={inspectDesign.imageUrl}
              alt={inspectDesign.name}
              className="h-64 w-full rounded-2xl object-cover"
            />
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-cream">
                {inspectDesign.id}
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-forest">
                {inspectDesign.style} · {inspectDesign.eventSize} · {inspectDesign.venueType}
              </span>
            </div>
            <h2 className="mt-3 font-display text-3xl font-semibold text-forest">
              {inspectDesign.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-forest/80">
              {inspectDesign.description}
            </p>

            <div className="mt-5 grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-white p-3.5">
                <p className="font-semibold text-forest">Flowers Used</p>
                <p className="mt-1 text-forest/75">{inspectDesign.flowerTypes.join(', ')}</p>
              </div>
              <div className="rounded-xl bg-white p-3.5">
                <p className="font-semibold text-forest">Recycled Materials</p>
                <p className="mt-1 text-forest/75">{inspectDesign.recycledMaterials.join(', ')}</p>
              </div>
              <div className="rounded-xl bg-white p-3.5">
                <p className="font-semibold text-forest">Customization Options</p>
                <p className="mt-1 text-forest/75">
                  {inspectDesign.customizationOptions.join(' • ')}
                </p>
              </div>
              <div className="rounded-xl bg-white p-3.5">
                <p className="font-semibold text-forest">Setup Requirements</p>
                <p className="mt-1 text-forest/75">{inspectDesign.setupRequirements}</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-forest/10 pt-5">
              <div>
                <p className="text-xs text-forest/60">Estimated Range</p>
                <p className="text-xl font-bold text-forest">
                  ₹{inspectDesign.priceMinInr.toLocaleString('en-IN')} – ₹
                  {inspectDesign.priceMaxInr.toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const target = inspectDesign;
                  setInspectDesign(null);
                  handleRequestQuote(target);
                }}
                className="btn-primary"
              >
                Request a Quote
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
