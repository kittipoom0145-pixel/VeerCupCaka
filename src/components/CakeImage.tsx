import { useState } from 'react';
import { Cake } from 'lucide-react';

interface CakeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function CakeImage({ src, alt, className = '', fallbackTitle }: CakeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-rose-50 via-cream-100 to-cream-200 text-cocoa-700 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-14 h-14 rounded-2xl bg-white/80 border border-cream-300 flex items-center justify-center mb-3 shadow-sm">
          <Cake className="w-7 h-7 text-rose-500" />
        </div>
        <p className="font-display font-semibold text-base text-cocoa-900">
          {fallbackTitle || 'Veer CupCaka'}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
