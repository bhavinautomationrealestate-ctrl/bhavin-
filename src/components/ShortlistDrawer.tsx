import { ArrowRight, Download, MessageCircle, Trash2, X } from 'lucide-react';
import type { Property, SiteSettings } from '../types';
import { buildWhatsAppUrl, formatPropertyRentDisplay } from '../utils/format';
import { resolvePropertyImage } from '../utils/propertyImages';

interface ShortlistDrawerProps {
  open: boolean;
  properties: Property[];
  settings: SiteSettings;
  onClose: () => void;
  onCompare?: () => void;
  onOpenLookbook?: () => void;
  onOpenProperty: (id: string) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function ShortlistDrawer({
  open,
  properties,
  settings,
  onClose,
  onCompare,
  onOpenLookbook,
  onOpenProperty,
  onRemove,
  onClearAll,
}: ShortlistDrawerProps) {
  if (!open) return null;

  const summaryLines = properties.map((p, idx) => {
    const rd = formatPropertyRentDisplay(p.rent, p.rentBand);
    return `${idx + 1}. ${p.title} (${p.bhk}) — ${p.location.replace(/, South Mumbai$/i, '')} · ${rd.primary}${rd.showPerMonth ? '/mo' : ''} (ID: ${p.id})`;
  });

  const waMessage =
    properties.length > 0
      ? `Hi Bhavin,\n\nI shortlisted these South Mumbai residences on your website and would love to schedule viewings:\n\n${summaryLines.join('\n')}\n\nCould you share availability?`
      : 'Hi Bhavin, I would like help shortlisting a luxury rental in South Mumbai.';

  const waHref = buildWhatsAppUrl(settings.whatsapp, waMessage);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Shortlist"
    >
      <div
        className="absolute inset-0 bg-charcoal/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-hairline bg-alabaster shadow-2xl">
        <div className="flex items-center justify-between border-b border-hairline bg-surface px-6 py-5">
          <div>
            <p className="text-xs font-medium text-bronze">Personal Selection</p>
            <h2 className="mt-0.5 font-heading text-3xl font-medium text-charcoal">
              Saved Shortlist
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortlist"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-charcoal hover:border-bronze hover:text-bronze cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {properties.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-heading text-2xl font-medium text-charcoal">
                Your shortlist is quiet for now.
              </p>
              <p className="mt-2 text-sm font-light text-muted">
                Tap Compare on up to 3 residences to compare specs side-by-side or generate a private PDF lookbook.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {properties.map((prop) => (
                <li key={prop.id} className="flex gap-4 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProperty(prop.id);
                    }}
                    className="shrink-0 overflow-hidden rounded-lg border border-hairline cursor-pointer"
                  >
                    <img
                      src={resolvePropertyImage(prop)}
                      alt={prop.title}
                      referrerPolicy="no-referrer"
                      className="h-18 w-24 object-cover"
                    />
                  </button>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenProperty(prop.id);
                        }}
                        className="block truncate text-left font-heading text-xl font-medium text-charcoal hover:text-bronze cursor-pointer"
                      >
                        {prop.title}
                      </button>
                      <p className="text-xs text-muted">
                        {prop.bhk} · {prop.location.replace(/, South Mumbai$/i, '')}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      {(() => {
                        const rd = formatPropertyRentDisplay(prop.rent, prop.rentBand);
                        return (
                          <span className="font-sans text-sm font-semibold text-charcoal tabular-nums">
                            {rd.primary}
                            {rd.showPerMonth && (
                              <span className="ml-1 text-[11px] font-normal text-muted">/ mo</span>
                            )}
                          </span>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => onRemove(prop.id)}
                        aria-label={`Remove ${prop.title} from shortlist`}
                        className="inline-flex items-center gap-1 text-xs text-muted hover:text-charcoal cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {properties.length > 0 && (
          <div className="space-y-2.5 border-t border-hairline bg-surface px-6 py-5">
            <div className="grid gap-2 sm:grid-cols-2">
              {properties.length >= 2 && onCompare && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCompare();
                  }}
                  className="inline-flex items-center justify-center rounded-full border border-hairline bg-alabaster px-4 py-2.5 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze cursor-pointer"
                >
                  Compare ({Math.min(properties.length, 3)})
                </button>
              )}
              {onOpenLookbook && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLookbook();
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-hairline bg-alabaster px-4 py-2.5 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze cursor-pointer ${
                    properties.length < 2 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Lookbook
                </button>
              )}
            </div>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-medium text-white hover:bg-forest-hover"
            >
              <MessageCircle className="h-4 w-4" />
              Send {properties.length} {properties.length === 1 ? 'Residence' : 'Residences'} on WhatsApp
              <ArrowRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onClearAll}
              className="w-full pt-1 text-center text-xs text-muted hover:text-charcoal cursor-pointer"
            >
              Clear shortlist
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
