import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Lead, SiteSettings } from '../types';
import { buildWhatsAppUrl, sanitizePhone } from '../utils/format';

interface LandlordFormProps {
  settings: SiteSettings;
  onSubmitLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => void;
  onSuccessClose?: () => void;
}

const LOCALITY_OPTIONS = [
  'Worli / Worli Sea Face',
  'Lower Parel',
  'Mahalaxmi',
  'Prabhadevi',
  'Byculla / Lalbaug',
  'Colaba / Cuffe Parade / Marine Drive',
  'Dadar / Mahim',
  'Other South Mumbai',
];

const CONFIG_OPTIONS = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Penthouse / Duplex'];
const FURNISHING_OPTIONS = ['Fully Furnished', 'Semi-Furnished', 'Bare Shell'];

function LandlordForm({ settings, onSubmitLead, onSuccessClose }: LandlordFormProps) {
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [locality, setLocality] = useState('Worli / Worli Sea Face');
  const [config, setConfig] = useState('3 BHK');
  const [furnishing, setFurnishing] = useState('Fully Furnished');
  const [expectedRent, setExpectedRent] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [waHref, setWaHref] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) return;

    const cleanPhone = sanitizePhone(phone);
    if (!ownerName.trim() || !buildingName.trim()) {
      setError('Please share your name and building / tower name.');
      return;
    }
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp or mobile number.');
      return;
    }

    setError('');
    const rentSummary = expectedRent.trim() || 'Seeking market valuation';
    const messageLines = [
      `Building: ${buildingName.trim()}`,
      `Furnishing: ${furnishing}`,
      `Expected Rent: ${rentSummary}`,
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ].filter(Boolean);

    onSubmitLead({
      name: ownerName.trim(),
      phone: cleanPhone,
      email: '',
      location: locality,
      config,
      budget: rentSummary,
      source: 'List Your Residence (Landlord)',
      leadType: 'Landlord Mandate',
      message: messageLines.join(' · '),
    });

    const waMsg = `Hi Bhavin,\n\nI would like to list my South Mumbai residence for verified corporate/expat leasing.\n\nOwner: ${ownerName.trim()}\nBuilding: ${buildingName.trim()}\nLocality: ${locality}\nLayout: ${config} (${furnishing})\nExpected Rent: ${rentSummary}${notes.trim() ? `\nNotes: ${notes.trim()}` : ''}`;
    setWaHref(buildWhatsAppUrl(settings.whatsapp, waMsg));
  };

  const inputClass =
    'w-full rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/60 focus:border-forest focus:bg-white focus:outline-none';
  const labelClass = 'mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="landlord-website">Website</label>
        <input
          id="landlord-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="landlord-name" className={labelClass}>
            Owner Name
          </label>
          <input
            id="landlord-name"
            type="text"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="landlord-phone" className={labelClass}>
            WhatsApp / Mobile
          </label>
          <input
            id="landlord-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit number"
            className={`${inputClass} tabular-nums`}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="landlord-building" className={labelClass}>
            Tower / Building Name
          </label>
          <input
            id="landlord-building"
            type="text"
            value={buildingName}
            onChange={(e) => setBuildingName(e.target.value)}
            placeholder="e.g., Lodha World Towers, Oberoi 360 West"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="landlord-locality" className={labelClass}>
            Micro-Market
          </label>
          <select
            id="landlord-locality"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className={inputClass}
          >
            {LOCALITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="landlord-config" className={labelClass}>
            Layout
          </label>
          <select
            id="landlord-config"
            value={config}
            onChange={(e) => setConfig(e.target.value)}
            className={inputClass}
          >
            {CONFIG_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="landlord-furnishing" className={labelClass}>
            Furnishing
          </label>
          <select
            id="landlord-furnishing"
            value={furnishing}
            onChange={(e) => setFurnishing(e.target.value)}
            className={inputClass}
          >
            {FURNISHING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="landlord-rent" className={labelClass}>
            Expected Rent / mo
          </label>
          <input
            id="landlord-rent"
            type="text"
            value={expectedRent}
            onChange={(e) => setExpectedRent(e.target.value)}
            placeholder="e.g., ₹4.5L / mo"
            className={`${inputClass} tabular-nums`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="landlord-notes" className={labelClass}>
          Key Details (optional)
        </label>
        <input
          id="landlord-notes"
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Carpet area, parking slots, possession date, discreet mandate preference..."
          className={inputClass}
        />
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      {!waHref ? (
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-3.5 text-sm font-medium text-white hover:bg-forest cursor-pointer transition-colors"
        >
          Request Corporate Leasing Valuation
          <ArrowRight className="h-4 w-4" />
        </button>
      ) : (
        <div className="space-y-3 rounded-xl border border-forest/25 bg-forest/5 p-4">
          <p className="flex items-start gap-2 text-sm text-forest">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Thank you — your residence mandate has been saved. Bhavin will reach out with active corporate demand for your tower.
            </span>
          </p>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-medium text-white hover:bg-forest-hover"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Share Photos on WhatsApp
            </a>
            {onSuccessClose && (
              <button
                type="button"
                onClick={onSuccessClose}
                className="inline-flex items-center rounded-full border border-hairline bg-white px-4 py-2.5 text-xs font-medium text-charcoal hover:border-bronze cursor-pointer"
              >
                Done
              </button>
            )}
          </div>
        </div>
      )}
    </form>
  );
}

interface LandlordFunnelSectionProps {
  settings: SiteSettings;
  onOpenModal: () => void;
}

const LANDLORD_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Vetted Corporate & Expat Tenants',
    desc: 'Direct placements with CXOs, diplomatic missions, MNCs, and verified family offices — zero mass-portal listings.',
  },
  {
    icon: Clock,
    title: 'Faster, Discreet Closures',
    desc: 'Average closure timelines under 21 days via our private pocket network and active executive relocation briefs.',
  },
  {
    icon: FileCheck2,
    title: 'End-to-End Lease Management',
    desc: 'From high-resolution walkthroughs and pricing benchmarks to registered Leave & License paperwork and society NOCs.',
  },
];

