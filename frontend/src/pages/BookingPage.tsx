import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Leaf, Upload } from 'lucide-react';
import { EVENT_CATEGORIES } from '../data/eventDesigns';
import { useApp } from '../context/AppContext';

const CATEGORY_CONFIGURED_COLLECTION_KG: Record<string, number> = {
  Marriage: 45,
  Reception: 40,
  Birthday: 15,
  Haldi: 25,
  Housewarming: 15,
  Engagement: 25,
  'Baby Shower': 18,
  'Naming Ceremony': 15,
  'Ganapathi Decoration': 30,
  'Temple Decoration': 35,
  'Corporate Events': 25,
  'Customized Events': 20,
};

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { token, recordDesignBooking, refreshImpactFromBackend } = useApp();

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    eventCategory: searchParams.get('category') || 'Marriage',
    designId: searchParams.get('designId') || '',
    designName: searchParams.get('designName') || '',
    eventDate: '',
    location: '',
    guestCount: 150,
    budgetInr: 50000,
    customizationNotes: '',
    referenceImageName: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const estimatedWastePreventedKg = CATEGORY_CONFIGURED_COLLECTION_KG[form.eventCategory] ?? 20;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          ...form,
          collectionWeightKg: estimatedWastePreventedKg,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        await refreshImpactFromBackend();
        setSubmittedRef(data.bookingId || `REQ-${Date.now().toString().slice(-5)}`);
        setSubmitting(false);
        return;
      }
    } catch {
      // Graceful local confirmation when backend is not connected
    }

    recordDesignBooking(
      form.designName || form.designId || form.eventCategory,
      form.eventCategory,
      estimatedWastePreventedKg
    );
    setSubmittedRef(`REQ-${Date.now().toString().slice(-5)}`);
    setSubmitting(false);
  };

  if (submittedRef) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <div className="rounded-3xl border border-forest/10 bg-white p-8 shadow-soft">
          <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
          <h1 className="mt-4 font-display text-3xl font-semibold text-forest">
            Quotation Request Received
          </h1>
          <p className="mt-2 text-sm text-forest/75">
            Reference ID: <strong>{submittedRef}</strong>. Our sustainable decoration team will
            review your venue details and send a tailored quotation.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-forest-50 px-4 py-2 text-xs font-semibold text-forest">
            <Leaf className="h-4 w-4" />
            Estimated {estimatedWastePreventedKg} kg floral waste logged to Impact Dashboard!
          </div>
        </div>
      </div>
    );
  }

