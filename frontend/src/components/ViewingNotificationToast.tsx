import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BellRing, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSuggestedProducts, getViewHistory } from '../utils/viewTracker';

interface SuggestionBanner {
  title: string;
  message: string;
  ctaLabel: string;
  ctaTo: string;
  imageUrl?: string;
}

export const ViewingNotificationToast: React.FC = () => {
  const { products } = useApp();
  const location = useLocation();
  const [banner, setBanner] = useState<SuggestionBanner | null>(null);
  const [dismissedAt, setDismissedAt] = useState<number>(0);

  useEffect(() => {
    const computeSuggestion = () => {
      const history = getViewHistory();
      if (!history.updatedAt || history.updatedAt <= dismissedAt) return;
      if (location.pathname === '/checkout' || location.pathname === '/cart') return;

      const suggested = getSuggestedProducts(products, 1)[0];
      if (history.lastViewedType === 'event' && history.eventCategories[0]) {
        const cat = history.eventCategories[0];
        setBanner({
          title: `Suggestion for your ${cat} search`,
          message: suggested
            ? `Pair your ${cat} decor with "${suggested.name}" (₹${suggested.priceInr}) or generate a custom AI concept in PetalCraft Studio.`
            : `Try PetalCraft Custom Studio to design a custom foam-free ${cat} concept within your budget.`,
          ctaLabel: suggested ? 'View Product' : 'Open Custom Studio',
          ctaTo: suggested ? `/shop/${suggested.id}` : '/custom-design',
          imageUrl: suggested?.imageUrl,
        });
        return;
      }

      if (suggested) {
        setBanner({
          title: 'Recommended From Your Viewing',
          message: `Since you viewed ${history.lastViewedLabel || history.productCategories[0]}, you may also love "${suggested.name}" (₹${suggested.priceInr}).`,
          ctaLabel: 'View Suggestion',
          ctaTo: `/shop/${suggested.id}`,
          imageUrl: suggested.imageUrl,
        });
      }
    };

    const timer = window.setTimeout(computeSuggestion, 1500);
    window.addEventListener('bc-view-updated', computeSuggestion);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('bc-view-updated', computeSuggestion);
    };
  }, [products, location.pathname, dismissedAt]);

  if (!banner) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-magenta/25 bg-white/95 p-3.5 shadow-luxury backdrop-blur-md transition-all"
    >
      <div className="flex items-start gap-3">
        {banner.imageUrl ? (
          <img
            src={banner.imageUrl}
            alt={banner.title}
            className="h-12 w-12 shrink-0 rounded-xl object-cover border border-plum/10"
          />
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blush text-magenta">
            <BellRing className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-magenta">
              <Sparkles className="h-3 w-3" />
              {banner.title}
            </p>
            <button
              type="button"
              onClick={() => {
                setDismissedAt(Date.now());
                setBanner(null);
              }}
              aria-label="Dismiss suggestion"
              className="rounded-full p-0.5 text-plum/50 hover:bg-plum/10 hover:text-plum"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-snug text-plum/80">{banner.message}</p>
          <div className="mt-2 flex items-center gap-3">
            <Link
              to={banner.ctaTo}
              onClick={() => setBanner(null)}
              className="inline-flex items-center rounded-full bg-plum px-3 py-1 text-[11px] font-semibold text-white hover:bg-magenta"
            >
              {banner.ctaLabel}
            </Link>
            <button
              type="button"
              onClick={() => {
                setDismissedAt(Date.now());
                setBanner(null);
              }}
              className="text-[11px] font-medium text-plum/55 hover:text-plum"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
