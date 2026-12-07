import React from 'react';

export const MangoThorana: React.FC = () => {
  const leafCount = 24;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-30 w-full overflow-visible select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 155"
        preserveAspectRatio="none"
        className="block h-20 w-full drop-shadow-[0_6px_12px_rgba(20,50,30,0.28)] sm:h-24 lg:h-28"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Natural glossy mango leaf gradients */}
          <linearGradient id="mangoLeafFront" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#1A4D2E" />
            <stop offset="35%" stopColor="#2D6A3E" />
            <stop offset="70%" stopColor="#4A7C44" />
            <stop offset="100%" stopColor="#1B4332" />
          </linearGradient>
          <linearGradient id="mangoLeafBack" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#133A22" />
            <stop offset="100%" stopColor="#1E4D2B" />
          </linearGradient>
          <radialGradient id="marigoldSaffron" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#C2410C" />
          </radialGradient>
          <radialGradient id="marigoldCoral" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#9A3412" />
          </radialGradient>
        </defs>

        {/* Natural twisted jute & floral garland rope */}
        <path
          d="M0 10 Q 180 30 360 12 T 720 12 T 1080 12 T 1440 10"
          fill="none"
          stroke="#A16207"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M0 10 Q 180 30 360 12 T 720 12 T 1080 12 T 1440 10"
          fill="none"
          stroke="#FDE68A"
          strokeWidth="2.5"
          strokeDasharray="8 10"
          strokeLinecap="round"
        />

        {/* Natural Mango Leaves + Marigold Blossoms + Jasmine Tassels */}
        {Array.from({ length: leafCount }, (_, i) => {
          const x = i * (1440 / leafCount) + 30;
          const isCenterArch = i % 4 === 2;
          const leafScale = isCenterArch ? 1.15 : 0.98;
          const yBase = 14 + Math.sin((i / leafCount) * Math.PI * 4) * 6;
          const marigoldFill = i % 2 === 0 ? 'url(#marigoldSaffron)' : 'url(#marigoldCoral)';

          return (
            <g key={i} transform={`translate(${x}, ${yBase}) scale(${leafScale})`}>
              {/* Back overlapping natural mango leaf */}
              <path
                d="M-4 4 C-18 26 -19 66 -7 98 C-4 105 -2 108 -1 106 C5 82 10 38 -4 4 Z"
                fill="url(#mangoLeafBack)"
                transform="rotate(-13)"
              />
              {/* Second angled side mango leaf */}
              <path
                d="M4 4 C-8 32 -6 72 3 98 C5 104 7 104 8 98 C17 68 18 28 4 4 Z"
                fill="url(#mangoLeafBack)"
                transform="rotate(12)"
                opacity="0.92"
              />
              {/* Main slender natural mango leaf (lanceolate shape) */}
              <path
                d="M0 2 C-15 24 -16 64 -5 98 C-2 107 -1 112 0 113 C2 110 4 104 6 96 C16 62 15 24 0 2 Z"
                fill="url(#mangoLeafFront)"
              />
              {/* Natural curved midrib + delicate organic lateral veins */}
              <path
                d="M0 5 Q 2 58 0 109"
                stroke="#B7E4C7"
                strokeWidth="1.2"
                fill="none"
                opacity="0.8"
              />
              <path
                d="M0 22 Q-6 27 -10 34 M0 22 Q6 27 10 34 M1 42 Q-7 48 -11 56 M1 42 Q7 48 11 56 M1 64 Q-6 70 -9 78 M1 64 Q6 70 9 78 M0 84 Q-4 89 -6 94 M0 84 Q4 89 6 94"
                stroke="#95D5B2"
                strokeWidth="0.75"
                fill="none"
                strokeLinecap="round"
                opacity="0.6"
              />

              {/* Layered natural Marigold blossom at the top knot */}
              <circle cx="0" cy="6" r="14.5" fill={marigoldFill} />
              <circle
                cx="0"
                cy="6"
                r="11"
                fill="none"
                stroke="#FEF08A"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
              <circle cx="0" cy="6" r="5" fill="#B45309" />

              {/* Hanging fresh Jasmine & Rosebud tassel every 2nd leaf */}
              {i % 2 === 0 && (
                <g transform="translate(0, 108)">
                  <line x1="0" y1="0" x2="0" y2="24" stroke="#D97706" strokeWidth="1" />
                  <circle cx="0" cy="6" r="3.6" fill="#FFFDF9" />
                  <circle cx="0" cy="14" r="3.6" fill="#FFFDF9" />
                  <path d="M0 19 C-5 24 -4 31 0 34 C4 31 5 24 0 19 Z" fill="#E11D48" />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
