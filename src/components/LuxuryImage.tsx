import React, { useState, useEffect } from 'react';
import { Diamond } from 'lucide-react';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
}

export const LuxuryImage: React.FC<LuxuryImageProps> = ({
  src,
  alt,
  className = '',
  aspectClassName = '',
}) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [triedRelative, setTriedRelative] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setTriedRelative(false);
    setHasError(false);
  }, [src]);

  if (hasError || !currentSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-b from-[#181818] to-[#0B0B0B] border border-white/10 p-6 text-center ${aspectClassName} ${className}`}
      >
        <Diamond className="w-6 h-6 text-[#BDBDBD] mb-2 stroke-[1.25]" />
        <span className="font-serif-luxury text-sm tracking-[0.2em] uppercase text-[#F5F5F3]">
          CODFIT ATELIER
        </span>
        <span className="text-[11px] text-[#BDBDBD] mt-1 line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => {
        if (!triedRelative && currentSrc.startsWith('/')) {
          setTriedRelative(true);
          setCurrentSrc(currentSrc.replace(/^\//, ''));
          return;
        }
        setHasError(true);
      }}
      className={`${className}`}
    />
  );
};
