import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Property } from '../types';
import { formatPropertyRentDisplay } from '../utils/format';
import { resolvePropertyImage } from '../utils/propertyImages';

interface SignatureShowcaseProps {
  properties: Property[];
  onOpenProperty: (id: string) => void;
}

const TOWER_NAMES = [
  'Oberoi 360 West',
  'Prestige Jasdan',
  'El Dorado Duplex',
  'Piramal Mahalaxmi',
  'Monte South',
  'Piramal Aranya',
  'Runwal Nirvana',
  'Salsette 27',
];

export function SignatureShowcase({ properties, onOpenProperty }: SignatureShowcaseProps) {
  const flagged = properties.filter((p) => p.signatureAddress && p.published);
  const fallbackLead = properties.find((p) => p.id === '147') || properties[0];
  const fallbackSecOne = properties.find((p) => p.id === '234') || properties[1];
  const fallbackSecTwo = properties.find((p) => p.id === '146') || properties[2];

  const pool = [...flagged, ...[fallbackLead, fallbackSecOne, fallbackSecTwo].filter((x): x is Property => Boolean(x) && !flagged.some((f) => f.id === x.id))];
  const lead = pool[0];
  const secondaryOne = pool[1];
  const secondaryTwo = pool[2];

  if (!lead || !secondaryOne || !secondaryTwo) return null;

  const fmt = (p: Property) => {
    const r = formatPropertyRentDisplay(p.rent, p.rentBand);
    return r.showPerMonth ? `${r.primary} / mo` : r.primary;
  };

  return (
    <>
      {/* Iconic Towers Infinite Ticker */}
      <div className="linen-grain overflow-hidden border-y border-white/10 bg-espresso-dark py-4 text-bronze-soft">
        <div className="marquee-track flex items-center gap-12 whitespace-nowrap">
          {[...TOWER_NAMES, ...TOWER_NAMES].map((tower, idx) => (
            <span
              key={`${tower}-${idx}`}
              className="inline-flex items-center gap-12 font-heading text-lg tracking-[0.12em] text-white/75"
            >
              <span>{tower}</span>
              <span className="h-1 w-1 rounded-full bg-bronze-soft/70" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      {/* Asymmetric Magazine Spread — Zero Numbered Prefixes */}
      <section className="bg-alabaster py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-7">
            <div>
              <p className="text-xs font-medium tracking-wide text-bronze">
                The Editorial Edit
              </p>
              <h2 className="mt-2 font-heading text-4xl font-normal tracking-tight text-charcoal sm:text-5xl">
                Signature <span className="italic">Addresses</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm font-light text-muted">
              Defining South Mumbai residences chosen for scale, natural light, and enduring address value.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {/* Large Primary Feature */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.02, margin: '120px' }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={() => onOpenProperty(lead.id)}
              className="group editorial-frame relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-xl bg-espresso-dark text-left shadow-[0_14px_38px_rgba(35,31,29,0.12)] lg:col-span-7 lg:min-h-[540px] cursor-pointer"
            >
              <img
                src={resolvePropertyImage(lead)}
                alt={lead.title}
                referrerPolicy="no-referrer"
                className="editorial-photo absolute inset-0 h-full w-full object-cover transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-dark/88 via-espresso-dark/25 to-transparent" />
              <div className="relative z-10 p-7 text-white sm:p-10">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-light tracking-wide text-bronze-soft">
                    {lead.location.replace(/, South Mumbai$/i, '')}
                  </p>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white group-hover:border-bronze-soft group-hover:bg-bronze-soft group-hover:text-espresso-dark">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-2 font-heading text-4xl font-normal leading-tight text-white sm:text-5xl">
                  {lead.title}
                </h3>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 text-sm font-normal text-white/85 tabular-nums">
                  <span>{fmt(lead)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lead.bhk}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lead.carpet}</span>
                </p>
              </div>
            </motion.button>

            {/* Right Stacked Spread */}
            <div className="grid gap-6 lg:col-span-5">
              {[secondaryOne, secondaryTwo].map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.02, margin: '120px' }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  onClick={() => onOpenProperty(item.id)}
                  className="group editorial-frame relative flex min-h-[258px] flex-col justify-end overflow-hidden rounded-xl bg-espresso-dark text-left shadow-[0_14px_38px_rgba(35,31,29,0.12)] cursor-pointer"
                >
                  <img
                    src={resolvePropertyImage(item)}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="editorial-photo absolute inset-0 h-full w-full object-cover transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-dark/88 via-espresso-dark/25 to-transparent" />
                  <div className="relative z-10 p-6 sm:p-7 text-white">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-light tracking-wide text-bronze-soft">
                        {item.location.replace(/, South Mumbai$/i, '')}
                      </p>
                      <ArrowUpRight className="h-4 w-4 text-white/75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-bronze-soft" />
                    </div>
                    <h3 className="mt-2 font-heading text-3xl font-normal text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs font-normal text-white/85 tabular-nums">
                      {fmt(item)} · {item.bhk} · {item.carpet}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
