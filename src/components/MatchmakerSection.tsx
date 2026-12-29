import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { Lead, Property, SiteSettings } from '../types';
import { buildWhatsAppUrl, sanitizePhone } from '../utils/format';
import { resolveSiteCopy } from '../data/siteDefaults';

interface MatchmakerSectionProps {
  properties: Property[];
  settings: SiteSettings;
  onSubmitLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => void;
  onOpenProperty: (id: string) => void;
}

const AREAS = [
  'Worli / Prabhadevi',
  'Lower Parel / Mahalaxmi',
  'Byculla / Lalbaug',
  'Colaba / Marine Drive',
  'Dadar / Mahim',
  'Open to All South Mumbai',
];

const CONFIGS = ['1 BHK', '2 BHK', '3 BHK', '4 BHK / Penthouse'];

const BUDGETS = [
  { label: 'Under ₹1 Lakh', value: 'Under ₹1L', min: 0, max: 1 },
  { label: '₹1L – ₹2L / mo', value: '₹1L - ₹2L', min: 1, max: 2.01 },
  { label: '₹2L – ₹4L / mo', value: '₹2L - ₹4L', min: 2, max: 4.01 },
  { label: '₹4L – ₹8L / mo', value: '₹4L - ₹8L', min: 4, max: 8.01 },
  { label: '₹8L+ / mo', value: '₹8L+', min: 8, max: Infinity },
];

export function MatchmakerSection({
  properties,
  settings,
  onSubmitLead,
  onOpenProperty,
}: MatchmakerSectionProps) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [config, setConfig] = useState('');
  const [budget, setBudget] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [whatsappHref, setWhatsappHref] = useState('');

  const matches = useMemo(() => {
    const active = properties.filter((p) => p.published);
    const budgetObj = BUDGETS.find((b) => b.value === budget);

    return active.filter((p) => {
      if (config) {
        if (config === '1 BHK' && p.category !== '1bhk') return false;
        if (config === '2 BHK' && p.category !== '2bhk') return false;
        if (config === '3 BHK' && p.category !== '3bhk') return false;
        if (config === '4 BHK / Penthouse' && p.category !== '4bhk') return false;
      }
      if (location && location !== 'Open to All South Mumbai') {
        const terms = location.toLowerCase().split('/').map((s) => s.trim());
        const locLower = p.location.toLowerCase();
        if (!terms.some((t) => locLower.includes(t))) return false;
      }
      if (budgetObj && (p.rent < budgetObj.min || p.rent > budgetObj.max)) {
        return false;
      }
      return true;
    });
  }, [properties, location, config, budget]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) return;

    if (!location || !config || !budget) {
      setError('Please choose your preferred area, BHK configuration, and monthly budget.');
      return;
    }

    const cleanPhone = sanitizePhone(phone);
    if (cleanPhone.length > 0 && cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp number.');
      return;
    }

    setError('');
    onSubmitLead({
      name: name.trim() || 'Shortlist Request',
      phone: cleanPhone || 'Not provided',
      email: '',
      location,
      config,
      budget,
      source: 'Curated Shortlist Form',
      leadType: 'Curated Shortlist',
      message: notes.trim() || `Area: ${location}, Config: ${config}, Budget: ${budget}`,
    });

    const msg = `Hi Bhavin,\n\nI'd like to request a curated shortlist.\n\nName: ${name.trim() || 'Not specified'}\nArea: ${location}\nConfiguration: ${config}\nMonthly Budget: ${budget}${notes.trim() ? `\nNotes: ${notes.trim()}` : ''}`;
    setWhatsappHref(buildWhatsAppUrl(settings.whatsapp, msg));
  };

  const telHref = `tel:+${sanitizePhone(settings.phone) || '919137848224'}`;
  const copy = resolveSiteCopy(settings);
  const inputClass =
    'w-full rounded-lg border border-hairline bg-alabaster px-4 py-3 text-sm text-charcoal placeholder:text-muted/60 focus:border-forest focus:bg-white focus:outline-none';
  const labelClass = 'mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted';

  return (
    <section id="contact" className="border-t border-hairline bg-stone-subtle/50 py-24 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
        {/* Left editorial contact info */}
        <div className="lg:col-span-5">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-muted">
            {copy.contactEyebrow}
          </p>
          <h2 className="mt-3 font-heading text-4xl font-medium leading-[1.1] tracking-tight text-charcoal sm:text-5xl">
            {copy.contactTitle}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
            {copy.contactSubtitle}
          </p>

          <div className="mt-10 space-y-5 border-t border-hairline pt-7 text-sm">
            <div className="flex items-start gap-3.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted">Phone / WhatsApp</p>
                <a
                  href={telHref}
                  className="mt-0.5 block font-medium text-charcoal tabular-nums hover:text-forest"
                >
                  {settings.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted">Email</p>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-0.5 block break-all font-medium text-charcoal hover:text-forest"
                >
                  {settings.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted">Focus Areas</p>
                <p className="mt-0.5 text-charcoal">{settings.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted">Instagram</p>
                <a
                  href={copy.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 block font-medium text-charcoal hover:text-bronze"
                >
                  {copy.instagramHandle}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Single consolidated shortlist form */}
        <div className="rounded-2xl border border-hairline bg-surface p-7 sm:p-9 lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="hidden" aria-hidden="true">
              <label htmlFor="shortlist-website">Website</label>
              <input
                id="shortlist-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="shortlist-area" className={labelClass}>
                  Preferred Area
                </label>
                <select
                  id="shortlist-area"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setWhatsappHref('');
                  }}
                  className={inputClass}
                >
                  <option value="">Select area</option>
                  {AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="shortlist-config" className={labelClass}>
                  Configuration
                </label>
                <select
                  id="shortlist-config"
                  value={config}
                  onChange={(e) => {
                    setConfig(e.target.value);
                    setWhatsappHref('');
                  }}
                  className={inputClass}
                >
                  <option value="">Select BHK</option>
                  {CONFIGS.map((cfg) => (
                    <option key={cfg} value={cfg}>
                      {cfg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="shortlist-budget" className={labelClass}>
                  Monthly Budget
                </label>
                <select
                  id="shortlist-budget"
                  value={budget}
                  onChange={(e) => {
                    setBudget(e.target.value);
                    setWhatsappHref('');
                  }}
                  className={inputClass}
                >
                  <option value="">Select budget</option>
                  {BUDGETS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="shortlist-phone" className={labelClass}>
                  WhatsApp Number
                </label>
                <input
                  id="shortlist-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit number"
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="shortlist-name" className={labelClass}>
                  Name (optional)
                </label>
                <input
                  id="shortlist-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="shortlist-notes" className={labelClass}>
                  Notes (optional)
                </label>
                <input
                  id="shortlist-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Sea view, move-in date, family..."
                  className={inputClass}
                />
              </div>
            </div>

            {(location || config || budget) && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 text-xs text-muted">
                <span className="tabular-nums">
                  <strong className="font-medium text-charcoal">{matches.length}</strong>{' '}
                  {matches.length === 1 ? 'listing matches' : 'listings match'} your selection
                </span>
                {matches.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {matches.slice(0, 2).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onOpenProperty(m.id)}
                        className="inline-flex items-center gap-1 font-medium text-forest hover:underline cursor-pointer"
                      >
                        {m.title}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {error && <p className="text-sm text-red-700">{error}</p>}

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
              >
                Request Shortlist
              </button>

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-forest/30 bg-alabaster px-6 py-3 text-sm font-medium text-forest hover:bg-forest hover:text-white"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Saved — Open WhatsApp
                  <MessageCircle className="h-4 w-4" />
                </a>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
