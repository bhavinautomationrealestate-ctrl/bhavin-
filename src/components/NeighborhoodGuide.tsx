import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Compass } from 'lucide-react';
import type { Property, ProximityKey, SiteSettings } from '../types';
import { formatRent } from '../utils/format';
import { resolveSiteCopy } from '../data/siteDefaults';

interface NeighborhoodGuideProps {
  properties: Property[];
  settings: SiteSettings;
  activeArea: string | null;
  onSelectArea: (matchKey: string) => void;
}

const PROXIMITY_TOGGLES: { key: ProximityKey; label: string }[] = [
  { key: 'coastal-road', label: 'Coastal Road' },
  { key: 'sea-link', label: 'Bandra-Worli Sea Link' },
  { key: 'bkc', label: 'BKC' },
  { key: 'lower-parel', label: 'Lower Parel' },
  { key: 'nariman-point', label: 'Nariman Point' },
  { key: 'schools', label: 'International Schools' },
];

function parseMinutes(val?: string): number {
  if (!val) return 999;
  const m = val.match(/\d+/);
  return m ? parseInt(m[0], 10) : 999;
}

export function NeighborhoodGuide({
  properties,
  settings,
  activeArea,
  onSelectArea,
}: NeighborhoodGuideProps) {
  const [selectedProximity, setSelectedProximity] = useState<ProximityKey | null>(null);
  const copy = resolveSiteCopy(settings);

  const enriched = copy.neighborhoods.map((area) => {
    const matching = properties.filter((p) =>
      p.location.toLowerCase().includes(area.match.toLowerCase())
    );
    const rents = matching.map((p) => p.rent).filter((r) => r > 0);
    const computedRange =
      rents.length > 0
        ? Math.min(...rents) === Math.max(...rents)
          ? formatRent(rents[0])
          : `${formatRent(Math.min(...rents))}–${formatRent(Math.max(...rents))}`
        : '';
    const range = area.fallbackRange?.trim() || computedRange || '₹1.8L–₹4.5L';
    // Prefer computed range only when there are >= 2 priced listings, otherwise keep consistent curated band
    const displayRange = rents.length >= 2 ? computedRange : range;
    const driveTime = selectedProximity ? area.proximity?.[selectedProximity] : undefined;
    const driveMins = parseMinutes(driveTime);

    return {
      ...area,
      count: matching.length,
      range: displayRange,
      driveTime,
      driveMins,
    };
  });

  const minMins =
    selectedProximity !== null
      ? Math.min(...enriched.map((e) => e.driveMins))
      : 999;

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
            Select an enclave to filter verified residences, typical monthly rent bands, and proximity to key South Mumbai corridors.
          </p>
        </div>

        {/* Interactive Proximity Highlight Toggles */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-muted">
            <Compass className="h-3.5 w-3.5 text-bronze" />
            Proximity Highlight:
          </span>
          {PROXIMITY_TOGGLES.map((item) => {
            const active = selectedProximity === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedProximity(active ? null : item.key)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-espresso-dark text-white'
                    : 'border border-hairline bg-alabaster text-charcoal hover:border-bronze hover:text-bronze'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {selectedProximity && (
            <button
              type="button"
              onClick={() => setSelectedProximity(null)}
              className="ml-1 text-xs text-muted underline underline-offset-4 hover:text-charcoal cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enriched.map((area, idx) => {
            const active = activeArea === area.match;
            const isFastest =
              selectedProximity !== null && area.driveMins <= minMins + 3;
            const mutedByProximity =
              selectedProximity !== null && area.driveMins > minMins + 8;

            return (
              <motion.button
                key={area.match}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min(idx % 3, 2) * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => onSelectArea(area.match)}
                className={`group editorial-frame relative flex aspect-[4/3] w-full flex-col justify-end overflow-hidden rounded-xl bg-espresso-dark text-left shadow-[0_10px_28px_rgba(35,31,29,0.09)] transition-opacity cursor-pointer ${
                  active || isFastest ? 'ring-2 ring-bronze ring-offset-2 ring-offset-surface' : ''
                } ${mutedByProximity ? 'opacity-55 hover:opacity-100' : 'opacity-100'}`}
              >
                <img
                  src={area.image}
                  alt={`${area.label}, South Mumbai`}
                  referrerPolicy="no-referrer"
                  className="editorial-photo absolute inset-0 h-full w-full object-cover transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.05]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-dark/92 via-espresso-dark/35 to-espresso-dark/12" />

                <div className="relative z-10 flex w-full flex-col p-6 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-normal text-bronze-soft tabular-nums">
                      {area.count >= 5 ? `${area.count} Residences` : 'Curated Mandates'}
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white transition-colors group-hover:border-bronze-soft group-hover:bg-bronze-soft group-hover:text-espresso-dark">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {selectedProximity && area.driveTime && (
                    <p className="mt-1.5 text-[11px] font-medium text-[#f0dfd0] tabular-nums">
                      {area.driveTime} to{' '}
                      {PROXIMITY_TOGGLES.find((t) => t.key === selectedProximity)?.label}
                      {isFastest ? ' · Fastest access' : ''}
                    </p>
                  )}

                  <h3 className="mt-1.5 font-heading text-3xl font-normal leading-tight text-white">
                    {area.label}
                  </h3>
                  <p className="mt-1 text-xs font-light leading-relaxed text-white/80">
                    {area.tagline}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85 tabular-nums">
                    <span className="truncate pr-2">{area.towers}</span>
                    <span className="shrink-0 font-medium text-bronze-soft">
                      {area.range.includes('₹') && !area.range.includes('/mo') ? `${area.range}/mo` : area.range}
                    </span>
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
