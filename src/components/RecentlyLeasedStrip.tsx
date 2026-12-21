import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { ClosedMandate, Testimonial } from '../types';

interface RecentlyLeasedStripProps {
  closings: ClosedMandate[];
  testimonials: Testimonial[];
  onRequestShortlist: () => void;
}

export function RecentlyLeasedStrip({
  closings,
  testimonials,
  onRequestShortlist,
}: RecentlyLeasedStripProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    if (testimonials.length <= 1) return;
    const timer = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % testimonials.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [testimonials.length]);

  const activeQuote = testimonials[quoteIdx] || testimonials[0];
  const visibleClosings = closings.slice(0, 3);

  if (visibleClosings.length === 0 && !activeQuote) return null;

  return (
    <section
      className="border-t border-hairline bg-alabaster py-24 sm:py-28"
      aria-label="Recently leased track record"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-end gap-6 border-b border-hairline pb-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-bronze">
              Track Record
            </p>
            <h2 className="mt-2 font-heading text-4xl font-normal tracking-tight text-charcoal sm:text-5xl">
              Recently <span className="italic">Leased</span> Residences
            </h2>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <button
              type="button"
              onClick={onRequestShortlist}
              className="inline-flex items-center gap-2 text-sm font-medium text-forest hover:text-bronze cursor-pointer"
            >
              Ask about upcoming closures
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Clean 3-Card Completed Leases Strip */}
        {visibleClosings.length > 0 && (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {visibleClosings.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col justify-between rounded-lg border-t border-bronze/45 bg-surface p-7 shadow-[0_4px_20px_rgba(35,31,29,0.045)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(35,31,29,0.08)]"
              >
                <div>
                  <p className="font-sans text-xs font-medium text-bronze tabular-nums">
                    {item.config} · {item.enclave}
                  </p>
                  <h3 className="mt-2.5 font-heading text-2xl font-medium text-charcoal">
                    {item.enclave}
                  </h3>
                  <p className="mt-1 text-xs font-light text-muted tabular-nums">
                    {item.outcome}
                  </p>
                </div>
                <p className="mt-6 border-t border-hairline pt-4 font-sans text-xl font-semibold text-charcoal tabular-nums">
                  {item.rent}
                </p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Quiet Rotating Client Note */}
        {activeQuote && (
          <div className="mt-16 border-t border-hairline pt-12 text-center">
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={activeQuote.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="mx-auto max-w-3xl font-heading text-2xl font-normal italic leading-relaxed text-charcoal sm:text-3xl">
                  &ldquo;{activeQuote.quote}&rdquo;
                </p>
                <footer className="mt-5 text-xs font-medium text-muted">
                  {activeQuote.author} · {activeQuote.role}
                </footer>
              </motion.blockquote>
            </AnimatePresence>

            {testimonials.length > 1 && (
              <div className="mt-6 flex items-center justify-center gap-2">
                {testimonials.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setQuoteIdx(i)}
                    aria-label={`Show testimonial ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === quoteIdx ? 'w-7 bg-bronze' : 'w-2 bg-hairline hover:bg-muted'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
