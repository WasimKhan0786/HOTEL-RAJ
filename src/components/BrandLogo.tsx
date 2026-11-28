import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', size = 'md' }) => {
  const isLight = variant === 'light';
  const iconSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
  };

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSizes[size]} relative flex items-center justify-center rounded-xl border ${
          isLight
            ? 'bg-navy-900/60 border-brass-400/50 text-stone-50'
            : 'bg-navy-900 border-brass-500/45 text-stone-50 shadow-soft'
        }`}
      >
        <svg viewBox="0 0 48 48" className="w-7 h-7" fill="none" aria-hidden="true">
          <path d="M16 17L20 11.5L24 15.5L28 11.5L32 17H16Z" fill="#D4B06A" />
          <rect
            x="10"
            y="19"
            width="28"
            height="20"
            rx="4"
            stroke="#FAFAF8"
            strokeWidth="1.5"
          />
          <text
            x="24"
            y="32.5"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="12"
            fontWeight="700"
            fill="#FAFAF8"
            letterSpacing="1.2"
          >
            HR
          </text>
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-editorial tracking-wide font-semibold ${
            size === 'lg' ? 'text-xl sm:text-2xl' : size === 'sm' ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
          } ${isLight ? 'text-stone-50' : 'text-navy-900'}`}
        >
          Hotel Raj
        </span>
        <span
          className={`text-[10px] uppercase tracking-[0.24em] font-medium mt-1 ${
            isLight ? 'text-brass-300' : 'text-brass-600'
          }`}
        >
          GT Road • Mughalsarai
        </span>
      </div>
    </div>
  );
};
