import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CarFront,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  Play,
  ShieldCheck,
  Sofa,
  Sparkles,
  Umbrella,
  Video,
  VolumeX,
  X,
} from 'lucide-react';
import type { Lead, Property, SiteSettings } from '../types';
import {
  buildWhatsAppUrl,
  formatPropertyRentDisplay,
  formatRentUsd,
  mapBhkToConfigOption,
  mapLocationToLeadOption,
  mapRentToBudgetOption,
  sanitizePhone,
} from '../utils/format';
import { resolvePropertyGallery } from '../utils/propertyImages';
import {
  formatLakhsCurrency,
  getPropertyIntelligence,
  parseDepositLakhs,
  type FloorLevel,
} from '../utils/propertyIntel';
import { LeadForm } from './LeadForm';
import { PropertyVideoPlayer } from './PropertyVideoPlayer';
import { FinancialCalculator } from './FinancialCalculator';

interface PropertyDetailViewProps {
  property: Property;
  settings: SiteSettings;
  saved?: boolean;
  compareDisabled?: boolean;
  onToggleSave?: (id: string) => void;
  onBack: () => void;
  onSubmitLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => void;
}

const VIEWING_SLOTS = [
  'Today 5 PM',
  'Tomorrow 11 AM',
  'Tomorrow 4 PM',
  'Live Video Tour',
];

