import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

interface BurstPetal {
  id: number;
  x: number;
  y: number;
  angle: number;
  distance: number;
  color: string;
  size: number;
}

const BURST_COLORS = ['#C5A46D', '#E8B86D', '#D98A7C', '#A8B99A', '#F3D5B5', '#E07A5F'];

export const FloralBurstOverlay: React.FC = () => {
  const [bursts, setBursts] = useState<BurstPetal[]>([]);
  const location = useLocation();
  const [showThemeTransition, setShowThemeTransition] = useState(false);
  const [prevWasWedding, setPrevWasWedding] = useState(false);

  const isWeddingRoute =
    location.pathname.includes('/events/marriage') ||
    location.pathname.includes('/events/reception') ||
    location.pathname.includes('/events/haldi') ||
    location.pathname.includes('/events/engagement');

  // Trigger graceful flower sweep-in / move-out when entering or leaving wedding decoration theme
  useEffect(() => {
    if (isWeddingRoute || prevWasWedding) {
      setShowThemeTransition(true);
      const timer = setTimeout(() => setShowThemeTransition(false), 1100);
      setPrevWasWedding(isWeddingRoute);
      return () => clearTimeout(timer);
    }
    setPrevWasWedding(isWeddingRoute);
  }, [isWeddingRoute, location.pathname]);

  // Trigger flowers blooming out on button/card click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('button, a, .card-luxury');
      if (!interactive) return;

      const baseId = Date.now() + Math.random();
      const newPetals: BurstPetal[] = Array.from({ length: 8 }, (_, i) => ({
        id: baseId + i,
        x: e.clientX,
        y: e.clientY,
        angle: (i * 45 + (Math.random() * 20 - 10)) * (Math.PI / 180),
        distance: 45 + Math.random() * 55,
        color: BURST_COLORS[i % BURST_COLORS.length],
        size: 10 + (i % 3) * 4,
      }));

      setBursts((prev) => [...prev.slice(-24), ...newPetals]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((p) => !newPetals.some((np) => np.id === p.id)));
      }, 850);
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <>
      {/* Click-triggered floral petal burst */}
      <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
        <AnimatePresence>
          {bursts.map((p) => (
            <motion.div
              key={p.id}
              initial={{
                x: p.x - p.size / 2,
                y: p.y - p.size / 2,
                scale: 0.3,
                opacity: 0.95,
                rotate: 0,
              }}
              animate={{
                x: p.x + Math.cos(p.angle) * p.distance,
                y: p.y + Math.sin(p.angle) * p.distance - 20,
                scale: 1.15,
                opacity: 0,
                rotate: 160,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="absolute"
            >
              <svg width={p.size} height={p.size * 1.3} viewBox="0 0 24 32" fill="none">
                <path
                  d="M12 1C18 8 22 15 19 23C16.5 29 12 31 12 31C12 31 7.5 29 5 23C2 15 6 8 12 1Z"
                  fill={p.color}
                />
              </svg>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Wedding Decoration Theme Floral Entrance / Exit Sweep */}
      <AnimatePresence>
        {showThemeTransition && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none fixed inset-0 z-[55] overflow-hidden"
            aria-hidden="true"
          >
            {Array.from({ length: 18 }, (_, i) => {
              const fromLeft = i % 2 === 0;
              return (
                <motion.div
                  key={i}
                  initial={{
                    x: fromLeft ? '-10vw' : '110vw',
                    y: `${(i * 6 + 5) % 90}vh`,
                    scale: 0.6,
                    opacity: 0,
                    rotate: fromLeft ? -45 : 45,
                  }}
                  animate={{
                    x: isWeddingRoute ? `${15 + (i * 4.5) % 70}vw` : fromLeft ? '115vw' : '-15vw',
                    y: `${(i * 7 + 10) % 85}vh`,
                    scale: 1.1,
                    opacity: [0, 0.9, 0],
                    rotate: fromLeft ? 180 : -180,
                  }}
                  transition={{ duration: 1.0, delay: (i % 5) * 0.05, ease: 'easeInOut' }}
                  className="absolute"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="5" r="4" fill={BURST_COLORS[i % BURST_COLORS.length]} />
                    <circle cx="19" cy="12" r="4" fill={BURST_COLORS[(i + 1) % BURST_COLORS.length]} />
                    <circle cx="12" cy="19" r="4" fill={BURST_COLORS[(i + 2) % BURST_COLORS.length]} />
                    <circle cx="5" cy="12" r="4" fill={BURST_COLORS[(i + 3) % BURST_COLORS.length]} />
                    <circle cx="12" cy="12" r="3" fill="#183D2B" />
                  </svg>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
