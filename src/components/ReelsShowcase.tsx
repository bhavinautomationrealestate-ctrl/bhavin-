import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Instagram, MessageCircle, Play, X } from 'lucide-react';
import type { Property, SiteSettings } from '../types';
import { buildWhatsAppUrl, formatRent, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../utils/format';
import { NEIGHBORHOOD_IMAGES, resolvePropertyImage } from '../utils/propertyImages';
import { PropertyVideoPlayer } from './PropertyVideoPlayer';

interface ReelsShowcaseProps {
  properties: Property[];
  settings: SiteSettings;
  onOpenProperty: (id: string) => void;
}

interface ReelItem {
  id: string;
  propertyId: string;
  title: string;
  location: string;
  duration: string;
  rent: string;
  bhk: string;
  image: string;
  videoUrl?: string;
}

export function ReelsShowcase({ properties, settings, onOpenProperty }: ReelsShowcaseProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeReelIdx, setActiveReelIdx] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 });

  const findProp = (id: string) => properties.find((p) => p.id === id);

  const reels: ReelItem[] = [
    {
      id: 'reel-worli',
      propertyId: '147',
      title: findProp('147')?.title || 'Oberoi 360 West',
      location: 'Worli · Arabian Sea Deck',
      duration: '0:32',
      rent: formatRent(findProp('147')?.rent ?? 27),
      bhk: '4.5 BHK',
      image: NEIGHBORHOOD_IMAGES.worli,
      videoUrl: findProp('147')?.videoUrl,
    },
    {
      id: 'reel-mahalaxmi',
      propertyId: '234',
      title: findProp('234')?.title || 'Prestige Jasdan',
      location: 'Mahalaxmi · Racecourse Light',
      duration: '0:28',
      rent: formatRent(findProp('234')?.rent ?? 5.5),
      bhk: '4.5 BHK',
      image: NEIGHBORHOOD_IMAGES.mahalaxmi,
      videoUrl: findProp('234')?.videoUrl,
    },
    {
      id: 'reel-prabhadevi',
      propertyId: '146',
      title: findProp('146')?.title || 'El Dorado',
      location: 'Prabhadevi · Private Duplex',
      duration: '0:35',
      rent: formatRent(findProp('146')?.rent ?? 6),
      bhk: '4.5 BHK',
      image: NEIGHBORHOOD_IMAGES.prabhadevi,
      videoUrl: findProp('146')?.videoUrl,
    },
    {
      id: 'reel-lower-parel',
      propertyId: '213',
      title: findProp('213')?.title || 'Runwal Nirvana',
      location: 'Lower Parel · Sky Horizon',
      duration: '0:26',
      rent: formatRent(findProp('213')?.rent ?? 1.8),
      bhk: '3 BHK',
      image: NEIGHBORHOOD_IMAGES.lowerParel,
      videoUrl: findProp('213')?.videoUrl,
    },
    {
      id: 'reel-byculla',
      propertyId: '270',
      title: findProp('270')?.title || 'Piramal Aranya',
      location: 'Byculla · Rani Baug Greens',
      duration: '0:30',
      rent: formatRent(findProp('270')?.rent ?? 1.4),
      bhk: '2 BHK',
      image: NEIGHBORHOOD_IMAGES.byculla,
      videoUrl: findProp('270')?.videoUrl,
    },
    {
      id: 'reel-colaba',
      propertyId: '263',
      title: 'Heritage Art Deco Tour',
      location: 'Colaba · Coastal Promenade',
      duration: '0:34',
      rent: 'On Request',
      bhk: '3 BHK',
      image: NEIGHBORHOOD_IMAGES.colaba,
      videoUrl: findProp('263')?.videoUrl,
    },
  ];

  // Ensure fallback uses property cover if needed
  const enrichedReels = reels.map((r) => {
    const p = findProp(r.propertyId);
    return {
      ...r,
      image: r.image || (p ? resolvePropertyImage(p) : NEIGHBORHOOD_IMAGES.worli),
    };
  });

  const activeReel = activeReelIdx !== null ? enrichedReels[activeReelIdx] : null;

  useEffect(() => {
    if (activeReelIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveReelIdx(null);
      if (e.key === 'ArrowRight') {
        setActiveReelIdx((prev) => (prev === null ? 0 : (prev + 1) % enrichedReels.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveReelIdx((prev) =>
          prev === null ? 0 : (prev - 1 + enrichedReels.length) % enrichedReels.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeReelIdx, enrichedReels.length]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 310, behavior: 'smooth' });
  };

  return (
    <section
      id="reels"
      aria-label="Inside South Mumbai video reels"
      className="linen-grain border-t border-white/10 bg-espresso-dark py-24 text-white sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/12 pb-7">
          <div>
            <p className="text-xs font-medium tracking-wide text-bronze-soft">
              Inside South Mumbai · Reels
            </p>
            <h2 className="mt-2 font-heading text-4xl font-normal tracking-tight text-white sm:text-5xl">
              Walkthrough <span className="italic text-[#f0dfd0]">Previews</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white/90 transition-colors hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark"
            >
              <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
              Follow {INSTAGRAM_HANDLE}
            </a>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                aria-label="Scroll reels left"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                aria-label="Scroll reels right"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Inertia Carousel with Drag/Arrow Snap */}
        <div
          ref={scrollerRef}
          onPointerDown={(e) => {
            const el = scrollerRef.current;
            if (!el) return;
            dragState.current = { active: true, startX: e.clientX, scrollLeft: el.scrollLeft };
          }}
          onPointerMove={(e) => {
            if (!dragState.current.active || !scrollerRef.current) return;
            const walk = e.clientX - dragState.current.startX;
            scrollerRef.current.scrollLeft = dragState.current.scrollLeft - walk;
          }}
          onPointerUp={() => {
            dragState.current.active = false;
          }}
          onPointerLeave={() => {
            dragState.current.active = false;
          }}
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scroll-smooth cursor-grab active:cursor-grabbing"
        >
          {enrichedReels.map((reel, idx) => {
            const isHovered = hoveredId === reel.id;
            return (
              <motion.button
                key={reel.id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min(idx, 4) * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onMouseEnter={() => setHoveredId(reel.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => setActiveReelIdx(idx)}
                className="group editorial-frame relative aspect-[9/16] w-[238px] shrink-0 snap-start overflow-hidden rounded-xl border border-white/10 bg-black text-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 sm:w-[262px] cursor-pointer"
              >
                <img
                  src={reel.image}
                  alt={`${reel.title} — ${reel.location}`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`editorial-photo h-full w-full object-cover transition-[transform,filter] duration-[2400ms] ease-out will-change-transform ${
                    !prefersReducedMotion && isHovered
                      ? 'scale-[1.09] brightness-[1.04]'
                      : 'scale-100 brightness-[0.92]'
                  }`}
                />

                {/* Contrast scrim */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-dark/92 via-espresso-dark/20 to-espresso-dark/30" />

                {/* Top duration caption */}
                <div className="absolute inset-x-4 top-4 flex items-center justify-between text-[11px] font-medium text-white/85 tabular-nums">
                  <span>{reel.bhk}</span>
                  <span>{reel.duration}</span>
                </div>

                {/* Centered Play Button with Pulsing Soft Bronze Ring */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="reel-play-ring inline-flex h-13 w-13 items-center justify-center rounded-full border border-white/40 bg-espresso-dark/55 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:bg-bronze group-hover:border-bronze-soft">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </div>

                {/* Bottom preview progress hairline on hover */}
                <div className="relative z-10 mt-auto" />
                <div className="absolute inset-x-4 bottom-4">
                  <p className="text-[11px] font-light text-bronze-soft">{reel.location}</p>
                  <h3 className="mt-1 font-heading text-2xl font-normal leading-tight text-white">
                    {reel.title}
                  </h3>
                  <p className="mt-1.5 font-sans text-xs font-medium text-white/85 tabular-nums">
                    {reel.rent} / mo
                  </p>
                  <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/18">
                    <div
                      className={`h-full bg-bronze-soft transition-all duration-[2400ms] ease-linear ${
                        isHovered && !prefersReducedMotion ? 'w-full' : 'w-0'
                      }`}
                    />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Vertical 9:16 Video Tour Modal */}
      <AnimatePresence>
        {activeReel && activeReelIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setActiveReelIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeReel.title} vertical tour`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-dark/88 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setActiveReelIdx(null)}
              aria-label="Close video tour"
              className="absolute right-5 top-5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white hover:border-bronze-soft hover:text-bronze-soft cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveReelIdx((prev) =>
                  prev === null ? 0 : (prev - 1 + enrichedReels.length) % enrichedReels.length
                );
              }}
              aria-label="Previous reel"
              className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-espresso-dark/60 text-white hover:border-bronze-soft sm:inline-flex cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveReelIdx((prev) =>
                  prev === null ? 0 : (prev + 1) % enrichedReels.length
                );
              }}
              aria-label="Next reel"
              className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-espresso-dark/60 text-white hover:border-bronze-soft sm:inline-flex cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.div
              key={activeReel.id}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex aspect-[9/16] max-h-[88vh] w-full max-w-[390px] flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-black shadow-2xl"
            >
              {activeReel.videoUrl ? (
                <div className="absolute inset-0 flex items-center bg-black">
                  <PropertyVideoPlayer
                    src={activeReel.videoUrl}
                    title={activeReel.title}
                    className="h-full w-full rounded-none border-0 aspect-[9/16]"
                  />
                </div>
              ) : (
                <>
                  <motion.img
                    key={`img-${activeReel.id}`}
                    src={activeReel.image}
                    alt={activeReel.title}
                    referrerPolicy="no-referrer"
                    initial={prefersReducedMotion ? { scale: 1 } : { scale: 1 }}
                    animate={prefersReducedMotion ? { scale: 1 } : { scale: 1.07 }}
                    transition={{ duration: 7, ease: 'linear' }}
                    className="absolute inset-0 h-full w-full object-cover will-change-transform"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-dark/94 via-transparent to-espresso-dark/45" />
                </>
              )}

              {/* Animated Playback Progress Hairline */}
              <div className="relative z-10 p-4">
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/25">
                  <motion.div
                    key={`bar-${activeReel.id}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 7, ease: 'linear' }}
                    style={{ transformOrigin: 'left' }}
                    className="h-full bg-bronze-soft"
                  />
                </div>
                <p className="mt-3 text-[11px] font-medium text-white/85 tabular-nums">
                  {activeReel.bhk} · {activeReel.duration} Preview
                </p>
              </div>

              {/* Bottom Controls */}
              <div className="relative z-10 p-6 text-white">
                <p className="text-xs text-bronze-soft">{activeReel.location}</p>
                <h3 className="mt-1 font-heading text-3xl font-normal text-white">
                  {activeReel.title}
                </h3>
                <p className="mt-1 font-sans text-sm font-semibold text-white/90 tabular-nums">
                  {activeReel.rent} / mo
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReelIdx(null);
                      onOpenProperty(activeReel.propertyId);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-sm hover:bg-white hover:text-espresso-dark cursor-pointer"
                  >
                    View Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsapp,
                      `Hi Bhavin, I watched the ${activeReel.title} reel (${activeReel.location}) and would love the full 30s walkthrough on WhatsApp.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-bronze px-4 py-2.5 text-xs font-medium text-white hover:bg-bronze-soft hover:text-espresso-dark"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Full Tour
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
