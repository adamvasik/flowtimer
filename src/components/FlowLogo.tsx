import React from 'react';

interface FlowLogoProps {
  className?: string;
}

/**
 * Bespoke FlowTimer emblem representing parallel concurrent timers
 * with dual neon progress arcs and precision clock hands.
 */
export const FlowLogo: React.FC<FlowLogoProps> = ({ className = '' }) => {
  return (
    <div
      className={`relative w-11 h-11 rounded-2xl p-[1.5px] bg-gradient-to-br from-accent-cyan/70 via-accent-violet/60 to-accent-emerald/50 shadow-lg shadow-accent-cyan/20 transition-all duration-300 group-hover:shadow-accent-cyan/35 group-hover:scale-[1.03] shrink-0 ${className}`}
    >
      <div className="relative w-full h-full rounded-[14.5px] bg-[#0c1322] flex items-center justify-center overflow-hidden">
        {/* Subtle top glass sheen */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-white/[0.08] via-transparent to-transparent pointer-events-none"
        />

        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-8 h-8 relative z-10"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="flow-arc-outer" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
            <linearGradient id="flow-arc-inner" x1="36" y1="12" x2="12" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
            <radialGradient id="flow-bg-sheen" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ambient center glow */}
          <circle cx="24" cy="24" r="16" fill="url(#flow-bg-sheen)" />

          {/* Subtle concentric track rings */}
          <circle cx="24" cy="24" r="17.5" stroke="#1e293b" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="12" stroke="#1e293b" strokeWidth="2.2" />

          {/* Outer parallel timer arc (~250 deg) */}
          <path
            d="M 24 6.5 A 17.5 17.5 0 1 1 7.55 29.99"
            stroke="url(#flow-arc-outer)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Inner concurrent timer arc (~195 deg, offset start) */}
          <path
            d="M 32.49 15.51 A 12 12 0 1 1 12.41 20.89"
            stroke="url(#flow-arc-inner)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Precision clock hands */}
          <path
            d="M24 14.5V24L30.5 27.5"
            stroke="#f1f5f9"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Leading tip indicator dot on outer arc */}
          <circle cx="7.55" cy="29.99" r="2" fill="#06b6d4" />

          {/* Glowing center pivot node */}
          <circle cx="24" cy="24" r="3.4" fill="#06b6d4" fillOpacity="0.32" />
          <circle cx="24" cy="24" r="1.8" fill="#ffffff" />
        </svg>
      </div>
    </div>
  );
};
