import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Download, MessageCircle, X } from 'lucide-react';
import type { Property, SiteSettings } from '../types';
import { buildWhatsAppUrl, formatPropertyRentDisplay, formatRentUsd } from '../utils/format';
import { getPropertyIntelligence } from '../utils/propertyIntel';
import { resolvePropertyImage } from '../utils/propertyImages';

interface CompareModalProps {
  open: boolean;
  properties: Property[];
  settings: SiteSettings;
  onClose: () => void;
  onOpenProperty: (id: string) => void;
  onOpenLookbook: () => void;
}

export function CompareModal({
  open,
  properties,
  settings,
  onClose,
  onOpenProperty,
  onOpenLookbook,
}: CompareModalProps) {
  const list = properties.slice(0, 3);
  const waText = `Hi Bhavin,\n\nI'm comparing these shortlisted South Mumbai residences and would appreciate your advice:\n\n${list
    .map((p, i) => {
      const rd = formatPropertyRentDisplay(p.rent, p.rentBand);
      return `${i + 1}. ${p.title} (${p.bhk}, ${p.location.replace(/, South Mumbai$/i, '')}) — ${rd.primary}${rd.showPerMonth ? '/mo' : ''}, ${p.carpet}, ${p.furnishing}`;
    })
    .join('\n')}\n\nCould you share availability and viewing slots?`;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Compare residences"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-espresso-dark/65 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-hairline bg-alabaster shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-hairline bg-surface px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-medium text-bronze">Side-by-Side</p>
                <h2 className="mt-0.5 font-heading text-3xl font-medium text-charcoal">
                  Compare Residences
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comparison"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-charcoal hover:border-bronze hover:text-bronze cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6 sm:p-8">
              <div className="min-w-[620px]">
                <table className="w-full table-fixed text-left text-sm">
                  <thead>
                    <tr>
                      <th className="w-40 pb-6 pr-4 align-bottom text-xs font-medium text-muted">
                        Attribute
                      </th>
                      {list.map((prop) => (
                        <th key={prop.id} className="px-3 pb-6 align-top">
                          <img
                            src={resolvePropertyImage(prop)}
                            alt={prop.title}
                            referrerPolicy="no-referrer"
                            className="aspect-[4/3] w-full rounded-xl border border-hairline object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenProperty(prop.id);
                            }}
                            className="mt-3 block text-left font-heading text-2xl font-medium text-charcoal hover:text-bronze cursor-pointer"
                          >
                            {prop.title}
                          </button>
                          <p className="text-xs font-normal text-muted">
                            {prop.location.replace(/, South Mumbai$/i, '')}
                          </p>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline tabular-nums">
                    <tr>
                      <td className="py-3.5 pr-4 text-xs text-muted">Monthly Rent</td>
                      {list.map((p) => {
                        const rd = formatPropertyRentDisplay(p.rent, p.rentBand);
                        return (
                          <td key={p.id} className="px-3 py-3.5">
                            <p className="font-sans text-lg font-semibold text-charcoal">
                              {rd.primary}
                              {rd.showPerMonth && (
                                <span className="ml-1 text-xs font-normal text-muted">/ mo</span>
                              )}
                            </p>
                            <p className="text-[11px] text-muted">
                              {p.rent > 0 ? `${formatRentUsd(p.rent)} est.` : 'Exact rent on request'}
                            </p>
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs text-muted">Deposit</td>
                      {list.map((p) => (
                        <td key={p.id} className="px-3 py-3.5 text-charcoal">{p.deposit}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs text-muted">Carpet Area</td>
                      {list.map((p) => (
                        <td key={p.id} className="px-3 py-3.5 text-charcoal">{p.carpet}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs text-muted">Parking</td>
                      {list.map((p) => (
                        <td key={p.id} className="px-3 py-3.5 text-xs text-charcoal">
                          {getPropertyIntelligence(p).parkingLabel}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs text-muted">Furnishing</td>
                      {list.map((p) => (
                        <td key={p.id} className="px-3 py-3.5 text-charcoal">{p.furnishing}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs text-muted">Availability</td>
                      {list.map((p) => (
                        <td key={p.id} className="px-3 py-3.5 text-xs font-medium text-charcoal">
                          {getPropertyIntelligence(p).availabilityLabel}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs text-muted">EV / Pet Status</td>
                      {list.map((p) => {
                        const intel = getPropertyIntelligence(p);
                        return (
                          <td key={p.id} className="px-3 py-3.5 text-xs text-charcoal">
                            {intel.evReady ? 'EV Ready' : 'Standard'} · {intel.petFriendly ? 'Pet Friendly' : 'No Pets'}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-surface px-6 py-4 sm:px-8">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLookbook();
                }}
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-alabaster px-5 py-2.5 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download Private Lookbook
              </button>

              <a
                href={buildWhatsAppUrl(settings.whatsapp, waText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-hover"
              >
                <MessageCircle className="h-4 w-4" />
                Ask Bhavin to Advise
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
