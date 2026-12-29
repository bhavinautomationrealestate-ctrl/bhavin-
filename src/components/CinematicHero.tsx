import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import type { Property, PropertyCategory, SiteSettings } from '../types';
import { formatPropertyRentDisplay } from '../utils/format';
import { resolvePropertyImage } from '../utils/propertyImages';
import { resolveSiteCopy } from '../data/siteDefaults';

interface CinematicHeroProps {
  properties: Property[];
  settings: SiteSettings;
  onOpenProperty: (id: string) => void;
  onExploreListings?: () => void;
  onStartMatchmaker?: () => void;
  onQuickSearch: (params: { area: string; category: 'all' | PropertyCategory; maxRent: string }) => void;
}

interface SlideItem {
  id: string;
  image: string;
  label: string;
  title: string;
  location: string;
  rent: string;
  meta: string;
}

const SLIDE_DURATION = 6000;

export function CinematicHero({
  properties,
  settings,
  onOpenProperty,
  onExploreListings,
  onStartMatchmaker,
  onQuickSearch,
}: CinematicHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [area, setArea] = useState('all');
  const [category, setCategory] = useState<'all' | PropertyCategory>('all');
  const [maxRent, setMaxRent] = useState('all');

  // Scroll-linked parallax depth: background drifts slower than foreground content
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const bgParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '14%']
  );
  const fgParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '-6%']
  );

  const findProp = (id: string) => properties.find((p) => p.id === id);
  const copy = resolveSiteCopy(settings);

  const adminHeroProps = properties.filter((p) => p.showInHero && p.published);
  const configuredSlides: SlideItem[] = copy.heroSlides.map((s) => {
    const linked = findProp(s.propertyId);
    const rentInfo = s.rentOverride?.trim()
      ? { primary: s.rentOverride.trim(), showPerMonth: s.rentOverride.includes('₹') }
      : formatPropertyRentDisplay(linked?.rent ?? 0, linked?.rentBand);
    return {
      id: linked?.id || s.propertyId || '147',
      image: s.image,
      label: s.label,
      title: s.title || linked?.title || 'Signature Residence',
      location: s.location || linked?.location || 'South Mumbai',
      rent: rentInfo.showPerMonth ? `${rentInfo.primary} / mo` : rentInfo.primary,
      meta: s.meta || `${linked?.bhk || ''} · ${linked?.carpet || ''}`.replace(/^ · | · $/g, ''),
    };
  });

  const adminExtraSlides: SlideItem[] = adminHeroProps
    .filter((p) => !configuredSlides.some((cs) => cs.id === p.id))
    .map((p) => {
      const rentInfo = formatPropertyRentDisplay(p.rent, p.rentBand);
      return {
        id: p.id,
        image: resolvePropertyImage(p),
        label: `Featured Mandate · ${p.location.replace(/, South Mumbai$/i, '')}`,
        title: p.title,
        location: p.location,
        rent: rentInfo.showPerMonth ? `${rentInfo.primary} / mo` : rentInfo.primary,
        meta: `${p.bhk} · ${p.carpet}`,
      };
    });

  const slides: SlideItem[] =
    adminExtraSlides.length > 0 ? [...adminExtraSlides, ...configuredSlides] : configuredSlides;

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const goPrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };
  const goNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };
  const goTo = (idx: number) => {
    setDirection(idx >= activeIndex ? 1 : -1);
    setActiveIndex(idx);
  };

  const current = slides[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="home"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative flex min-h-[90vh] w-full flex-col justify-between overflow-hidden bg-espresso-dark text-white"
    >
      {/* Parallax Background Wrapper with Ken Burns + Directional Blur-to-Sharp Crossfade */}
      <motion.div
        style={{ y: bgParallaxY }}
        className="pointer-events-none absolute -inset-y-12 inset-x-0 overflow-hidden will-change-transform"
        aria-hidden="true"
      >
        <AnimatePresence mode="sync" custom={direction}>
          <motion.img
            key={current.image}
            custom={direction}
            src={current.image}
            alt={`${current.title} — ${current.location}`}
            referrerPolicy="no-referrer"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 1.0,
                    x: direction > 0 ? 18 : -18,
                    filter: 'blur(4px)',
                  }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1.06,
                    x: 0,
                    filter: 'blur(0px)',
                  }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: direction > 0 ? -12 : 12,
                    filter: 'blur(4px)',
                  }
            }
            transition={{
              opacity: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
              filter: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
              x: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: SLIDE_DURATION / 1000, ease: 'linear' },
            }}
            className="editorial-photo absolute inset-0 h-full w-full object-cover will-change-transform"
          />
        </AnimatePresence>
      </motion.div>

      {/* Atmospheric cinema vignettes (radial + vertical) for natural legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(24,20,18,0.62)_100%)]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-espresso-dark/60 via-espresso-dark/18 to-espresso-dark/86" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-espresso-dark/70 via-espresso-dark/18 to-transparent" />

      {/* Spacer for fixed transparent navbar */}
      <div className="h-24" aria-hidden="true" />

      {/* Center Editorial Headline & Featured Caption with Subtle Parallax */}
      <motion.div
        style={{ y: fgParallaxY }}
        className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-12 sm:px-8"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="inline-flex items-center gap-3 text-xs font-normal tracking-wide text-bronze-soft tabular-nums">
            <span className="h-px w-8 bg-bronze-soft/75" aria-hidden="true" />
            <span>South Mumbai · MahaRERA {settings.reraId}</span>
          </p>
          <h1 className="mt-4 font-heading text-5xl font-normal leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-[4.85rem]">
            {settings.heroTitle && settings.heroTitle.trim() && settings.heroTitle.trim() !== 'Curated residences for discerning living.' ? (
              settings.heroTitle
            ) : (
              <>
                Curated residences for <span className="italic text-[#f0dfd0]">discerning</span> living.
              </>
            )}
          </h1>
          <p className="mt-5 max-w-xl text-sm font-light leading-relaxed text-white/80 sm:text-base">
            {settings.heroDesc}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (onExploreListings) onExploreListings();
                else document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-6 py-3 text-sm font-medium text-espresso-dark transition-colors hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
            >
              Explore Residences
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (onStartMatchmaker) onStartMatchmaker();
                else document.getElementById('matchmaker')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
            >
              Take 30-Sec Matchmaker
            </button>
          </div>
        </motion.div>

        {/* Zero-Number Controls: Thin progress lines + Left/Right arrows + Active Residence */}
        <div className="mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-white/15 pt-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous residence slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white/85 hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next residence slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white/85 hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2" role="tablist" aria-label="Hero showcase slides">
              {slides.map((slide, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={`${slide.id}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => goTo(idx)}
                    aria-label={`View ${slide.title}`}
                    className={`relative h-[3px] overflow-hidden rounded-full bg-white/25 transition-all cursor-pointer ${
                      active ? 'w-10 sm:w-12' : 'w-4 hover:bg-white/45'
                    }`}
                  >
                    {active && (
                      <motion.span
                        key={`${activeIndex}-${isPaused}`}
                        initial={{ scaleX: isPaused || prefersReducedMotion ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: isPaused || prefersReducedMotion ? 0 : SLIDE_DURATION / 1000,
                          ease: 'linear',
                        }}
                        style={{ transformOrigin: 'left' }}
                        className="absolute inset-0 bg-bronze-soft"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.button
              key={current.id + current.title}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => onOpenProperty(current.id)}
              className="group flex items-center gap-5 text-left cursor-pointer"
            >
              <div>
                <p className="text-xs font-light text-bronze-soft tabular-nums">
                  {current.label} · {current.meta}
                </p>
                <p className="mt-0.5 flex flex-wrap items-baseline gap-x-3 font-heading text-2xl font-medium text-white group-hover:text-[#f0dfd0] sm:text-3xl">
                  <span>{current.title}</span>
                  <span className="font-sans text-sm font-normal text-white/80 tabular-nums">
                    {current.rent}
                  </span>
                </p>
              </div>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 text-white group-hover:border-bronze-soft group-hover:bg-bronze-soft group-hover:text-espresso-dark">
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </motion.button>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Sleek Floating Quick Residence Finder Strip */}
      <div className="relative z-10 border-t border-white/15 bg-espresso-dark/65 backdrop-blur-md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onQuickSearch({ area, category, maxRent });
          }}
          className="mx-auto grid max-w-7xl gap-3 px-5 py-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-4"
        >
          <div className="lg:col-span-3">
            <label htmlFor="hero-area" className="sr-only">
              Preferred Area
            </label>
            <select
              id="hero-area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-medium text-white focus:border-bronze-soft focus:bg-espresso-dark focus:outline-none cursor-pointer"
            >
              <option value="all" className="text-charcoal">All South Mumbai Areas</option>
              <option value="worli" className="text-charcoal">Worli</option>
              <option value="mahalaxmi" className="text-charcoal">Mahalaxmi</option>
              <option value="prabhadevi" className="text-charcoal">Prabhadevi</option>
              <option value="byculla" className="text-charcoal">Byculla</option>
              <option value="parel" className="text-charcoal">Lower Parel / Parel</option>
              <option value="colaba" className="text-charcoal">Colaba</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="hero-bhk" className="sr-only">
              BHK Layout
            </label>
            <select
              id="hero-bhk"
              value={category}
              onChange={(e) => setCategory(e.target.value as 'all' | PropertyCategory)}
              className="w-full rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-medium text-white focus:border-bronze-soft focus:bg-espresso-dark focus:outline-none cursor-pointer"
            >
              <option value="all" className="text-charcoal">Any Configuration</option>
              <option value="1bhk" className="text-charcoal">1 BHK</option>
              <option value="2bhk" className="text-charcoal">2 – 2.5 BHK</option>
              <option value="3bhk" className="text-charcoal">3 – 3.5 BHK</option>
              <option value="4bhk" className="text-charcoal">4+ BHK &amp; Duplex</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="hero-budget" className="sr-only">
              Monthly Budget
            </label>
            <select
              id="hero-budget"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              className="w-full rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-medium text-white focus:border-bronze-soft focus:bg-espresso-dark focus:outline-none cursor-pointer"
            >
              <option value="all" className="text-charcoal">Any Monthly Rent</option>
              <option value="1.5" className="text-charcoal">Up to ₹1.5L / mo</option>
              <option value="2.5" className="text-charcoal">Up to ₹2.5L / mo</option>
              <option value="5" className="text-charcoal">Up to ₹5L / mo</option>
              <option value="10" className="text-charcoal">Up to ₹10L / mo</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-bronze px-5 py-2.5 text-xs font-semibold tracking-wide text-white hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              Find Residences
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
