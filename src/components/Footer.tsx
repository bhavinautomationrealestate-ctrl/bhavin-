import { Instagram } from 'lucide-react';
import type { AppRoute, SiteSettings } from '../types';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, sanitizePhone } from '../utils/format';

// Swap this custom display email if you prefer settings.email (e.g. bhavinautomationrealestate@gmail.com)
const FOOTER_DISPLAY_EMAIL = 'hello@bhavinrealestate.in';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const telHref = `tel:+${sanitizePhone(settings.phone) || '919137848224'}`;

  return (
    <footer className="print-hide linen-grain bg-espresso-dark text-alabaster">
      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Column 1: Brand + MahaRERA ID */}
          <div className="md:col-span-5">
            <h3 className="font-heading text-3xl font-medium text-white">
              {settings.businessName}
            </h3>
            <p className="mt-3 max-w-sm text-sm font-light leading-relaxed text-white/65">
              Curated luxury rental brokerage serving South &amp; Central Mumbai with verified inventory and direct landlord access.
            </p>
            <p className="mt-5 font-sans text-xs text-bronze-soft tabular-nums">
              MahaRERA ID: {settings.reraId}
            </p>
          </div>

          {/* Column 2: Quick Links (including discrete Admin CMS link) */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-medium tracking-wide text-white/45">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'home' }, 'home')}
                  className="hover:text-bronze-soft cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'home' }, 'listings')}
                  className="hover:text-bronze-soft cursor-pointer"
                >
                  Listings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'home' }, 'matchmaker')}
                  className="hover:text-bronze-soft cursor-pointer"
                >
                  Matchmaker
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'home' }, 'about')}
                  className="hover:text-bronze-soft cursor-pointer"
                >
                  Advisory
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'blog' })}
                  className="hover:text-bronze-soft cursor-pointer"
                >
                  Journal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'admin' })}
                  className="text-white/40 hover:text-white cursor-pointer"
                >
                  Admin CMS
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-medium tracking-wide text-white/45">
              Contact
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <a href={telHref} className="font-sans tabular-nums hover:text-bronze-soft">
                  {settings.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${FOOTER_DISPLAY_EMAIL}`}
                  className="break-all hover:text-bronze-soft"
                >
                  {FOOTER_DISPLAY_EMAIL}
                </a>
              </li>
              <li>
                <a
                  href={settings.domain}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-bronze-soft"
                >
                  {settings.domain.replace(/^https?:\/\//, '')}
                </a>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-bronze-soft"
                >
                  <Instagram className="h-3.5 w-3.5 text-bronze-soft" aria-hidden="true" />
                  <span>{INSTAGRAM_HANDLE}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/45">
          <span className="font-sans tabular-nums">&copy; 2026 {settings.businessName}. All rights reserved.</span>
          <span>Worli · Mahalaxmi · Prabhadevi · Byculla · Lower Parel · Colaba</span>
        </div>
      </div>
    </footer>
  );
}
