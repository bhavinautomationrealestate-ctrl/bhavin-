import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, MessageCircle } from 'lucide-react';
import type { Lead, Property, SiteSettings } from '../types';
import { buildWhatsAppUrl, formatPropertyRentDisplay, sanitizePhone } from '../utils/format';
import { getPropertyIntelligence } from '../utils/propertyIntel';
import { resolvePropertyImage } from '../utils/propertyImages';

interface RhythmMatchmakerProps {
  properties: Property[];
  settings: SiteSettings;
  onOpenProperty: (id: string) => void;
  onSubmitLead?: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => void;
}

const VIEW_OPTIONS = [
  { id: 'worli', label: 'Sea Breeze · Worli', hint: 'Arabian Sea horizons & coastal decks' },
  { id: 'colaba', label: 'Heritage · Colaba', hint: 'Art Deco lanes & quiet old-world charm' },
  { id: 'mahalaxmi', label: 'Racecourse Greens · Mahalaxmi', hint: 'Open green expanses & skyline views' },
];

const COMMUTE_OPTIONS = [
  { id: 'coastal', label: '5 mins to Coastal Road & Sea Link', hint: 'Effortless north–south movement' },
  { id: 'corporate', label: 'Near Corporate Hubs · Lower Parel', hint: 'Quick access to BKC, Nariman Pt & Peninsula' },
];

const MUST_HAVE_OPTIONS = [
  { id: 'pet', label: 'Pet-Friendly', hint: 'Welcoming residences for companion animals' },
  { id: 'elevator', label: 'Private Elevator', hint: 'Low-density floors & quiet lift lobbies' },
  { id: 'vaastu', label: 'Vaastu Compliant', hint: 'Balanced entry & natural morning light' },
  { id: 'quiet', label: 'Quiet Cul-de-Sac', hint: 'Set back from busy main arterials' },
];

