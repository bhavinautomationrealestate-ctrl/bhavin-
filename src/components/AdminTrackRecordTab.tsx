import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ClosedMandate, Testimonial } from '../types';

interface AdminTrackRecordTabProps {
  closings: ClosedMandate[];
  testimonials: Testimonial[];
  onSaveClosings: (items: ClosedMandate[]) => void;
  onSaveTestimonials: (items: Testimonial[]) => void;
  onNotify: (msg: string) => void;
}

export function AdminTrackRecordTab({
  closings,
  testimonials,
  onSaveClosings,
  onSaveTestimonials,
  onNotify,
}: AdminTrackRecordTabProps) {
  const [enclave, setEnclave] = useState('');
  const [config, setConfig] = useState('');
  const [rent, setRent] = useState('');
  const [outcome, setOutcome] = useState('');

  const [quote, setQuote] = useState('');
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');

  const inputClass =
    'w-full rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none';

  const handleAddClosing = (e: FormEvent) => {
    e.preventDefault();
    if (!enclave.trim() || !rent.trim()) return;
    onSaveClosings([
      {
        id: `cm-${Date.now()}`,
        enclave: enclave.trim(),
        config: config.trim() || 'Luxury Residence',
        rent: rent.trim(),
        outcome: outcome.trim() || 'Leased',
      },
      ...closings,
    ]);
    setEnclave('');
    setConfig('');
    setRent('');
    setOutcome('');
    onNotify('Added recently leased mandate.');
  };

  const handleAddTestimonial = (e: FormEvent) => {
    e.preventDefault();
    if (!quote.trim() || !author.trim()) return;
    onSaveTestimonials([
      {
        id: `t-${Date.now()}`,
        quote: quote.trim(),
        author: author.trim(),
        role: role.trim() || 'South Mumbai Client',
      },
      ...testimonials,
    ]);
    setQuote('');
    setAuthor('');
    setRole('');
    onNotify('Added client testimonial.');
  };

  return (
    <div className="space-y-8">
      {/* Recently Leased Mandates */}
      <div className="rounded-xl border border-hairline bg-surface p-6">
        <h2 className="font-heading text-2xl font-medium text-charcoal">
          Recently Leased Mandates
        </h2>
        <p className="mt-1 text-xs text-muted">
          Control the track-record cards shown publicly on the homepage.
        </p>

        <form onSubmit={handleAddClosing} className="mt-5 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Enclave (e.g. Worli)"
            value={enclave}
            onChange={(e) => setEnclave(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Config (e.g. 3 BHK · Sea View)"
            value={config}
            onChange={(e) => setConfig(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            required
            placeholder="Rent (e.g. ₹3.5L / mo)"
            value={rent}
            onChange={(e) => setRent(e.target.value)}
            className={inputClass}
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Outcome (e.g. Leased in 10d)"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              className={inputClass}
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-forest px-4 text-white hover:bg-forest-hover cursor-pointer"
              aria-label="Add leased mandate"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {closings.map((item) => (
            <div
              key={item.id}
              className="relative rounded-xl border border-hairline bg-alabaster p-4"
            >
              <button
                type="button"
                onClick={() => {
                  onSaveClosings(closings.filter((c) => c.id !== item.id));
                  onNotify('Mandate removed.');
                }}
                aria-label={`Remove ${item.enclave}`}
                className="absolute right-2.5 top-2.5 rounded-full p-1 text-muted hover:text-red-700 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <p className="text-[10px] font-medium uppercase tracking-wider text-bronze">
                {item.outcome}
              </p>
              <p className="mt-1 font-heading text-xl font-medium text-charcoal">{item.enclave}</p>
              <p className="text-xs text-muted">{item.config}</p>
              <p className="mt-2 text-sm font-medium text-charcoal tabular-nums">{item.rent}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Client Testimonials */}
      <div className="rounded-xl border border-hairline bg-surface p-6">
        <h2 className="font-heading text-2xl font-medium text-charcoal">Client Testimonials</h2>
        <p className="mt-1 text-xs text-muted">
          Manage the rotating quote strip displayed below your track record.
        </p>

        <form onSubmit={handleAddTestimonial} className="mt-5 space-y-3">
          <textarea
            required
            rows={2}
            placeholder="Client quote..."
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className={inputClass}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Client label (e.g. Corporate Tenant)"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className={inputClass}
            />
            <input
              type="text"
              placeholder="Residence / Area (e.g. Worli Sea Face)"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={inputClass}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Testimonial
            </button>
          </div>
        </form>

        <div className="mt-6 space-y-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-hairline bg-alabaster p-4"
            >
              <div>
                <p className="font-heading text-lg italic text-charcoal">&ldquo;{t.quote}&rdquo;</p>
                <p className="mt-1 text-xs text-muted">
                  {t.author} · {t.role}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSaveTestimonials(testimonials.filter((item) => item.id !== t.id));
                  onNotify('Testimonial removed.');
                }}
                aria-label="Remove testimonial"
                className="shrink-0 rounded-full p-1.5 text-muted hover:text-red-700 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
