import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface FloatingPetalsProps {
  count?: number;
  className?: string;
}

const PETAL_COLORS = ['#9E1F63', '#F06449', '#F4B0C1', '#52B788', '#D29ECC', '#F59E0B'];

export const FloatingPetals: React.FC<FloatingPetalsProps> = ({ count = 16, className = '' }) => {
  const prefersReducedMotion = useReducedMotion();
  const effectiveCount =
    typeof window !== 'undefined' && window.innerWidth < 768 ? Math.min(count, 8) : count;

  const items = useMemo(
    () =>
      Array.from({ length: effectiveCount }, (_, i) => ({
        id: i,
        isBlossom: i % 3 === 0,
        left: `${(i * 6.9 + 3) % 95}%`,
        delay: (i * 0.65) % 7,
        duration: 11 + (i % 6) * 2.1,
        size: i % 3 === 0 ? 18 + (i % 3) * 4 : 12 + (i % 4) * 4,
        color: PETAL_COLORS[i % PETAL_COLORS.length],
        drift: (i % 2 === 0 ? 1 : -1) * (28 + (i % 4) * 16),
        rotateEnd: (i % 2 === 0 ? 1 : -1) * (180 + (i % 5) * 45),
      })),
    [effectiveCount]
  );

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      className={`pointer-events-none overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      {items.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -40, x: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: ['0vh', '105vh'],
            x: [0, p.drift, -p.drift * 0.55, p.drift * 0.8],
            opacity: [0, 0.72, 0.62, 0],
            rotate: [0, p.rotateEnd],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            left: p.left,
            position: 'absolute',
            top: -30,
            willChange: 'transform, opacity',
            transform: 'translate3d(0, 0, 0)',
          }}
        >
          {p.isBlossom ? (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="16" cy="7" r="5" fill={p.color} fillOpacity="0.58" />
              <circle cx="24.5" cy="13.5" r="5" fill={p.color} fillOpacity="0.58" />
              <circle cx="21" cy="23.5" r="5" fill={p.color} fillOpacity="0.58" />
              <circle cx="11" cy="23.5" r="5" fill={p.color} fillOpacity="0.58" />
              <circle cx="7.5" cy="13.5" r="5" fill={p.color} fillOpacity="0.58" />
              <circle cx="16" cy="16" r="3.5" fill="#FDE68A" fillOpacity="0.85" />
            </svg>
          ) : (
            <svg
              width={p.size}
              height={p.size * 1.35}
              viewBox="0 0 24 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 1C18 8 22 15 19 23C16.5 29 12 31 12 31C12 31 7.5 29 5 23C2 15 6 8 12 1Z"
                fill={p.color}
                fillOpacity="0.58"
              />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
};
