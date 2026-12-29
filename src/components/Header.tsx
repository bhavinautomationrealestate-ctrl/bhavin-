import { useEffect, useState } from 'react';
import { Instagram, Menu, MessageCircle, X } from 'lucide-react';
import type { AppRoute, SiteSettings } from '../types';
import { buildWhatsAppUrl } from '../utils/format';
import { resolveSiteCopy } from '../data/siteDefaults';

interface HeaderProps {
  settings: SiteSettings;
  route: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Header({ settings, route, onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isOverlay = route.view === 'home' && !scrolled && !mobileOpen;

  const copy = resolveSiteCopy(settings);
  const waHref = buildWhatsAppUrl(settings.whatsapp, copy.whatsappGreeting);

  const navClick = (target: AppRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(target, sectionId);
  };

  const navItems = [
    { label: 'Home', active: route.view === 'home', action: () => navClick({ view: 'home' }, 'home') },
    { label: 'Listings', active: route.view === 'property', action: () => navClick({ view: 'home' }, 'listings') },
    { label: 'Matchmaker', active: false, action: () => navClick({ view: 'home' }, 'matchmaker') },
    { label: 'Advisory', active: false, action: () => navClick({ view: 'home' }, 'about') },
    { label: 'Journal', active: route.view === 'blog' || route.view === 'blog-post', action: () => navClick({ view: 'blog' }) },
    { label: 'Contact', active: false, action: () => navClick({ view: 'home' }, 'contact') },
  ];

  return (
    <header
      className={`print-hide fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isOverlay
          ? 'border-b border-white/15 bg-transparent text-white'
          : 'border-b border-hairline bg-alabaster/90 text-charcoal backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => navClick({ view: 'home' }, 'home')}
          className={`shrink-0 whitespace-nowrap font-heading text-2xl font-medium tracking-tight cursor-pointer ${
            isOverlay ? 'text-white hover:text-bronze-soft' : 'text-charcoal hover:text-bronze'
          }`}
        >
          {settings.businessName}
        </button>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className={`editorial-link shrink-0 whitespace-nowrap pb-1 text-sm cursor-pointer ${
                isOverlay
                  ? item.active
                    ? 'font-medium text-white'
                    : 'font-light text-white/85 hover:text-white'
                  : item.active
                    ? 'font-medium text-charcoal'
                    : 'font-normal text-muted hover:text-charcoal'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <a
            href={copy.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow Bhavin Real Estate on Instagram"
            title="Follow on Instagram"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
              isOverlay
                ? 'border-white/30 text-white hover:border-bronze-soft hover:bg-bronze-soft hover:text-espresso-dark'
                : 'border-hairline text-charcoal hover:border-bronze hover:bg-bronze hover:text-white'
            }`}
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium ${
              isOverlay
                ? 'bg-white text-espresso-dark hover:bg-bronze-soft hover:text-espresso-dark'
                : 'bg-forest text-white hover:bg-forest-hover'
            }`}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border lg:hidden cursor-pointer ${
            isOverlay
              ? 'border-white/30 text-white hover:bg-white/10'
              : 'border-hairline text-charcoal hover:bg-stone-subtle'
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-hairline bg-alabaster px-5 pb-6 pt-2 text-charcoal lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col divide-y divide-hairline">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="py-3.5 text-left text-base font-normal text-charcoal hover:text-bronze cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <a
              href={copy.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-white px-4 py-3 text-sm font-medium text-charcoal hover:border-bronze hover:text-bronze"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              Instagram
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-4 py-3 text-sm font-medium text-white hover:bg-forest-hover"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