export function RhythmMatchmaker({
  properties,
  settings,
  onOpenProperty,
  onSubmitLead,
}: RhythmMatchmakerProps) {
  const [viewPref, setViewPref] = useState<string>('worli');
  const [commutePref, setCommutePref] = useState<string>('coastal');
  const [mustHave, setMustHave] = useState<string>('vaastu');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [matchSaved, setMatchSaved] = useState(false);

  const matchedProperties = useMemo(() => {
    const scored = properties
      .filter((p) => p.published)
      .map((p) => {
        const intel = getPropertyIntelligence(p);
        const loc = p.location.toLowerCase();
        let score = 0;

        if (viewPref === 'worli' && (loc.includes('worli') || loc.includes('prabhadevi') || intel.seaView)) score += 4;
        if (viewPref === 'mahalaxmi' && (loc.includes('mahalaxmi') || loc.includes('byculla'))) score += 4;
        if (viewPref === 'colaba' && (loc.includes('byculla') || loc.includes('lalbaug') || p.rent >= 2.5)) score += 3;

        if (commutePref === 'coastal' && (loc.includes('worli') || loc.includes('prabhadevi') || loc.includes('mahalaxmi'))) score += 3;
        if (commutePref === 'corporate' && (loc.includes('parel') || loc.includes('mahalaxmi') || loc.includes('worli'))) score += 3;

        if (mustHave === 'pet' && intel.petFriendly) score += 2;
        if (mustHave === 'elevator' && (p.rent >= 4 || p.id === '147')) score += 2;
        if (mustHave === 'vaastu' && intel.vaastuCompliant) score += 2;
        if (mustHave === 'quiet' && intel.quietBadge.toLowerCase().includes('calm')) score += 2;

        // Subtle quality tie-breaker
        if (p.featured) score += 0.5;
        return { property: p, score };
      });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((s) => s.property);
  }, [properties, viewPref, commutePref, mustHave]);

  const viewLabel = VIEW_OPTIONS.find((v) => v.id === viewPref)?.label || viewPref;
  const commuteLabel = COMMUTE_OPTIONS.find((c) => c.id === commutePref)?.label || commutePref;
  const mustHaveLabel = MUST_HAVE_OPTIONS.find((m) => m.id === mustHave)?.label || mustHave;

  const waMatchText = `Hi Bhavin,\n\nI tried the South Mumbai Rhythm Matchmaker:\n• Morning View: ${viewLabel}\n• Commute Priority: ${commuteLabel}\n• Must-Have: ${mustHaveLabel}\n\nMatched Residences:\n${matchedProperties
    .map((p, i) => {
      const rd = formatPropertyRentDisplay(p.rent, p.rentBand);
      return `${i + 1}. ${p.title} (${p.bhk}) — ${rd.primary}${rd.showPerMonth ? '/mo' : ''}`;
    })
    .join('\n')}\n\nCould you also share the discreet off-market option that fits this profile?`;

  const waHref = buildWhatsAppUrl(settings.whatsapp, waMatchText);

  const handleSaveMatchLead = () => {
    if (!onSubmitLead) return;
    onSubmitLead({
      name: clientName.trim() || 'Matchmaker Lead',
      phone: sanitizePhone(clientPhone) || 'Not provided',
      email: '',
      location: viewLabel,
      config: 'Matched via Quiz',
      budget: matchedProperties[0]
        ? formatPropertyRentDisplay(matchedProperties[0].rent, matchedProperties[0].rentBand).primary
        : 'Curated',
      source: 'Interactive Matchmaker',
      leadType: 'Matchmaker',
      message: `Morning View: ${viewLabel} | Commute: ${commuteLabel} | Must-Have: ${mustHaveLabel} | Matched: ${matchedProperties
        .map((p) => p.title)
        .join(', ')}`,
    });
    setMatchSaved(true);
  };

  return (
    <section
      id="matchmaker"
      className="border-t border-hairline bg-alabaster py-24 sm:py-28"
      aria-label="Find Your South Mumbai Rhythm matchmaker quiz"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-hairline pb-7">
          <div>
            <p className="text-xs font-medium tracking-wide text-bronze">
              Interactive Matchmaker
            </p>
            <h2 className="mt-2 font-heading text-4xl font-normal tracking-tight text-charcoal sm:text-5xl">
              Find Your <span className="italic">South Mumbai</span> Rhythm
            </h2>
          </div>
          <p className="max-w-md text-sm font-light leading-relaxed text-muted">
            Select your morning view, commute flow, and non-negotiable comfort to surface verified residences tailored to your pace.
          </p>
        </div>

        {/* Minimalist 3-Card Interactive Selector */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {/* Card 1: Morning View */}
          <div className="flex flex-col rounded-2xl border border-hairline bg-surface p-6 sm:p-7">
            <p className="text-xs font-medium text-bronze">1. Morning View</p>
            <h3 className="mt-1.5 font-heading text-2xl font-medium text-charcoal">
              What do you wake up to?
            </h3>
            <div className="mt-5 space-y-2.5">
              {VIEW_OPTIONS.map((opt) => {
                const active = viewPref === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setViewPref(opt.id)}
                    aria-pressed={active}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-charcoal bg-charcoal text-white'
                        : 'border-hairline bg-alabaster text-charcoal hover:border-bronze'
                    }`}
                  >
                    <p className="text-sm font-medium">{opt.label}</p>
                    <p className={`mt-0.5 text-xs font-light ${active ? 'text-white/75' : 'text-muted'}`}>
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 2: Commute Priority */}
          <div className="flex flex-col rounded-2xl border border-hairline bg-surface p-6 sm:p-7">
            <p className="text-xs font-medium text-bronze">2. Commute Priority</p>
            <h3 className="mt-1.5 font-heading text-2xl font-medium text-charcoal">
              How do you move through Mumbai?
            </h3>
            <div className="mt-5 space-y-2.5">
              {COMMUTE_OPTIONS.map((opt) => {
                const active = commutePref === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCommutePref(opt.id)}
                    aria-pressed={active}
                    className={`w-full rounded-xl border px-4 py-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-charcoal bg-charcoal text-white'
                        : 'border-hairline bg-alabaster text-charcoal hover:border-bronze'
                    }`}
                  >
                    <p className="text-sm font-medium">{opt.label}</p>
                    <p className={`mt-0.5 text-xs font-light ${active ? 'text-white/75' : 'text-muted'}`}>
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 3: Must-Have */}
          <div className="flex flex-col rounded-2xl border border-hairline bg-surface p-6 sm:p-7">
            <p className="text-xs font-medium text-bronze">3. Essential Comfort</p>
            <h3 className="mt-1.5 font-heading text-2xl font-medium text-charcoal">
              Your non-negotiable detail?
            </h3>
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {MUST_HAVE_OPTIONS.map((opt) => {
                const active = mustHave === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMustHave(opt.id)}
                    aria-pressed={active}
                    className={`w-full rounded-xl border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-charcoal bg-charcoal text-white'
                        : 'border-hairline bg-alabaster text-charcoal hover:border-bronze'
                    }`}
                  >
                    <p className="text-sm font-medium">{opt.label}</p>
                    <p className={`mt-0.5 text-[11px] font-light ${active ? 'text-white/75' : 'text-muted'}`}>
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Matched Output Row: 3 Live Matches + 1 Discreet Off-Market Tease */}
        <div className="mt-10 rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
            <div>
              <p className="text-xs font-medium text-bronze">Your Curated Edit</p>
              <h3 className="mt-1 font-heading text-3xl font-normal text-charcoal">
                Matched South Mumbai Residences
              </h3>
            </div>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-medium text-white hover:bg-forest-hover"
            >
              <MessageCircle className="h-4 w-4" />
              Send This Match to Bhavin on WhatsApp
            </a>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {matchedProperties.map((prop, idx) => (
              <motion.button
                key={`${prop.id}-${viewPref}-${commutePref}-${mustHave}`}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => onOpenProperty(prop.id)}
                className="group flex flex-col overflow-hidden rounded-xl border border-hairline bg-alabaster/40 text-left hover:border-bronze cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-stone-subtle">
                  <img
                    src={resolvePropertyImage(prop)}
                    alt={prop.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h4 className="font-heading text-xl font-medium text-charcoal group-hover:text-bronze">
                    {prop.title}
                  </h4>
                  <p className="text-xs text-muted">
                    {prop.location.replace(/, South Mumbai$/i, '')}
                  </p>
                  <div className="mt-auto flex items-baseline justify-between border-t border-hairline pt-3 text-xs tabular-nums">
                    {(() => {
                      const rd = formatPropertyRentDisplay(prop.rent, prop.rentBand);
                      return (
                        <span className="font-sans font-semibold text-charcoal">
                          {rd.primary}
                          {rd.showPerMonth ? ' / mo' : ''}
                        </span>
                      );
                    })()}
                    <span className="text-muted">{prop.bhk}</span>
                  </div>
                </div>
              </motion.button>
            ))}

            {/* 1 Discreet Off-Market Tease Card */}
            <div className="flex flex-col justify-between rounded-xl bg-espresso-dark p-6 text-white">
              <div>
                <Lock className="h-4.5 w-4.5 text-bronze-soft" />
                <p className="mt-4 text-xs text-bronze-soft">Private Pocket Mandate</p>
                <h4 className="mt-1.5 font-heading text-2xl font-normal leading-snug text-white">
                  Unlisted High-Floor Sea Residence
                </h4>
                <p className="mt-2 text-xs font-light leading-relaxed text-white/70">
                  Private viewing only · Matched to your {mustHaveLabel.toLowerCase()} &amp; {viewLabel.split('·')[0].trim().toLowerCase()} brief.
                </p>
              </div>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-bronze-soft hover:text-white"
              >
                Unlock via WhatsApp
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {onSubmitLead && (
            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-hairline bg-alabaster/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <span className="text-xs font-medium text-charcoal">Save this brief for Bhavin:</span>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    setMatchSaved(false);
                  }}
                  placeholder="Your name"
                  className="rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs text-charcoal focus:border-forest focus:outline-none sm:w-36"
                />
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => {
                    setClientPhone(e.target.value);
                    setMatchSaved(false);
                  }}
                  placeholder="WhatsApp number"
                  className="rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs text-charcoal tabular-nums focus:border-forest focus:outline-none sm:w-40"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveMatchLead}
                className="shrink-0 rounded-full border border-charcoal bg-charcoal px-5 py-2 text-xs font-medium text-white hover:bg-forest hover:border-forest cursor-pointer transition-colors"
              >
                {matchSaved ? 'Saved to Shortlist Desk' : 'Request Callback on Match'}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
