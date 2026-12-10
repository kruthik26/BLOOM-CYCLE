import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  Info,
  MessageCircle,
  Send,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EVENT_CATEGORIES } from '../data/eventDesigns';
import { ProductCard } from '../components/ProductCard';
import { EventDesignCard } from '../components/EventDesignCard';
import { getWhatsAppUrl } from '../data/siteConfig';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export const AIStudioPage: React.FC = () => {
  const { products, eventDesigns, saveAiDesign, token } = useApp();
  const navigate = useNavigate();

  const [prompt, setPrompt] = useState(
    'I want a traditional South Indian wedding decoration with yellow and white recycled flowers, a beautiful entrance, stage decoration and sustainable floral arrangements within ₹50,000.'
  );
  const [eventType, setEventType] = useState('Marriage');
  const [budgetInr, setBudgetInr] = useState(50000);
  const [colorTheme, setColorTheme] = useState('Yellow & White');
  const [style, setStyle] = useState<'Traditional' | 'Modern' | 'Luxury' | 'Minimalist'>(
    'Traditional'
  );
  const [loading, setLoading] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [followUp, setFollowUp] = useState('');

  const [result, setResult] = useState<{
    planSummary: string;
    estimatedCostInr: number;
    materials: string[];
    arrangements: string[];
    previewImageUrl: string;
    recommendedProducts: typeof products;
    recommendedDesigns: typeof eventDesigns;
    poweredBy: string;
  } | null>(null);

  const generateDesign = async (customPrompt: string, isRefinement = false) => {
    setLoading(true);
    setSavedNotice(false);

    // Smart catalogue matching scored by Event Type, Style, Color Theme, and Budget proximity
    const colorTokens = colorTheme
      .toLowerCase()
      .split(/[\s,&/]+/)
      .filter((w) => w.length > 2);

    const categoryPool = eventDesigns.filter((d) => d.category === eventType);
    const scoredDesigns = categoryPool
      .map((d) => {
        let score = 0;
        if (d.style === style) score += 60;
        const dColor = d.colorTheme.toLowerCase();
        if (colorTokens.some((tok) => dColor.includes(tok))) score += 25;

        const midPrice = (d.priceMinInr + d.priceMaxInr) / 2;
        if (budgetInr >= d.priceMinInr && budgetInr <= d.priceMaxInr * 1.15) {
          score += 45;
        } else if (d.priceMinInr > budgetInr * 1.35) {
          score -= 35;
        }
        const closeness = Math.max(
          0,
          35 - (Math.abs(midPrice - budgetInr) / Math.max(5000, budgetInr)) * 35
        );
        score += closeness;

        // Budget-appropriate size boost
        if (budgetInr <= 35000 && d.eventSize === 'Small') score += 20;
        else if (budgetInr > 35000 && budgetInr <= 90000 && d.eventSize === 'Medium') score += 20;
        else if (budgetInr > 90000 && d.eventSize === 'Large') score += 20;

        // Avoid repeating the exact same preview image on consecutive generations
        if (result?.previewImageUrl && d.imageUrl === result.previewImageUrl) {
          score -= 15;
        }

        // Small jitter among close matches so different runs/prompts explore fresh designs
        return { design: d, score: score + Math.random() * 6 };
      })
      .sort((a, b) => b.score - a.score);

    const fallbackDesigns: typeof eventDesigns = [];
    const seenImgs = new Set<string>();
    for (const entry of scoredDesigns) {
      if (!seenImgs.has(entry.design.imageUrl)) {
        fallbackDesigns.push(entry.design);
        seenImgs.add(entry.design.imageUrl);
      }
      if (fallbackDesigns.length >= 3) break;
    }
    if (fallbackDesigns.length < 3) {
      for (const entry of scoredDesigns) {
        if (!fallbackDesigns.some((x) => x.id === entry.design.id)) {
          fallbackDesigns.push(entry.design);
        }
        if (fallbackDesigns.length >= 3) break;
      }
    }

    const productPool = products.filter(
      (p) =>
        p.category === 'Gift Hampers' ||
        p.category === 'Agarbatti' ||
        p.category === 'Floral Candles' ||
        p.category === 'Home Decor' ||
        p.category === 'Floral Photo Frames' ||
        p.category === 'Recycled Flower Soaps'
    );
    const matchedProducts = [...productPool]
      .sort((a, b) => {
        const aScore = (budgetInr >= 60000 ? a.priceInr : 1000 - a.priceInr) + Math.random() * 250;
        const bScore = (budgetInr >= 60000 ? b.priceInr : 1000 - b.priceInr) + Math.random() * 250;
        return bScore - aScore;
      })
      .slice(0, 4);

    try {
      const res = await fetch('/api/ai/design', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          prompt: customPrompt,
          eventType,
          budgetInr,
          colorTheme,
          style,
          catalogueDesignIds: fallbackDesigns.map((d) => ({
            id: d.id,
            name: d.name,
            priceMinInr: d.priceMinInr,
          })),
          catalogueProductIds: matchedProducts.map((p) => ({
            id: p.id,
            name: p.name,
            priceInr: p.priceInr,
          })),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResult({
          planSummary: data.planSummary,
          estimatedCostInr: data.estimatedCostInr || budgetInr,
          materials: data.materials || fallbackDesigns[0]?.recycledMaterials || [],
          arrangements: data.arrangements || [
            'Welcome arch with rescued marigold & jasmine garlands',
            'Foam-free main stage backdrop on reclaimed teak framing',
            'Brass urli pathway with floating recycled petals',
          ],
          previewImageUrl: data.previewImageUrl || fallbackDesigns[0]?.imageUrl || '/images/wedding-mandap.png',
          recommendedProducts: matchedProducts,
          recommendedDesigns: fallbackDesigns,
          poweredBy: data.poweredBy || 'Bloom AI Backend',
        });
        setChatHistory((prev) => [
          ...prev,
          { role: 'user', text: customPrompt },
          { role: 'assistant', text: data.planSummary },
        ]);
        setLoading(false);
        return;
      }
    } catch {
      // Fallback gracefully to structured catalogue planner when backend is offline
    }

    const planSummary = `${isRefinement ? 'Updated' : 'Curated'} ${style.toLowerCase()} ${eventType.toLowerCase()} concept in ${colorTheme} within ₹${budgetInr.toLocaleString('en-IN')}: Features a grand entrance toran of temple-rescued marigold and mogra jasmine, a foam-free reclaimed teak stage backdrop, and brass urli petal accents—with 100% post-event flower collection for upcycling.`;

    setResult({
      planSummary,
      estimatedCostInr: Math.min(budgetInr, fallbackDesigns[0]?.priceMinInr || budgetInr),
      materials: [
        'Temple-rescued marigold & jasmine garlands',
        'Reclaimed teakwood & bamboo framing (zero floral foam)',
        'Hammered brass urlis & handspun cotton drapes',
      ],
      arrangements: [
        'Entrance Archway: Cascading yellow & white recycled flower curtain',
        'Main Stage: Asymmetric botanical canopy with brass bell accents',
        'Guest Tables & Aisle: Terracotta & brass petal bowls with soy floral candles',
      ],
      previewImageUrl: fallbackDesigns[0]?.imageUrl || '/images/wedding-mandap.png',
      recommendedProducts: matchedProducts,
      recommendedDesigns: fallbackDesigns,
      poweredBy: 'Bloom Cycle Catalogue Planner (Connect GEMINI_API_KEY on backend for live Gemini generation)',
    });

    setChatHistory((prev) => [
      ...prev,
      { role: 'user', text: customPrompt },
      { role: 'assistant', text: planSummary },
    ]);
    setLoading(false);
  };

  const handleSave = () => {
    if (!result) return;
    saveAiDesign({
      id: `AI-${Date.now()}`,
      prompt,
      eventType,
      budgetInr,
      colors: [colorTheme],
      style,
      planSummary: result.planSummary,
      estimatedCostInr: result.estimatedCostInr,
      materials: result.materials,
      recommendedProductIds: result.recommendedProducts.map((p) => p.id),
      recommendedDesignIds: result.recommendedDesigns.map((d) => d.id),
      createdAt: new Date().toISOString(),
    });
    setSavedNotice(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-forest/10 pb-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-gold/20 px-3.5 py-1 text-xs font-semibold text-earth-dark">
          <Sparkles className="h-3.5 w-3.5" />
          PETALCRAFT STUDIO — CREATE YOUR OWN CUSTOM DESIGN
        </span>
        <h1 className="mt-3 font-display text-4xl font-semibold text-forest sm:text-5xl">
          Create Your Custom Decoration
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-forest/75">
          Describe your celebration in plain language. Our PetalCraft Planner matches your event,
          budget, and floral palette to real Bloom Cycle designs and sustainable products.
        </p>
      </div>

      {/* Controls */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 rounded-3xl border border-forest/10 bg-white p-6 shadow-soft lg:col-span-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-forest">
              Describe Your Dream Decoration
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="input-luxury mt-2"
              placeholder="Describe colors, venue, entrance, stage, and budget..."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-forest">Event Type</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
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
              <label className="text-xs font-semibold text-forest">Decoration Style</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as typeof style)}
                className="input-luxury mt-1"
              >
                <option value="Traditional">Traditional</option>
                <option value="Modern">Modern</option>
                <option value="Luxury">Luxury</option>
                <option value="Minimalist">Minimalist</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-forest">Color Palette</label>
              <select
                value={colorTheme}
                onChange={(e) => setColorTheme(e.target.value)}
                className="input-luxury mt-1"
              >
                <option value="Yellow & White">Yellow &amp; White</option>
                <option value="Red & Gold">Red &amp; Gold</option>
                <option value="Green & Ivory">Green &amp; Ivory</option>
                <option value="Pastel Pink & Lavender">Pastel Pink &amp; Lavender</option>
                <option value="Orange & Earthy">Orange &amp; Earthy</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-forest">
                Budget: ₹{budgetInr.toLocaleString('en-IN')}
              </label>
              <input
                type="range"
                min={15000}
                max={250000}
                step={5000}
                value={budgetInr}
                onChange={(e) => setBudgetInr(Number(e.target.value))}
                className="mt-3 w-full accent-forest"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => generateDesign(prompt)}
            className="btn-primary w-full"
          >
            <Wand2 className="h-4 w-4" />
            {loading ? 'Generating Sustainable Concept...' : 'Generate Dream Decoration'}
          </button>

          {/* Conversational Refinement */}
          {chatHistory.length > 0 && (
            <div className="border-t border-forest/10 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                Refine Your Custom Plan
              </p>
              <div className="mt-3 max-h-48 space-y-2 overflow-y-auto pr-1 text-xs">
                {chatHistory.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-3 ${
                      m.role === 'user'
                        ? 'bg-cream text-forest'
                        : 'bg-forest text-cream'
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!followUp.trim()) return;
                  generateDesign(followUp, true);
                  setFollowUp('');
                }}
                className="mt-3 flex gap-2"
              >
                <input
                  value={followUp}
                  onChange={(e) => setFollowUp(e.target.value)}
                  placeholder="e.g. Add more brass urlis and reduce cost..."
                  className="input-luxury py-2 text-xs"
                />
                <button
                  type="submit"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest text-cream"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Preview Output */}
        <div className="lg:col-span-7">
          {!result ? (
            <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-3xl border border-dashed border-forest/20 bg-white/70 p-10 text-center">
              <Sparkles className="h-10 w-10 text-gold-dark" />
              <h2 className="mt-4 font-display text-3xl font-semibold text-forest">
                Your Custom Concept Appears Here
              </h2>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-forest/70">
                Click &ldquo;Generate Dream Decoration&rdquo; to receive a complete floral plan,
                estimated cost breakdown, recycled materials list, and matching Bloom Cycle items.
              </p>
            </div>
          ) : (
            <div className="space-y-6 rounded-3xl border border-forest/10 bg-white p-6 shadow-soft sm:p-8">
              <div className="relative overflow-hidden rounded-2xl">
                <img
                  src={result.previewImageUrl}
                  alt="Illustrative custom decoration concept"
                  className="h-64 w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-[11px] font-medium text-earth-dark">
                  Illustrative Visual Concept — Not an exact physical replica
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-earth">
                    {eventType} · {style} · {colorTheme}
                  </span>
                  <h2 className="font-display text-3xl font-semibold text-forest">
                    Estimated Budget: ₹{result.estimatedCostInr.toLocaleString('en-IN')}
                  </h2>
                </div>
                <span className="rounded-full bg-forest/10 px-3 py-1 text-[11px] font-medium text-forest">
                  {result.poweredBy}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-forest/80">{result.planSummary}</p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-cream p-4 text-xs">
                  <p className="font-semibold text-forest">Recommended Recycled Materials</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-forest/80">
                    {result.materials.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-cream p-4 text-xs">
                  <p className="font-semibold text-forest">Suggested Arrangements</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-forest/80">
                    {result.arrangements.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-gold/40 bg-gold/10 p-3 text-[11px] text-earth-dark">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Note: Concept images and cost estimates are illustrative. Final physical
                  installations are confirmed after venue review and official quotation.
                </span>
              </div>

              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={handleSave} className="btn-secondary">
                  <Bookmark className="h-4 w-4" />
                  {savedNotice ? 'Saved to Account!' : 'Save Design'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/booking?category=${encodeURIComponent(eventType)}&designName=${encodeURIComponent(`Custom Concept: ${style} ${colorTheme}`)}`
                    )
                  }
                  className="btn-primary"
                >
                  <Calendar className="h-4 w-4" />
                  Request a Quote
                </button>
                <a
                  href={getWhatsAppUrl(
                    `Hello Bloom Cycle! I crafted a custom ${eventType} concept (${style}, ${colorTheme}, budget ₹${budgetInr.toLocaleString('en-IN')}) and would like a quote.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-gold"
                >
                  <MessageCircle className="h-4 w-4" />
                  Share on WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Catalogue Matches */}
      {result && (
        <div className="mt-16 space-y-14">
          <section>
            <h2 className="font-display text-3xl font-semibold text-forest">
              Matching Bloom Cycle Decoration Concepts
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {result.recommendedDesigns.map((d) => (
                <EventDesignCard
                  key={d.id}
                  design={d}
                  onRequestQuote={(design) =>
                    navigate(
                      `/booking?category=${encodeURIComponent(design.category)}&designId=${encodeURIComponent(design.id)}`
                    )
                  }
                />
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-3xl font-semibold text-forest">
              Recommended Sustainable Return Gifts &amp; Pooja Products
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {result.recommendedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
