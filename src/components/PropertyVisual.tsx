import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { PropertyCategory } from '../types';
import { getDefaultPropertyImage } from '../utils/propertyImages';

interface PropertyVisualProps {
  id: string;
  title: string;
  location: string;
  category: PropertyCategory;
  bhk?: string;
  image?: string;
  className?: string;
  aspectClass?: string;
  showBhkBadge?: boolean;
  showCinemaOverlay?: boolean;
  eager?: boolean;
}

export function PropertyVisual({
  id,
  title,
  location,
  category,
  bhk,
  image,
  className = '',
  aspectClass = 'aspect-[4/3]',
  showBhkBadge = false,
  showCinemaOverlay = false,
  eager = false,
}: PropertyVisualProps) {
  const fallbackSrc = getDefaultPropertyImage({ id, category, location });
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const activeSrc = !imgFailed && image && image.trim().length > 0 ? image : fallbackSrc;

  useEffect(() => {
    setLoaded(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [activeSrc]);

  return (
    <div
      className={`relative overflow-hidden ${!loaded ? 'sand-shimmer' : 'bg-stone-subtle'} ${aspectClass} ${className}`}
    >
      <img
        ref={imgRef}
        src={activeSrc}
        alt={`${title} — ${location}`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setImgFailed(true);
          setLoaded(true);
        }}
        className={`editorial-photo h-full w-full object-cover transition-[transform,opacity,filter] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {showBhkBadge && bhk && (
        <span className="absolute left-3.5 top-3.5 z-10 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-medium tracking-wide text-charcoal backdrop-blur-sm tabular-nums">
          {bhk}
        </span>
      )}

      {/* Hover Cinema Translucent Slide-Up Overlay */}
      {showCinemaOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex translate-y-full items-center justify-between bg-gradient-to-t from-espresso-dark/80 via-espresso-dark/55 to-transparent px-4 pb-3.5 pt-8 text-xs font-medium tracking-wide text-white opacity-0 backdrop-blur-[2px] transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100"
        >
          <span>View Residence</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </div>
      )}
    </div>
  );
}