export function PropertyDetailView({
  property,
  settings,
  saved = false,
  compareDisabled = false,
  onToggleSave,
  onBack,
  onSubmitLead,
}: PropertyDetailViewProps) {
  const gallery = useMemo(() => resolvePropertyGallery(property), [property]);
  const intel = useMemo(() => getPropertyIntelligence(property), [property]);
  const videoList = useMemo(
    () =>
      Array.from(
        new Set([property.videoUrl, ...(property.videos || [])].map((v) => (v || '').trim()).filter(Boolean))
      ),
    [property.videoUrl, property.videos]
  );

  const [activeSlide, setActiveSlide] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [floorLevel, setFloorLevel] = useState<FloorLevel>('high');
  const [selectedSlot, setSelectedSlot] = useState<string>('Tomorrow 11 AM');
  const [costExpanded, setCostExpanded] = useState(true);
  const [depositMonths, setDepositMonths] = useState<number>(3);
  const [leaseTermMonths, setLeaseTermMonths] = useState<11 | 24 | 36>(11);
  const [includeBrokerage, setIncludeBrokerage] = useState<boolean>(true);
  const [customRentLakhs, setCustomRentLakhs] = useState<number>(property.rent > 0 ? property.rent : 3.5);
  const [showCallbackForm, setShowCallbackForm] = useState(false);
  const [tourModalOpen, setTourModalOpen] = useState(false);

  useEffect(() => {
    setActiveSlide(0);
    setSlideDirection(1);
    setLightboxZoomed(false);
    setFloorLevel('high');
    setSelectedSlot('Tomorrow 11 AM');
    setTourModalOpen(false);
    const parsedDep = property.rent > 0 ? Math.round(parseDepositLakhs(property.deposit, property.rent) / property.rent) : 3;
    setDepositMonths(Math.min(6, Math.max(3, Number.isFinite(parsedDep) ? parsedDep : 3)));
    setLeaseTermMonths(11);
    setIncludeBrokerage(true);
    setCustomRentLakhs(property.rent > 0 ? property.rent : 3.5);
  }, [property.id, property.deposit, property.rent]);

  useEffect(() => {
    if (!lightboxOpen) {
      setLightboxZoomed(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setSlideDirection(1);
        setLightboxZoomed(false);
        setActiveSlide((prev) => (prev + 1) % gallery.length);
      }
      if (e.key === 'ArrowLeft') {
        setSlideDirection(-1);
        setLightboxZoomed(false);
        setActiveSlide((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, gallery.length]);

  const photoSrc = gallery[activeSlide] || gallery[0];
  const telHref = `tel:+${sanitizePhone(settings.phone) || '919137848224'}`;

  const rentDisplay = formatPropertyRentDisplay(property.rent, property.rentBand);
  const rentTextForWa = `${rentDisplay.primary}${rentDisplay.showPerMonth ? '/mo' : ''}`;

  const slotWaUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Hi Bhavin, I'd like to book a viewing for ${property.title} (${property.bhk}, ${property.location.replace(/, South Mumbai$/i, '')}) listed at ${rentTextForWa}.\nPreferred slot: ${selectedSlot}\nRef #${property.id}`
  );

  const tourRequestWaUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Hi Bhavin, could you share the 30-second video walkthrough for ${property.title} (Ref #${property.id}, ${rentTextForWa})?`
  );

  const nextSlide = () => {
    setSlideDirection(1);
    setLightboxZoomed(false);
    setActiveSlide((prev) => (prev + 1) % gallery.length);
  };
  const prevSlide = () => {
    setSlideDirection(-1);
    setLightboxZoomed(false);
    setActiveSlide((prev) => (prev - 1 + gallery.length) % gallery.length);
  };
  const selectSlide = (idx: number) => {
    setSlideDirection(idx >= activeSlide ? 1 : -1);
    setActiveSlide(idx);
  };

  // Pick a distinct gallery photo per floor elevation tier for smooth crossfade
  const floorPreviewImage =
    floorLevel === 'low'
      ? gallery[Math.min(1, gallery.length - 1)]
      : floorLevel === 'mid'
      ? gallery[Math.min(2, gallery.length - 1)]
      : gallery[0];

  // Interactive Mumbai Move-In Cost Calculator math
  const effectiveMonthlyRent = property.rent > 0 ? property.rent : customRentLakhs;
  const depositLakhs = effectiveMonthlyRent * depositMonths;
  // Maharashtra Leave & License: 0.25% of (total rent + 10% notional interest on deposit p.a.)
  const totalLeaseRentLakhs = effectiveMonthlyRent * leaseTermMonths;
  const notionalInterestLakhs = depositLakhs * 0.1 * (leaseTermMonths / 12);
  const stampDutyOnlyLakhs = (totalLeaseRentLakhs + notionalInterestLakhs) * 0.0025;
  const registrationFeeLakhs = 0.01; // ₹1,000 urban municipal registration fee
  const dhcHandlingLakhs = 0.005; // ₹500 approx. biometric / e-registration handling
  const stampDutyTotalLakhs = stampDutyOnlyLakhs + registrationFeeLakhs + dhcHandlingLakhs;
  const brokerageLakhs = includeBrokerage ? effectiveMonthlyRent : 0;
  const totalMoveInLakhs = effectiveMonthlyRent + depositLakhs + brokerageLakhs + stampDutyTotalLakhs;

  const activeFloorView = intel.floorViews[floorLevel];

  const handleWatchTour = () => {
    if (videoList.length > 0) {
      const el = document.getElementById('property-video-tours');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setTourModalOpen(true);
    }
  };

  return (
    <motion.main
      key={property.id}
      initial={{ opacity: 0, scale: 0.985, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-alabaster pb-28 pt-26 sm:pb-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-charcoal cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Listings
          </button>

          {onToggleSave && (
            <button
              type="button"
              disabled={compareDisabled && !saved}
              onClick={() => onToggleSave(property.id)}
              aria-pressed={saved}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium ${
                saved
                  ? 'border-charcoal bg-charcoal text-white cursor-pointer'
                  : compareDisabled
                  ? 'border-hairline bg-stone-subtle text-muted cursor-not-allowed'
                  : 'border-hairline bg-surface text-charcoal hover:border-bronze hover:text-bronze cursor-pointer'
              }`}
            >
              <Heart className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved to Shortlist' : compareDisabled ? 'Compare Full (Max 3)' : 'Save & Compare'}
            </button>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-7"
        >
          <div>
            <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted tabular-nums">
              <span>Ref #{property.id}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-charcoal">{intel.availabilityLabel}</span>
              {property.tenantNotes && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{property.tenantNotes}</span>
                </>
              )}
            </p>
            <h1 className="mt-2 font-heading text-4xl font-medium tracking-tight text-charcoal sm:text-5xl">
              {property.title}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="h-4 w-4 shrink-0 text-bronze" />
              {property.location}
            </p>
          </div>

          <div className="text-left sm:text-right tabular-nums">
            <p className="text-xs text-muted">Monthly Rent</p>
            <p className="mt-1 font-sans text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
              {rentDisplay.primary}
              {rentDisplay.showPerMonth && (
                <span className="ml-1 text-sm font-normal text-muted">/ mo</span>
              )}
            </p>
            <p className="mt-0.5 font-sans text-xs text-muted">
              {property.rent > 0
                ? `${formatRentUsd(property.rent)} / mo est. (corporate reference)`
                : 'Exact lease terms shared privately on inquiry'}
            </p>
          </div>
        </motion.div>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {/* Multi-Photo Editorial Gallery + Watch 30s Tour button */}
            <div className="space-y-3">
              <div className="group relative overflow-hidden rounded-2xl border border-hairline bg-espresso-dark">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="block w-full text-left cursor-zoom-in"
                  aria-label="Open full-screen photograph"
                >
                  <AnimatePresence mode="wait" custom={slideDirection}>
                    <motion.img
                      key={`${property.id}-${activeSlide}`}
                      custom={slideDirection}
                      src={photoSrc}
                      alt={`${property.title} view ${activeSlide + 1}`}
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0, x: slideDirection > 0 ? 24 : -24, scale: 1.03, filter: 'blur(3px)' }}
                      animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, x: slideDirection > 0 ? -24 : 24, filter: 'blur(3px)' }}
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      className="aspect-[16/10] w-full object-cover will-change-transform"
                    />
                  </AnimatePresence>
                </button>

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        prevSlide();
                      }}
                      aria-label="Previous photo"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-espresso-dark/65 text-white backdrop-blur-sm hover:bg-bronze cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        nextSlide();
                      }}
                      aria-label="Next photo"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-espresso-dark/65 text-white backdrop-blur-sm hover:bg-bronze cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleWatchTour}
                    className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-medium text-charcoal shadow-sm backdrop-blur-sm hover:bg-bronze hover:text-white cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Watch 30s Tour
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-espresso-dark/75 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm hover:bg-espresso-dark cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Fullscreen
                  </button>
                </div>
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
                  {gallery.map((src, idx) => {
                    const active = idx === activeSlide;
                    return (
                      <button
                        key={`${src.slice(0, 24)}-${idx}`}
                        type="button"
                        onClick={() => selectSlide(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className={`relative overflow-hidden rounded-lg transition-opacity cursor-pointer ${
                          active ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={src}
                          alt={`${property.title} thumbnail ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full object-cover"
                        />
                        {active ? (
                          <motion.span
                            layoutId="active-gallery-thumb"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="pointer-events-none absolute inset-0 rounded-lg border-2 border-bronze ring-1 ring-inset ring-bronze/40"
                          />
                        ) : (
                          <span className="pointer-events-none absolute inset-0 rounded-lg border border-hairline" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Key Specs Strip (crisp sans-serif tabular-nums) */}
            <div className="grid grid-cols-2 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="p-5">
                <p className="text-xs text-muted">Configuration</p>
                <p className="mt-1 font-sans text-lg font-semibold text-charcoal tabular-nums">{property.bhk}</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-muted">Carpet Area</p>
                <p className="mt-1 font-sans text-lg font-semibold text-charcoal tabular-nums">
                  {property.carpet}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-muted">Deposit</p>
                <p className="mt-1 font-sans text-lg font-semibold text-charcoal tabular-nums">
                  {property.deposit}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-muted">Furnishing</p>
                <p className="mt-1 font-sans text-lg font-semibold text-charcoal">
                  {property.furnishing}
                </p>
              </div>
            </div>

            {/* Quiet Zone & Monsoon-Ready Row */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-hairline bg-surface px-5 py-4">
                <VolumeX className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                <div>
                  <p className="text-[11px] font-medium text-muted">Quiet Zone Profile</p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal">{intel.quietBadge}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-hairline bg-surface px-5 py-4">
                <Umbrella className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                <div>
                  <p className="text-[11px] font-medium text-muted">Monsoon-Ready Access</p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal">{intel.monsoonBadge}</p>
                </div>
              </div>
            </div>

            {/* Building DNA Snapshot */}
            <section className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-4">
                <h2 className="font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                  Building DNA Snapshot
                </h2>
                <span className="text-xs text-muted">{intel.buildingDna.towerType}</span>
              </div>

              <div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted">Total Floors</p>
                  <p className="mt-1 font-sans text-sm font-medium text-charcoal tabular-nums">
                    {intel.buildingDna.totalFloors}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Privacy &amp; Density</p>
                  <p className="mt-1 font-sans text-sm font-medium text-charcoal tabular-nums">
                    {intel.buildingDna.flatsPerFloor}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Typical Tenant Vibe</p>
                  <p className="mt-1 font-sans text-sm font-medium text-charcoal">
                    {intel.buildingDna.tenantVibe}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Allocated Parking</p>
                  <p className="mt-1 font-sans text-sm font-medium text-charcoal tabular-nums">
                    {intel.parkingLabel}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Guest Parking</p>
                  <p className="mt-1 font-sans text-sm font-medium text-charcoal">
                    {intel.buildingDna.guestParking}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">EV Charging</p>
                  <p className="mt-1 font-sans text-sm font-medium text-charcoal">
                    {intel.buildingDna.evStatus}
                  </p>
                </div>
              </div>
            </section>

            {/* Interactive Floor-Level View Selector & Sunlight / Vastu Compass */}
            <section className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
              <div className="grid gap-8 md:grid-cols-12 md:items-center">
                <div className="md:col-span-7">
                  <h2 className="font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                    Floor Elevation &amp; Horizon Views
                  </h2>
                  <p className="mt-1 text-xs font-light text-muted">
                    Toggle elevation tiers to preview typical South Mumbai sightlines from this tower.
                  </p>

                  <div
                    role="tablist"
                    aria-label="Floor elevation selector"
                    className="mt-5 inline-flex flex-wrap gap-1.5 rounded-full border border-hairline bg-alabaster p-1"
                  >
                    {(['low', 'mid', 'high'] as FloorLevel[]).map((level) => {
                      const active = floorLevel === level;
                      return (
                        <button
                          key={level}
                          role="tab"
                          type="button"
                          aria-selected={active}
                          onClick={() => setFloorLevel(level)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-forest text-white'
                              : 'text-muted hover:text-charcoal'
                          }`}
                        >
                          {intel.floorViews[level].label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 overflow-hidden rounded-xl border border-hairline bg-stone-subtle">
                    <div className="relative aspect-[16/9] w-full overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={`floor-${floorLevel}`}
                          src={floorPreviewImage}
                          alt={`${property.title} — ${activeFloorView.label} view`}
                          referrerPolicy="no-referrer"
                          initial={{ opacity: 0, scale: 1.04, filter: 'blur(3px)' }}
                          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, scale: 0.99 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute inset-0 h-full w-full object-cover will-change-transform"
                        />
                      </AnimatePresence>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso-dark/78 via-espresso-dark/25 to-transparent px-4 pb-3 pt-10 text-white">
                        <p className="text-xs font-medium text-bronze-soft">
                          {activeFloorView.viewTag}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-1">
                    <p className="text-sm font-light leading-relaxed text-charcoal/85">
                      {activeFloorView.note}
                    </p>
                  </div>
                </div>

                {/* Minimal SVG Sunlight & Vastu Compass */}
                <div className="flex flex-col items-center border-t border-hairline pt-6 text-center md:col-span-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                  <div className="relative flex h-28 w-28 items-center justify-center">
                    <svg
                      viewBox="0 0 120 120"
                      className="h-28 w-28 text-hairline"
                      aria-hidden="true"
                    >
                      <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="1" />
                      <circle cx="60" cy="60" r="38" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
                      <text x="60" y="18" textAnchor="middle" fill="#736a63" fontSize="9" fontFamily="Plus Jakarta Sans">N</text>
                      <text x="60" y="109" textAnchor="middle" fill="#736a63" fontSize="9" fontFamily="Plus Jakarta Sans">S</text>
                      <text x="106" y="63" textAnchor="middle" fill="#736a63" fontSize="9" fontFamily="Plus Jakarta Sans">E</text>
                      <text x="14" y="63" textAnchor="middle" fill="#736a63" fontSize="9" fontFamily="Plus Jakarta Sans">W</text>
                      <g transform={`rotate(${intel.compass.angleDeg} 60 60)`}>
                        <line x1="60" y1="60" x2="60" y2="24" stroke="#8c6b4a" strokeWidth="2.5" strokeLinecap="round" />
                        <circle cx="60" cy="24" r="3.5" fill="#8c6b4a" />
                        <circle cx="60" cy="60" r="4" fill="#231f1d" />
                      </g>
                    </svg>
                  </div>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-charcoal">
                    <Compass className="h-3.5 w-3.5 text-bronze" />
                    {intel.compass.entryDirection}
                  </p>
                  <p className="mt-1 text-xs font-light text-muted">
                    {intel.compass.sunlight}
                  </p>
                  <p className="text-[11px] font-light text-muted">
                    {intel.compass.ventilation}
                  </p>
                </div>
              </div>
            </section>

            {/* Commute & Lifestyle Tags */}
            <section className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <CarFront className="h-4.5 w-4.5 text-bronze" />
                <h2 className="font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                  Commute &amp; Neighbourhood Rhythm
                </h2>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {intel.commuteTags.map((item) => (
                  <div key={item.destination} className="border-t border-hairline pt-3">
                    <p className="font-sans text-lg font-semibold text-charcoal tabular-nums">
                      {item.time}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{item.destination}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 border-t border-hairline pt-4 text-xs font-light text-muted">
                Nearby essentials: <span className="text-charcoal">{intel.nearbyEssentials}</span>
              </p>
            </section>

            {/* Video Walkthrough Tours (if uploaded) */}
            {videoList.length > 0 && (
              <div id="property-video-tours" className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
                <h2 className="flex items-center gap-2 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                  <Video className="h-5 w-5 text-bronze" />
                  Video Walkthrough{videoList.length > 1 ? 's' : ''}
                </h2>
                <p className="mt-1 text-xs font-light text-muted">
                  Watch the residence tour before scheduling your private visit.
                </p>
                <div className="mt-5 grid gap-5">
                  {videoList.map((src, idx) => (
                    <PropertyVideoPlayer
                      key={`${src.slice(0, 30)}-${idx}`}
                      src={src}
                      title={`${property.title} walkthrough ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Mumbai Move-In Cost Calculator */}
            <section className="overflow-hidden rounded-2xl border border-hairline bg-surface">
              <button
                type="button"
                onClick={() => setCostExpanded((prev) => !prev)}
                aria-expanded={costExpanded}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left hover:bg-alabaster/60 cursor-pointer sm:px-8"
              >
                <div>
                  <h2 className="font-heading text-2xl font-medium text-charcoal">
                    Mumbai Move-In Cost Calculator
                  </h2>
                  <p className="mt-0.5 text-xs font-light text-muted">
                    Estimated upfront total ({depositMonths} mo deposit, {leaseTermMonths} mo L&amp;L):{' '}
                    <span className="font-sans font-semibold text-charcoal tabular-nums">
                      {formatLakhsCurrency(totalMoveInLakhs)}
                    </span>
                  </p>
                </div>
                {costExpanded ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-muted" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-muted" />
                )}
              </button>

              {costExpanded && (
                <div className="border-t border-hairline px-6 pb-6 pt-5 sm:px-8">
                  <div className="mb-6 grid gap-5 rounded-xl border border-hairline/80 bg-alabaster/60 p-4 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor="move-in-deposit-slider" className="font-medium text-charcoal">
                          Security Deposit
                        </label>
                        <span className="font-sans font-semibold text-bronze tabular-nums">
                          {depositMonths} Months
                        </span>
                      </div>
                      <input
                        id="move-in-deposit-slider"
                        type="range"
                        min={3}
                        max={6}
                        step={1}
                        value={depositMonths}
                        onChange={(e) => setDepositMonths(Number(e.target.value))}
                        className="luxury-slider mt-3 w-full"
                      />
                      <div className="mt-2 flex justify-between gap-1.5">
                        {[3, 4, 5, 6].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setDepositMonths(m)}
                            className={`flex-1 rounded-md border py-1 text-[11px] font-medium tabular-nums cursor-pointer transition-colors ${
                              depositMonths === m
                                ? 'border-charcoal bg-charcoal text-white'
                                : 'border-hairline bg-surface text-muted hover:border-bronze hover:text-charcoal'
                            }`}
                          >
                            {m}m
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-charcoal">Leave &amp; License Tenure</p>
                        <div className="mt-2 flex gap-1.5">
                          {([11, 24, 36] as const).map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => setLeaseTermMonths(term)}
                              className={`flex-1 rounded-md border py-1.5 text-[11px] font-medium tabular-nums cursor-pointer transition-colors ${
                                leaseTermMonths === term
                                  ? 'border-charcoal bg-charcoal text-white'
                                  : 'border-hairline bg-surface text-muted hover:border-bronze hover:text-charcoal'
                              }`}
                            >
                              {term} mo
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs text-charcoal cursor-pointer">
                        <input
                          type="checkbox"
                          checked={includeBrokerage}
                          onChange={(e) => setIncludeBrokerage(e.target.checked)}
                          className="accent-forest cursor-pointer"
                        />
                        Include Standard Brokerage (1 month rent)
                      </label>
                    </div>

                    {property.rent <= 0 && (
                      <div className="border-t border-hairline/80 pt-3 sm:col-span-2">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor="custom-rent-estimate" className="font-medium text-charcoal">
                            Estimate using sample monthly rent
                          </label>
                          <span className="font-sans font-semibold text-charcoal tabular-nums">
                            {formatLakhsCurrency(customRentLakhs)} / mo
                          </span>
                        </div>
                        <input
                          id="custom-rent-estimate"
                          type="range"
                          min={1}
                          max={25}
                          step={0.5}
                          value={customRentLakhs}
                          onChange={(e) => setCustomRentLakhs(Number(e.target.value))}
                          className="luxury-slider mt-2 w-full"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 text-sm tabular-nums">
                    <div className="flex items-center justify-between">
                      <span className="text-muted">First Month&apos;s Rent</span>
                      <span className="font-medium text-charcoal">{formatLakhsCurrency(effectiveMonthlyRent)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Refundable Security Deposit ({depositMonths} months)</span>
                      <span className="font-medium text-charcoal">{formatLakhsCurrency(depositLakhs)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Brokerage (1 month)</span>
                      <span className="font-medium text-charcoal">{formatLakhsCurrency(brokerageLakhs)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted">MH Leave &amp; License Stamp Duty (0.25% est.)</span>
                      <span className="font-medium text-charcoal">{formatLakhsCurrency(stampDutyOnlyLakhs)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Registration &amp; Biometric Handling (est.)</span>
                      <span className="font-medium text-charcoal">
                        {formatLakhsCurrency(registrationFeeLakhs + dhcHandlingLakhs)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-hairline pt-3.5 text-base">
                      <span className="font-medium text-charcoal">Estimated Total Move-In Cost</span>
                      <span className="font-sans text-xl font-semibold text-charcoal">
                        {formatLakhsCurrency(totalMoveInLakhs)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-[11px] font-light text-muted">
                    Calculated using Maharashtra Leave &amp; License formula (0.25% on total rent + 10% notional deposit interest, plus ₹1,000 registration &amp; ₹500 handling). Indicative only.
                  </p>
                </div>
              )}
            </section>

            {/* Residence Details */}
            <div className="divide-y divide-hairline rounded-xl border border-hairline bg-surface">
              {property.highlights.length > 0 && (
                <div className="p-6 sm:p-8">
                  <h2 className="flex items-center gap-2 font-heading text-2xl font-medium text-charcoal">
                    <Sparkles className="h-4.5 w-4.5 text-bronze" />
                    Highlights
                  </h2>
                  <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {property.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-charcoal/85">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-bronze" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {property.tenantPreferences.length > 0 && (
                <div className="p-6 sm:p-8">
                  <h2 className="flex items-center gap-2 font-heading text-2xl font-medium text-charcoal">
                    <ShieldCheck className="h-4.5 w-4.5 text-bronze" />
                    Tenant Preferences
                  </h2>
                  <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {property.tenantPreferences.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-charcoal/85">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-charcoal" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {property.furnitureInclusions.length > 0 && (
                <div className="p-6 sm:p-8">
                  <h2 className="flex items-center gap-2 font-heading text-2xl font-medium text-charcoal">
                    <Sofa className="h-4.5 w-4.5 text-bronze" />
                    Furniture &amp; Inclusions
                  </h2>
                  <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {property.furnitureInclusions.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-charcoal/85">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Dynamic Mortgage & Rental Deposit EMI Calculator */}
            <FinancialCalculator property={property} settings={settings} />
          </div>

          {/* Sticky Sidebar: One-Tap Viewing Slot Picker */}
          <aside className="rounded-2xl border border-hairline bg-surface p-6 lg:sticky lg:top-24 lg:col-span-4">
            <h2 className="font-heading text-2xl font-medium text-charcoal">Book a Private Viewing</h2>
            <p className="mt-1 text-sm text-muted">
              Choose a preferred slot to message Bhavin directly on WhatsApp.
            </p>

            <div className="mt-5">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-charcoal">
                <Clock className="h-3.5 w-3.5 text-bronze" />
                One-Tap Viewing Slots
              </p>
              <div className="grid grid-cols-2 gap-2">
                {VIEWING_SLOTS.map((slot) => {
                  const active = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-charcoal bg-charcoal text-white'
                          : 'border-hairline bg-alabaster text-charcoal hover:border-bronze'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <a
              href={slotWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-medium text-white hover:bg-forest-hover"
            >
              <MessageCircle className="h-4 w-4" />
              Book {selectedSlot} on WhatsApp
            </a>

            <a
              href={telHref}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-alabaster px-5 py-2.5 text-sm font-medium text-charcoal hover:border-bronze hover:text-bronze"
            >
              <Phone className="h-4 w-4" />
              Call {settings.phone}
            </a>

            <p className="mt-3 text-center text-[11px] font-light text-muted">
              Typically replies within 15 mins on WhatsApp
            </p>

            <div className="mt-5 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => setShowCallbackForm((prev) => !prev)}
                className="flex w-full items-center justify-between text-xs font-medium text-muted hover:text-charcoal cursor-pointer"
              >
                <span>Prefer to request a callback?</span>
                {showCallbackForm ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showCallbackForm && (
                <div className="mt-4">
                  <LeadForm
                    compact
                    source="Website Property Details"
                    propertyId={property.id}
                    defaultLocation={mapLocationToLeadOption(property.location)}
                    defaultConfig={mapBhkToConfigOption(property.bhk)}
                    defaultBudget={mapRentToBudgetOption(property.rent)}
                    defaultMessage={`Inquiring about ID: ${property.id} - ${property.title} (${property.bhk}) in ${property.location}`}
                    submitLabel="Request Callback"
                    onSubmitLead={(lead) => onSubmitLead({ ...lead, leadType: 'Property Inquiry' })}
                  />
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar — "Call" and "Book Viewing on WhatsApp" */}
      <div className="print-hide fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2.5 border-t border-hairline bg-alabaster/95 p-3 backdrop-blur-md lg:hidden">
        <a
          href={telHref}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-charcoal bg-surface px-4 py-3 text-xs font-medium text-charcoal"
        >
          <Phone className="h-4 w-4" />
          Call
        </a>
        <a
          href={slotWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-3 text-xs font-medium text-white"
        >
          <MessageCircle className="h-4 w-4" />
          Book Viewing on WhatsApp
        </a>
      </div>

      {/* 30s Tour Placeholder Modal (when no uploaded video yet) */}
      <AnimatePresence>
        {tourModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTourModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-dark/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="30 second video tour"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-hairline bg-surface shadow-2xl"
            >
              <div className="relative aspect-video bg-espresso-dark">
                <img
                  src={photoSrc}
                  alt={property.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                  <span className="reel-play-ring inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/15 backdrop-blur-sm">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                  <p className="mt-3 font-heading text-2xl font-normal">
                    30s Private Walkthrough
                  </p>
                  <p className="mt-1 text-xs font-light text-white/80">
                    Unedited phone walkthrough available on WhatsApp for verified tenants.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTourModalOpen(false)}
                  aria-label="Close tour preview"
                  className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-espresso-dark/70 text-white hover:bg-bronze cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-6 text-center">
                <a
                  href={tourRequestWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-medium text-white hover:bg-forest-hover"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send Me the 30s Tour on WhatsApp
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Lightbox with Gallery Navigation */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-dark/94 p-4 backdrop-blur-sm sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${property.title} full photograph`}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen image"
              className="absolute right-6 top-6 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white hover:border-bronze-soft hover:text-bronze-soft cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prevSlide();
                  }}
                  aria-label="Previous photo"
                  className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-espresso-dark/50 text-white hover:border-bronze-soft hover:text-bronze-soft sm:left-8 cursor-pointer"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    nextSlide();
                  }}
                  aria-label="Next photo"
                  className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-espresso-dark/50 text-white hover:border-bronze-soft hover:text-bronze-soft sm:right-8 cursor-pointer"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <div className="flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence mode="wait" custom={slideDirection}>
                <motion.img
                  key={`lb-${activeSlide}`}
                  custom={slideDirection}
                  initial={{ opacity: 0, x: slideDirection > 0 ? 28 : -28, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: lightboxZoomed ? 1.75 : 1 }}
                  exit={{ opacity: 0, x: slideDirection > 0 ? -28 : 28, scale: 0.96 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxZoomed((z) => !z)}
                  src={photoSrc}
                  alt={`${property.title} photo ${activeSlide + 1}`}
                  referrerPolicy="no-referrer"
                  className={`max-h-[82vh] max-w-[90vw] rounded-xl object-contain shadow-2xl will-change-transform ${
                    lightboxZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                />
              </AnimatePresence>
              <p className="text-xs text-white/70">
                {property.title} · {lightboxZoomed ? 'Click to reset zoom' : 'Click photo to zoom'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}