const CURATED_PACKAGES = [
  {
    name: 'Birthday Floral Package',
    category: 'Birthday',
    budgetInr: 18000,
    desc: 'Foam-free balloon-free floral backdrop, marigold & rose table garlands, and eco return favours.',
  },
  {
    name: 'Wedding Memories Package',
    category: 'Marriage',
    budgetInr: 65000,
    desc: 'Grand recycled-flower mandap, entrance arch, reception stage, and post-event petal upcycling.',
  },
  {
    name: 'Housewarming Collection',
    category: 'Housewarming',
    budgetInr: 22000,
    desc: 'Traditional mango-leaf & marigold doorway torans, brass urli bowls, and sacred pooja agarbatti.',
  },
  {
    name: 'Corporate Sustainable Gifting',
    category: 'Corporate Events',
    budgetInr: 45000,
    desc: 'Bulk recycled-flower soy candles, artisan soaps, and custom-branded eco hampers for teams.',
  },
  {
    name: 'Bulk Candles & Soaps Order',
    category: 'Customized Events',
    budgetInr: 25000,
    desc: 'Wholesale wedding favours & event giveaways (50–500+ units) crafted from rescued petals.',
  },
];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-forest/10 pb-6">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
          Events &amp; Bulk Orders
        </span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-5xl">
          Book Event Decor &amp; Bulk Packages
        </h1>
        <p className="mt-2 text-sm text-forest/75">
          Select a curated package or request a custom quotation for weddings, Ganapathi &amp;
          festival decor, housewarmings, or bulk candles &amp; soaps. Track all requests in your
          Personal Dashboard.
        </p>
      </div>

      {/* Curated Packages Grid */}
      <div className="mt-8">
        <h2 className="font-display text-2xl font-semibold text-plum">
          Curated Packages &amp; Bulk Collections
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CURATED_PACKAGES.map((pkg) => {
            const selected = form.designName === pkg.name;
            return (
              <button
                key={pkg.name}
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    eventCategory: pkg.category,
                    designName: pkg.name,
                    budgetInr: pkg.budgetInr,
                    customizationNotes: `Interested in ${pkg.name}.`,
                  })
                }
                className={`rounded-2xl border p-5 text-left transition ${
                  selected
                    ? 'border-magenta bg-blush/60 shadow-card'
                    : 'border-plum/10 bg-white hover:border-magenta/50 shadow-soft'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-blush px-2.5 py-0.5 text-[10px] font-bold text-magenta">
                    {pkg.category}
                  </span>
                  <span className="text-xs font-bold text-plum">
                    From ₹{pkg.budgetInr.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="mt-2.5 font-display text-xl font-semibold text-plum">{pkg.name}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-plum/75">{pkg.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-6 rounded-3xl border border-forest/10 bg-white p-6 shadow-soft sm:p-8"
      >
        <div className="flex items-center gap-2 rounded-xl bg-forest-50 p-3.5 text-xs text-forest">
          <Leaf className="h-4 w-4 shrink-0 text-forest" />
          <span>
            Booking this {form.eventCategory} concept is estimated to divert{' '}
            <strong>~{estimatedWastePreventedKg} kg</strong> of flowers from landfill waste (logged
            to the Environmental Impact Dashboard upon submission).
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-forest">Your Name *</label>
            <input
              required
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              className="input-luxury mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-forest">Email Address *</label>
            <input
              required
              type="email"
              value={form.customerEmail}
              onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
              className="input-luxury mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-forest">Phone / WhatsApp *</label>
            <input
              required
              type="tel"
              value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              className="input-luxury mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-forest">Event Category *</label>
            <select
              value={form.eventCategory}
              onChange={(e) => setForm({ ...form, eventCategory: e.target.value })}
              className="input-luxury mt-1"
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-forest">Selected Design ID (Optional)</label>
            <input
              value={form.designId}
              onChange={(e) => setForm({ ...form, designId: e.target.value })}
              placeholder="e.g. EVT-MAR-001"
              className="input-luxury mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-forest">Event Date *</label>
            <input
              required
              type="date"
              value={form.eventDate}
              onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              className="input-luxury mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-forest">Event City &amp; Venue *</label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Bengaluru, Courtyard Venue"
              className="input-luxury mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-forest">Estimated Guest Count</label>
            <input
              type="number"
              min={10}
              value={form.guestCount}
              onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) })}
              className="input-luxury mt-1"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-forest">
              Target Budget (₹{form.budgetInr.toLocaleString('en-IN')})
            </label>
            <input
              type="range"
              min={10000}
              max={300000}
              step={5000}
              value={form.budgetInr}
              onChange={(e) => setForm({ ...form, budgetInr: Number(e.target.value) })}
              className="mt-2 w-full accent-forest"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-forest">
              Customization Requirements
            </label>
            <textarea
              rows={3}
              value={form.customizationNotes}
              onChange={(e) => setForm({ ...form, customizationNotes: e.target.value })}
              placeholder="Preferred flower colors, stage dimensions, entrance arch, post-event garland keepsakes..."
              className="input-luxury mt-1"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-forest">
              Reference Image (Optional)
            </label>
            <label className="mt-1 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-forest/25 bg-cream p-4 text-xs text-forest/75 hover:border-forest">
              <Upload className="h-4 w-4 text-forest" />
              <span>
                {form.referenceImageName
                  ? `Selected: ${form.referenceImageName}`
                  : 'Upload venue photo or moodboard reference'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  setForm({
                    ...form,
                    referenceImageName: e.target.files?.[0]?.name || '',
                  })
                }
              />
            </label>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          <Calendar className="h-4 w-4" />
          {submitting ? 'Submitting Request...' : 'Submit Quotation Request'}
        </button>
      </form>
    </div>
  );
};
