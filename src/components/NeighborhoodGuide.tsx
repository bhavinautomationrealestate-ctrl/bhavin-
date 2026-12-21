import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Property } from '../types';
import { formatRent } from '../utils/format';
import { NEIGHBORHOOD_IMAGES } from '../utils/propertyImages';

interface NeighborhoodGuideProps {
  properties: Property[];
  activeArea: string | null;
  onSelectArea: (matchKey: string) => void;
}

const GUIDE_AREAS = [
  {
    label: 'Worli',
    match: 'worli',
    tagline: 'Sea-facing towers & Sea Link prestige',
    towers: 'Oberoi 360 West · Sea Face',
    fallbackRange: '₹1.8L–₹27L',
    image: NEIGHBORHOOD_IMAGES.worli,
  },
  {
    label: 'Mahalaxmi',
    match: 'mahalaxmi',
    tagline: 'Racecourse greens & skyline views',
    towers: 'Prestige Jasdan · Piramal Mahalaxmi',
    fallbackRange: '₹2.9L–₹5.5L',
    image: NEIGHBORHOOD_IMAGES.mahalaxmi,
  },
  {
    label: 'Prabhadevi',
    match: 'prabhadevi',
    tagline: 'Serene coastal enclaves & duplexes',
    towers: 'El Dorado · Waterfront Decks',
    fallbackRange: '₹6L',
    image: NEIGHBORHOOD_IMAGES.prabhadevi,
  },
  {
    label: 'Byculla',
    match: 'byculla',
    tagline: 'Botanical sanctuary & soaring clubs',
    towers: 'Piramal Aranya · Monte South',
    fallbackRange: '₹0.65L–₹2.7L',
    image: NEIGHBORHOOD_IMAGES.byculla,
  },
  {
    label: 'Lower Parel',
    match: 'parel',
    tagline: 'Corporate hub, fine dining & sky decks',
    towers: 'Runwal Nirvana · Peninsula Park',
    fallbackRange: '₹1.8L–₹4.5L',
    image: NEIGHBORHOOD_IMAGES.lowerParel,
  },
  {
    label: 'Colaba',
    match: 'colaba',
    tagline: 'Heritage Art Deco & breezy sea promenades',
    towers: 'Cuffe Parade · Heritage Lanes',
    fallbackRange: 'Private Mandate',
    image: NEIGHBORHOOD_IMAGES.colaba,
  },
];

export function NeighborhoodGuide({
  properties,
  activeArea,
  onSelectArea,
}: NeighborhoodGuideProps) {
  const enriched = GUIDE_AREAS.map((area) => {
    const matching = properties.filter((p) => p.location.toLowerCase().includes(area.match));
    const rents = matching.map((p) => p.rent).filter((r) => r > 0);
    const range =
      rents.length > 0
        ? Math.min(...rents) === Math.max(...rents)
          ? formatRent(rents[0])
          : `${formatRent(Math.min(...rents))}–${formatRent(Math.max(...rents))}`
        : area.fallbackRange;
    return {
      ...area,
      count: matching.length,
      range,
    };
  });

  return (
    <section
      id="neighborhoods"
      className="border-t border-hairline bg-surface py-24 sm:py-28"
      aria-label="South Mumbai micro-market guide"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-hairline pb-7">
          <div>
            <p className="text-xs font-medium tracking-wide text-bronze">
              Neighborhood Guide
            </p>
            <h2 className="mt-2 font-heading text-4xl font-normal tracking-tight text-charcoal sm:text-5xl">
              Explore by <span className="italic">Micro-Market</span>
            </h2>
          </div>
          <p className="max-w-md text-sm font-light leading-relaxed text-muted">
            Select a South Mumbai enclave to filter verified residences, typical monthly rent bands, and landmark towers.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enriched.map((area, idx) => {
            const active = activeArea === area.match;
            return (
              <motion.button
                key={area.match}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: Math.min(idx % 3, 2) * 0.06, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => onSelectArea(area.match)}
                className={`group editorial-frame relative flex aspect-[4/3] w-full flex-col justify-end overflow-hidden rounded-xl bg-espresso-dark text-left shadow-[0_10px_28px_rgba(35,31,29,0.09)] cursor-pointer ${
                  active ? 'ring-2 ring-bronze ring-offset-2 ring-offset-surface' : ''
                }`}
              >
                <img
                  src={area.image}
                  alt={`${area.label}, South Mumbai`}
                  referrerPolicy="no-referrer"
                  className="editorial-photo absolute inset-0 h-full w-full object-cover transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.05]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-dark/90 via-espresso-dark/35 to-espresso-dark/10" />

                <div className="relative z-10 flex w-full flex-col p-6 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-normal text-bronze-soft tabular-nums">
                      {area.count > 0
                        ? `${area.count} ${area.count === 1 ? 'Residence' : 'Residences'}`
                        : 'Off-Market Available'}
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white transition-colors group-hover:border-bronze-soft group-hover:bg-bronze-soft group-hover:text-espresso-dark">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <h3 className="mt-2 font-heading text-3xl font-normal leading-tight text-white">
                    {area.label}
                  </h3>
                  <p className="mt-1 text-xs font-light leading-relaxed text-white/80">
                    {area.tagline}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/80 tabular-nums">
                    <span className="truncate pr-2">{area.towers}</span>
                    <span className="shrink-0 font-medium text-bronze-soft">{area.range}</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
