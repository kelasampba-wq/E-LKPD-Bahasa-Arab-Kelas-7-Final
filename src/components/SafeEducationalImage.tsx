import React, { useState } from 'react';

interface SafeEducationalImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

/**
 * Educational image wrapper with `referrerPolicy="no-referrer"` and a graceful
 * pastel SVG fallback so broken or missing images never leave an ugly broken icon.
 */
export const SafeEducationalImage: React.FC<SafeEducationalImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-amber-50/70 to-emerald-50 p-4 text-center ${className}`}
      >
        <svg viewBox="0 0 120 84" className="h-14 w-20 drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="18" width="44" height="50" rx="6" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="2.5" />
          <rect x="62" y="18" width="44" height="50" rx="6" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="2.5" />
          <line x1="60" y1="20" x2="60" y2="68" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M24 32h22M24 42h18M72 32h22M72 42h18" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M100 10l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#FBBF24" />
          <path d="M20 8l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z" fill="#F59E0B" />
        </svg>
        <span className="mt-1.5 text-[11px] font-semibold text-sky-800/80 line-clamp-1">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