export function LandlordFunnelSection({ settings, onOpenModal }: LandlordFunnelSectionProps) {
  return (
    <section
      id="landlords"
      className="border-t border-hairline bg-surface py-20 sm:py-24"
      aria-label="List your South Mumbai residence"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-bronze">
              <Building2 className="h-3.5 w-3.5" />
              For Property Owners
            </p>
            <h2 className="mt-3 font-heading text-4xl font-normal leading-[1.1] tracking-tight text-charcoal sm:text-5xl">
              List Your <span className="italic">Residence</span> with Quiet Precision
            </h2>
            <p className="mt-4 text-sm font-light leading-relaxed text-muted sm:text-base">
              Entrust your South Mumbai apartment to a specialist desk focused strictly on verified corporate, NRI, and expat tenancies.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onOpenModal}
                className="inline-flex items-center gap-2 rounded-full bg-charcoal px-7 py-3 text-sm font-medium text-white hover:bg-forest cursor-pointer transition-colors"
              >
                List Your Residence
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  'Hi Bhavin, I own a residence in South Mumbai and would like to discuss leasing it to a verified corporate or expat tenant.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-alabaster px-5 py-3 text-sm font-medium text-charcoal hover:border-bronze hover:text-bronze transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Speak Privately
              </a>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3 lg:col-span-7">
            {LANDLORD_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col rounded-xl border border-hairline bg-alabaster/70 p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-bronze/30 bg-surface text-bronze">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <h3 className="mt-5 font-heading text-2xl font-medium leading-snug text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-xs font-light leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

interface LandlordFunnelModalProps {
  open: boolean;
  settings: SiteSettings;
  onClose: () => void;
  onSubmitLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => void;
}

export function LandlordFunnelModal({
  open,
  settings,
  onClose,
  onSubmitLead,
}: LandlordFunnelModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="List your South Mumbai residence"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-espresso-dark/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-hairline bg-surface p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-bronze">
                  Owner Mandate Desk
                </p>
                <h2 className="mt-1.5 font-heading text-3xl font-medium text-charcoal sm:text-4xl">
                  List Your Residence
                </h2>
                <p className="mt-1 text-xs font-light text-muted">
                  Discreet onboarding for corporate, expat, and verified family leases.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline text-charcoal hover:border-bronze hover:text-bronze cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6">
              <LandlordForm settings={settings} onSubmitLead={onSubmitLead} onSuccessClose={onClose} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
