import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Loader2, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import type { Property, SiteSettings } from '../types';
import { buildWhatsAppUrl, formatPropertyRentDisplay } from '../utils/format';
import { resolvePropertyImage } from '../utils/propertyImages';

interface AIConciergeDrawerProps {
  open: boolean;
  properties: Property[];
  settings: SiteSettings;
  onClose: () => void;
  onOpenProperty: (id: string) => void;
}

interface ConciergeResult {
  query: string;
  reply: string;
  recommendedIds: string[];
  whatsappSummary: string;
}

const STARTER_PROMPTS = [
  '3 BHK sea view in Worli under ₹4L',
  'Furnished 2 BHK near Mahalaxmi or Lower Parel',
  '4 BHK duplex or penthouse for corporate lease',
  'Quiet 1 BHK in South Mumbai under ₹1L',
];

export function AIConciergeDrawer({
  open,
  properties,
  settings,
  onClose,
  onOpenProperty,
}: AIConciergeDrawerProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<ConciergeResult[]>([]);

  const handleAsk = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError('');
    setQuery('');

    try {
      const response = await fetch('/api/ai/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          properties: properties
            .filter((p) => p.published)
            .map((p) => ({
              id: p.id,
              title: p.title,
              bhk: p.bhk,
              location: p.location,
              rent: p.rent,
              carpet: p.carpet,
              furnishing: p.furnishing,
              highlights: p.highlights.slice(0, 5),
            })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not reach the AI concierge right now.');
        return;
      }

      setHistory((prev) => [
        ...prev,
        {
          query: trimmed,
          reply: data.reply || 'Here are the closest matches from our portfolio.',
          recommendedIds: Array.isArray(data.recommendedIds) ? data.recommendedIds : [],
          whatsappSummary: data.whatsappSummary || `Hi Bhavin, I'm looking for: ${trimmed}`,
        },
      ]);
    } catch {
      setError('Connection error while contacting the AI concierge. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleAsk(query);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="AI Property Concierge"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-espresso-dark/55 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-hairline bg-alabaster shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-hairline bg-espresso-dark px-6 py-5 text-white">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-bronze-soft">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Property Concierge
                </p>
                <h2 className="mt-1 font-heading text-2xl font-normal">Find Your Residence</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI concierge"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:border-bronze-soft hover:text-bronze-soft cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {history.length === 0 && !loading && (
                <div className="space-y-4">
                  <p className="text-sm font-light leading-relaxed text-muted">
                    Describe what you need in English or Hinglish—preferred enclave, BHK, budget, or sea view—and I&apos;ll shortlist the best matches from Bhavin&apos;s live portfolio.
                  </p>
                  <div className="space-y-2 pt-2">
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                      Try asking
                    </p>
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void handleAsk(prompt)}
                        className="flex w-full items-center justify-between rounded-xl border border-hairline bg-surface px-4 py-3 text-left text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze cursor-pointer"
                      >
                        <span>{prompt}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {history.map((turn, idx) => {
                const matched = turn.recommendedIds
                  .map((id) => properties.find((p) => p.id === id))
                  .filter((p): p is Property => Boolean(p));

                return (
                  <div key={idx} className="space-y-3">
                    <div className="ml-8 rounded-2xl rounded-br-sm bg-charcoal px-4 py-2.5 text-sm text-white">
                      {turn.query}
                    </div>
                    <div className="rounded-2xl rounded-bl-sm border border-hairline bg-surface p-4 text-sm leading-relaxed text-charcoal">
                      <p>{turn.reply}</p>

                      {matched.length > 0 && (
                        <div className="mt-4 space-y-2.5">
                          {matched.map((prop) => (
                            <button
                              key={prop.id}
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenProperty(prop.id);
                              }}
                              className="group flex w-full items-center gap-3 rounded-xl border border-hairline bg-alabaster p-2 text-left hover:border-bronze cursor-pointer"
                            >
                              <img
                                src={resolvePropertyImage(prop)}
                                alt={prop.title}
                                className="h-14 w-16 shrink-0 rounded-lg object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-heading text-lg font-medium text-charcoal group-hover:text-bronze">
                                  {prop.title}
                                </p>
                                <p className="truncate text-xs text-muted">
                                  {(() => {
                                    const rd = formatPropertyRentDisplay(prop.rent, prop.rentBand);
                                    return `${prop.bhk} · ${rd.primary}${rd.showPerMonth ? ' / mo' : ''}`;
                                  })()}
                                </p>
                              </div>
                              <ArrowRight className="mr-1 h-4 w-4 shrink-0 text-muted group-hover:text-bronze" />
                            </button>
                          ))}
                        </div>
                      )}

                      <a
                        href={buildWhatsAppUrl(settings.whatsapp, turn.whatsappSummary)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 text-xs font-medium text-white hover:bg-forest-hover"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Send This Shortlist to Bhavin on WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-center gap-2.5 rounded-2xl border border-hairline bg-surface px-4 py-3 text-xs text-muted">
                  <Loader2 className="h-4 w-4 animate-spin text-bronze" />
                  Checking South Mumbai residences...
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-800">
                  {error}
                </div>
              )}
            </div>

            <form
              onSubmit={onSubmit}
              className="border-t border-hairline bg-surface p-4"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask e.g. 3 BHK Worli sea view..."
                  className="flex-1 rounded-full border border-hairline bg-alabaster px-4 py-2.5 text-sm text-charcoal placeholder:text-muted/70 focus:border-bronze focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  aria-label="Send message"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-white hover:bg-forest-hover disabled:opacity-40 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
