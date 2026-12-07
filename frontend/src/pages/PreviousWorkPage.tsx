import React, { useState } from 'react';
import { MapPin, Recycle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PreviousWorkPage: React.FC = () => {
  const { portfolio } = useApp();
  const [filter, setFilter] = useState<string>('All');
  const [showBeforeId, setShowBeforeId] = useState<Record<string, boolean>>({});

  const categories = ['All', ...Array.from(new Set(portfolio.map((p) => p.eventType)))];
  const visible = filter === 'All' ? portfolio : portfolio.filter((p) => p.eventType === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-forest/10 pb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
          Portfolio &amp; Case Studies
        </span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-5xl">
          Previous Work
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-forest/75">
          Explore our sustainable celebration transformations and zero-waste floral installations
          across weddings, temples, and community gatherings.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              filter === cat
                ? 'bg-forest text-cream'
                : 'border border-forest/15 bg-white text-forest hover:bg-forest/5'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((project) => {
          const showingBefore = Boolean(showBeforeId[project.id] && project.beforeImageUrl);
          return (
            <div key={project.id} className="card-luxury flex flex-col overflow-hidden">
              <div className="relative aspect-[16/10] overflow-hidden bg-cream-200">
                <img
                  src={showingBefore ? project.beforeImageUrl : project.afterImageUrl}
                  alt={project.title}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex gap-2">
                  <span className="rounded-full bg-forest px-2.5 py-0.5 text-[10px] font-semibold text-cream">
                    {project.eventType}
                  </span>
                </div>
                {project.beforeImageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setShowBeforeId((prev) => ({ ...prev, [project.id]: !prev[project.id] }))
                    }
                    className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-forest shadow-sm"
                  >
                    {showingBefore ? 'View After' : 'View Before'}
                  </button>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-1.5 text-xs text-earth">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{project.location}</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold text-forest">
                  {project.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-forest/75">{project.description}</p>

                <div className="mt-4 space-y-1.5 rounded-xl bg-cream p-3.5 text-xs text-forest/80">
                  <p>
                    <strong>Flowers Reused:</strong> {project.flowersReused}
                  </p>
                  <p className="flex items-center gap-1">
                    <Recycle className="h-3.5 w-3.5 text-forest" />
                    <strong>Waste Diverted:</strong>{' '}
                    {project.wasteDivertedKg > 0
                      ? `${project.wasteDivertedKg} kg (Verified)`
                      : 'Pending verified measurement'}
                  </p>
                  <p>
                    <strong>Details:</strong> {project.decorationDetails}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
