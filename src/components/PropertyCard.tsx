import { ArrowRight, Heart } from 'lucide-react';
import type { Property } from '../types';
import { formatRent, formatRentUsd } from '../utils/format';
import { getPropertyIntelligence } from '../utils/propertyIntel';
import { PropertyVisual } from './PropertyVisual';

interface PropertyCardProps {
  property: Property;
  leaseMode?: 'resident' | 'corporate';
  saved?: boolean;
  compareDisabled?: boolean;
  eager?: boolean;
  onToggleSave?: (id: string) => void;
  onOpen: (id: string) => void;
}

export function PropertyCard({
  property,
  leaseMode = 'resident',
  saved = false,
  compareDisabled = false,
  eager = false,
  onToggleSave,
  onOpen,
}: PropertyCardProps) {
  const shortLocation = property.location.replace(/, South Mumbai$/i, '');
  const intel = getPropertyIntelligence(property);

  const pulseDotColor =
    intel.availabilityTone === 'ready'
      ? 'bg-emerald-700'
      : intel.availabilityTone === 'soon'
      ? 'bg-bronze'
      : 'bg-amber-700';

  const modeHighlight =
    leaseMode === 'corporate'
      ? intel.corporateEligible
        ? 'Company Lease · GST Ready'
        : 'Long-Lease Available'
      : intel.vaastuCompliant
      ? 'Vaastu · Family Friendly'
      : intel.petFriendly
      ? 'Pet Friendly'
      : 'Verified Residence';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg bg-surface shadow-[0_4px_20px_rgba(35,31,29,0.045)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(35,31,29,0.11)]">
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpen(property.id)}
          className="relative block w-full text-left cursor-pointer"
          aria-label={`View details for ${property.title}`}
        >
          <PropertyVisual
            id={property.id}
            title={property.title}
            location={property.location}
            category={property.category}
            bhk={property.bhk}
            image={property.image}
            aspectClass="aspect-[4/3]"
            showBhkBadge
            showCinemaOverlay
            eager={eager}
          />
        </button>

        {onToggleSave && (
          <button
            type="button"
            disabled={compareDisabled && !saved}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(property.id);
            }}
            aria-label={
              saved
                ? `Remove ${property.title} from shortlist compare`
                : compareDisabled
                ? 'Shortlist compare limit reached (max 3)'
                : `Compare ${property.title}`
            }
            aria-pressed={saved}
            title={compareDisabled && !saved ? 'Max 3 properties to compare' : 'Add to Compare'}
            className={`absolute right-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm transition-colors ${
              saved
                ? 'bg-charcoal text-white cursor-pointer'
                : compareDisabled
                ? 'bg-white/70 text-muted cursor-not-allowed'
                : 'bg-white/92 text-charcoal hover:bg-charcoal hover:text-white cursor-pointer'
            }`}
          >
            <Heart className="h-3 w-3" fill={saved ? 'currentColor' : 'none'} />
            <span className="whitespace-nowrap">{saved ? 'Saved' : 'Compare'}</span>
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        {/* Live Availability Pulse (real status label) & concise verified tags */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
            <span className={`h-1.5 w-1.5 rounded-full ${pulseDotColor}`} aria-hidden="true" />
            {intel.availabilityLabel}
          </span>
          <span className="text-muted">
            {intel.verifiedTags.join(' · ')}
          </span>
        </div>

        {/* Building Name in Serif */}
        <h3 className="mt-2.5 font-heading text-2xl font-medium leading-snug text-charcoal">
          <button
            type="button"
            onClick={() => onOpen(property.id)}
            className="editorial-link editorial-link-parent text-left hover:text-bronze cursor-pointer"
          >
            {property.title}
          </button>
        </h3>
        <p className="mt-0.5 text-sm text-muted">{shortLocation}</p>

        {/* Dual-mode contextual subtle note (unboxed) */}
        <p className="mt-2.5 text-xs font-light text-bronze">
          {modeHighlight}
        </p>

        {/* Prominent Rent & Carpet Area — crisp sans-serif tabular-nums */}
        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-between gap-3 border-t border-hairline pt-4">
            <div className="tabular-nums">
              <p className="font-sans text-xl font-semibold tracking-tight text-charcoal">
                {formatRent(property.rent)}
                <span className="ml-1 text-xs font-normal text-muted">/ mo</span>
              </p>
              {leaseMode === 'corporate' && (
                <p className="mt-0.5 font-sans text-xs font-normal text-muted">
                  {formatRentUsd(property.rent)} / mo est.
                </p>
              )}
            </div>
            <p className="font-sans text-xs font-medium text-muted tabular-nums">
              {property.carpet}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpen(property.id)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-bronze cursor-pointer"
            >
              View Details
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
            <span className="font-sans text-[11px] text-muted tabular-nums">
              {property.furnishing}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
