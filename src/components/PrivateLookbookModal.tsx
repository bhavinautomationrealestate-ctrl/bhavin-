import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Printer, X } from 'lucide-react';
import type { Property, SiteSettings } from '../types';
import { buildWhatsAppUrl, formatPropertyRentDisplay, formatRentUsd, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../utils/format';
import { getPropertyIntelligence } from '../utils/propertyIntel';
import { resolvePropertyImage } from '../utils/propertyImages';

interface PrivateLookbookModalProps {
  open: boolean;
  properties: Property[];
  settings: SiteSettings;
  onClose: () => void;
}

export function PrivateLookbookModal({
  open,
  properties,
  settings,
  onClose,
}: PrivateLookbookModalProps) {
  const list = properties.slice(0, 3);
  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    `Hi Bhavin, I just reviewed my Private Lookbook (${list.map((p) => p.title).join(', ')}) and would like to arrange viewings.`
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="lookbook-print-root fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-espresso-dark/70 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Private Lookbook dossier"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lookbook-print-root relative w-full max-w-4xl overflow-hidden rounded-2xl border border-hairline bg-surface shadow-2xl"
          >
            {/* Action Toolbar (hidden during print) */}
            <div className="print-hide flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-alabaster px-6 py-4">
              <p className="text-xs font-medium text-muted">
                Printable PDF-ready client dossier · {list.length} {list.length === 1 ? 'Residence' : 'Residences'}
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save as PDF
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close lookbook"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface text-charcoal hover:border-bronze cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Branded Lookbook Sheet */}
            <div className="p-8 sm:p-12">
              <header className="flex flex-wrap items-end justify-between gap-6 border-b border-charcoal pb-8">
                <div>
                  <p className="text-xs font-medium tracking-wide text-bronze">
                    Private Lookbook
                  </p>
                  <h2 className="mt-1 font-heading text-4xl font-medium text-charcoal">
                    {settings.businessName}
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Curated South Mumbai Luxury Rentals · MahaRERA ID:{' '}
                    <span className="font-sans font-medium text-charcoal tabular-nums">
                      {settings.reraId}
                    </span>
                  </p>
                </div>
                <div className="text-left text-xs text-muted sm:text-right">
                  <p className="font-sans tabular-nums">{generatedDate}</p>
                  <p className="mt-1 font-medium text-charcoal">Prepared by Bhavin Thakkar</p>
                  <p className="font-sans tabular-nums">{settings.phone}</p>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 block text-bronze hover:underline"
                  >
                    Instagram: {INSTAGRAM_HANDLE}
                  </a>
                </div>
              </header>

              <div className="mt-8 space-y-8">
                {list.map((prop) => {
                  const intel = getPropertyIntelligence(prop);
                  return (
                    <article
                      key={prop.id}
                      className="lookbook-card grid gap-6 border-b border-hairline pb-8 last:border-b-0 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-5">
                        <img
                          src={resolvePropertyImage(prop)}
                          alt={prop.title}
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full rounded-xl border border-hairline object-cover"
                        />
                      </div>
                      <div className="flex flex-col justify-between sm:col-span-7">
                        <div>
                          <p className="text-xs text-bronze">
                            {intel.availabilityLabel} · Ref #{prop.id}
                          </p>
                          <h3 className="mt-1 font-heading text-3xl font-medium text-charcoal">
                            {prop.title}
                          </h3>
                          <p className="text-sm text-muted">{prop.location}</p>

                          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 border-t border-hairline pt-4 text-xs tabular-nums sm:grid-cols-3">
                            <div>
                              <span className="text-muted">Monthly Rent</span>
                              {(() => {
                                const rd = formatPropertyRentDisplay(prop.rent, prop.rentBand);
                                return (
                                  <p className="font-sans text-sm font-semibold text-charcoal">
                                    {rd.primary}
                                    {rd.showPerMonth ? ' / mo' : ''}
                                  </p>
                                );
                              })()}
                              <p className="text-[11px] text-muted">
                                {prop.rent > 0 ? `${formatRentUsd(prop.rent)} est.` : 'Exact rent on request'}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted">Configuration</span>
                              <p className="font-sans text-sm font-medium text-charcoal">{prop.bhk}</p>
                            </div>
                            <div>
                              <span className="text-muted">Carpet Area</span>
                              <p className="font-sans text-sm font-medium text-charcoal">{prop.carpet}</p>
                            </div>
                            <div>
                              <span className="text-muted">Deposit</span>
                              <p className="font-sans text-sm font-medium text-charcoal">{prop.deposit}</p>
                            </div>
                            <div>
                              <span className="text-muted">Parking</span>
                              <p className="font-sans text-sm font-medium text-charcoal">{intel.parkingLabel}</p>
                            </div>
                            <div>
                              <span className="text-muted">EV / Pets</span>
                              <p className="font-sans text-sm font-medium text-charcoal">
                                {intel.evReady ? 'EV Ready' : 'Standard'} · {intel.petFriendly ? 'Pets OK' : 'No Pets'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <p className="mt-4 text-xs font-light leading-relaxed text-muted">
                          {intel.buildingDna.towerType} · {intel.buildingDna.flatsPerFloor} · {intel.compass.entryDirection} · {intel.quietBadge}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>

              <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-charcoal pt-6 text-xs text-muted">
                <div>
                  <p className="font-medium text-charcoal">Bhavin Real Estate · Private Advisory</p>
                  <p className="font-sans tabular-nums">
                    {settings.phone} · MahaRERA {settings.reraId} · {settings.domain.replace(/^https?:\/\//, '')}
                  </p>
                </div>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="print-hide inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Arrange Viewings on WhatsApp
                </a>
              </footer>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
