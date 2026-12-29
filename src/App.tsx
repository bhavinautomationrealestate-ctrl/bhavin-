import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, CheckCircle2, Download, Heart, Instagram, Lock, MessageCircle, Scale, X } from 'lucide-react';
import type {
  AppRoute,
  BlogPost,
  ClosedMandate,
  Lead,
  LeadStatus,
  Property,
  PropertyCategory,
  SiteBackupData,
  SiteSettings,
  Testimonial,
} from './types';
import { loadSavedIds, saveSavedIds } from './utils/storage';
import { cmsRepository } from './services/cmsRepository';
import { buildWhatsAppUrl, formatDateLong, sanitizePhone } from './utils/format';
import { getPropertyIntelligence } from './utils/propertyIntel';
import { resolveSiteCopy } from './data/siteDefaults';
import { Header } from './components/Header';
import { CinematicHero } from './components/CinematicHero';
import { SignatureShowcase } from './components/SignatureShowcase';
import { ReelsShowcase } from './components/ReelsShowcase';
import { NeighborhoodGuide } from './components/NeighborhoodGuide';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetailView } from './components/PropertyDetailView';
import { RhythmMatchmaker } from './components/RhythmMatchmaker';
import { LandlordFunnelModal, LandlordFunnelSection } from './components/LandlordFunnel';
import { RecentlyLeasedStrip } from './components/RecentlyLeasedStrip';
import { MatchmakerSection } from './components/MatchmakerSection';
import { BlogListView, BlogPostView } from './components/BlogViews';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { ShortlistDrawer } from './components/ShortlistDrawer';
import { CompareModal } from './components/CompareModal';
import { PrivateLookbookModal } from './components/PrivateLookbookModal';
import { AIConciergeDrawer } from './components/AIConciergeDrawer';

type FilterValue = 'all' | PropertyCategory;
type SortValue = 'curated' | 'rent-asc' | 'rent-desc' | 'area-desc';
type LeaseMode = 'resident' | 'corporate';
type BudgetBandFilter = 'all' | '0-2' | '2-4' | '4-8' | '8+';
type FurnishingFilter = 'all' | 'Bare Shell' | 'Semi-Furnished' | 'Furnished';

const FILTER_TABS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: '1bhk', label: '1 BHK' },
  { value: '2bhk', label: '2 BHK' },
  { value: '3bhk', label: '3 BHK' },
  { value: '4bhk', label: '4+ BHK' },
];

const INITIAL_VISIBLE_COUNT = 6;
const MAX_COMPARE_COUNT = 3;

function parseCarpetArea(carpet: string): number {
  const num = parseFloat(carpet.replace(/,/g, '').match(/[\d.]+/)?.[0] || '0');
  return Number.isFinite(num) ? num : 0;
}

function isAdminPortalUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.replace(/\/+$/, '');
  return path === '/admin-portal' || hash === '#/admin-portal';
}

function getInitialRoute(): AppRoute {
  if (isAdminPortalUrl()) {
    return { view: 'admin-portal' };
  }
  return { view: 'home' };
}

export default function App() {
  const [initialCms] = useState(() => cmsRepository.loadAll());
  const [properties, setProperties] = useState<Property[]>(initialCms.properties);
  const [blogs, setBlogs] = useState<BlogPost[]>(initialCms.blogs);
  const [leads, setLeads] = useState<Lead[]>(initialCms.leads);
  const [settings, setSettings] = useState<SiteSettings>(initialCms.settings);
  const [closings, setClosings] = useState<ClosedMandate[]>(initialCms.closings);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialCms.testimonials);
  const [authToken, setAuthToken] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedIds().slice(0, MAX_COMPARE_COUNT));
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [lookbookOpen, setLookbookOpen] = useState(false);
  const [aiConciergeOpen, setAiConciergeOpen] = useState(false);
  const [landlordModalOpen, setLandlordModalOpen] = useState(false);
  const [privateModalOpen, setPrivateModalOpen] = useState(false);
  const [privateName, setPrivateName] = useState('');
  const [privatePhone, setPrivatePhone] = useState('');
  const [privatePref, setPrivatePref] = useState('');
  const [privateSaved, setPrivateSaved] = useState(false);

  const [route, setRoute] = useState<AppRoute>(() => getInitialRoute());
  const [leaseMode, setLeaseMode] = useState<LeaseMode>('resident');
  const [filter, setFilter] = useState<FilterValue>('all');
  const [localityFilter, setLocalityFilter] = useState<string>('all');
  const [neighborhoodFilter, setNeighborhoodFilter] = useState<string | null>(null);
  const [maxRentFilter, setMaxRentFilter] = useState<string>('all');
  const [budgetBandFilter, setBudgetBandFilter] = useState<BudgetBandFilter>('all');
  const [furnishingFilter, setFurnishingFilter] = useState<FurnishingFilter>('all');
  const [seaViewOnly, setSeaViewOnly] = useState(false);
  const [petFriendlyOnly, setPetFriendlyOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortValue>('curated');
  const [showAllListings, setShowAllListings] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    cmsRepository.saveProperties(properties);
  }, [properties]);

  useEffect(() => {
    cmsRepository.saveBlogs(blogs);
  }, [blogs]);

  useEffect(() => {
    cmsRepository.saveLeads(leads);
  }, [leads]);

  useEffect(() => {
    cmsRepository.saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    cmsRepository.saveClosings(closings);
  }, [closings]);

  useEffect(() => {
    cmsRepository.saveTestimonials(testimonials);
  }, [testimonials]);

  useEffect(() => {
    saveSavedIds(savedIds);
  }, [savedIds]);

  useEffect(() => {
    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = route.view === 'admin-portal' ? 'noindex, nofollow' : 'index, follow';
  }, [route.view]);

  useEffect(() => {
    const syncRouteFromUrl = () => {
      if (isAdminPortalUrl()) {
        setRoute({ view: 'admin-portal' });
      } else {
        setRoute({ view: 'home' });
      }
    };
    window.addEventListener('popstate', syncRouteFromUrl);
    window.addEventListener('hashchange', syncRouteFromUrl);
    return () => {
      window.removeEventListener('popstate', syncRouteFromUrl);
      window.removeEventListener('hashchange', syncRouteFromUrl);
    };
  }, []);

  const navigate = (nextRoute: AppRoute, sectionId?: string) => {
    setRoute(nextRoute);
    const targetPath = nextRoute.view === 'admin-portal' ? '/admin-portal' : '/';
    if (window.location.pathname !== targetPath || (nextRoute.view !== 'admin-portal' && window.location.hash)) {
      window.history.pushState({}, '', targetPath);
    }

    if (sectionId && nextRoute.view === 'home') {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleSaveProperty = (id: string) => {
    setSavedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= MAX_COMPARE_COUNT) return prev;
      return [...prev, id];
    });
  };

  const handleSelectNeighborhood = (matchKey: string) => {
    setFilter('all');
    setLocalityFilter('all');
    setMaxRentFilter('all');
    setNeighborhoodFilter(matchKey);
    setShowAllListings(true);
    const el = document.getElementById('listings');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleQuickSearch = ({
    area,
    category,
    maxRent,
  }: {
    area: string;
    category: 'all' | PropertyCategory;
    maxRent: string;
  }) => {
    setNeighborhoodFilter(area === 'all' ? null : area);
    setLocalityFilter('all');
    setFilter(category);
    setMaxRentFilter(maxRent);
    setShowAllListings(true);
    const el = document.getElementById('listings');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmitLead = (input: Omit<Lead, 'id' | 'createdAt' | 'status'>) => {
    const newLead: Lead = {
      ...input,
      leadType: input.leadType || 'Curated Shortlist',
      internalNotes: input.internalNotes || '',
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'New',
    };
    setLeads((prev) => [newLead, ...prev]);
    if (cmsRepository.submitLeadRemote) {
      void cmsRepository.submitLeadRemote(newLead);
    }
  };

  const handleSaveProperty = (prop: Property) => {
    setProperties((prev) => {
      const idx = prev.findIndex((p) => p.id === prop.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = prop;
        return next;
      }
      return [prop, ...prev];
    });
  };

  const handleQuickUpdateProperty = (id: string, patch: Partial<Property>) => {
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const handleReorderProperty = (id: string, direction: 'up' | 'down') => {
    setProperties((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      if (idx < 0) return prev;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return next.map((item, i) => ({ ...item, sortOrder: i }));
    });
  };

  const handleDeleteProperty = (id: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== id));
    setSavedIds((prev) => prev.filter((savedId) => savedId !== id));
  };

  const handleToggleFeatured = (id: string) => {
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p))
    );
  };

  const handleSaveBlog = (post: BlogPost) => {
    setBlogs((prev) => {
      const idx = prev.findIndex((b) => b.id === post.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = post;
        return next;
      }
      return [post, ...prev];
    });
  };

  const handleDeleteBlog = (id: string) => {
    setBlogs((prev) => prev.filter((b) => b.id !== id));
  };

  const handleUpdateLeadStatus = (id: string, status: LeadStatus) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  const handleUpdateLeadNotes = (id: string, internalNotes: string) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, internalNotes } : l)));
  };

  const handleDeleteLead = (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const handleResetDefaults = () => {
    const snap = cmsRepository.resetDefaults();
    setProperties(snap.properties);
    setBlogs(snap.blogs);
    setSettings(snap.settings);
    setClosings(snap.closings);
    setTestimonials(snap.testimonials);
  };

  const handleImportBackup = (data: SiteBackupData) => {
    const snap = cmsRepository.importBackup(data);
    setProperties(snap.properties);
    setBlogs(snap.blogs);
    setLeads(snap.leads);
    setSettings(snap.settings);
    setClosings(snap.closings);
    setTestimonials(snap.testimonials);
  };

  const handleAdminLogout = () => {
    if (authToken) {
      void fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    setAuthToken('');
    setAdminEmail('');
  };

  const publishedProperties = useMemo(
    () => properties.filter((p) => p.published),
    [properties]
  );

  const availableProperties = useMemo(
    () =>
      publishedProperties.filter(
        (p) => p.availability !== 'Recently Leased' && p.availability !== 'Rented'
      ),
    [publishedProperties]
  );

  const recentlyLeasedProperties = useMemo(
    () =>
      publishedProperties.filter(
        (p) => p.availability === 'Recently Leased' || p.availability === 'Rented'
      ),
    [publishedProperties]
  );

  const savedProperties = useMemo(
    () => availableProperties.filter((p) => savedIds.includes(p.id)).slice(0, MAX_COMPARE_COUNT),
    [availableProperties, savedIds]
  );

  const localities = useMemo(() => {
    const set = new Set<string>();
    availableProperties.forEach((p) => {
      const short = p.location.replace(/, South Mumbai$/i, '').trim();
      if (short) set.add(short);
    });
    return Array.from(set).sort();
  }, [availableProperties]);

  const filteredProperties = useMemo(() => {
    const base = availableProperties.filter((p) => {
      if (filter !== 'all' && p.category !== filter) return false;
      if (neighborhoodFilter && !p.location.toLowerCase().includes(neighborhoodFilter)) return false;
      if (localityFilter !== 'all') {
        const short = p.location.replace(/, South Mumbai$/i, '').trim();
        if (short !== localityFilter) return false;
      }
      if (maxRentFilter !== 'all' && p.rent > parseFloat(maxRentFilter)) return false;
      if (budgetBandFilter !== 'all') {
        const r = p.rent;
        if (budgetBandFilter === '0-2' && (r <= 0 || r > 2)) return false;
        if (budgetBandFilter === '2-4' && (r < 2 || r > 4)) return false;
        if (budgetBandFilter === '4-8' && (r < 4 || r > 8)) return false;
        if (budgetBandFilter === '8+' && r > 0 && r < 8) return false;
      }
      if (furnishingFilter !== 'all' && p.furnishing !== furnishingFilter) return false;
      if (seaViewOnly || petFriendlyOnly) {
        const intel = getPropertyIntelligence(p);
        if (seaViewOnly && !intel.seaView) return false;
        if (petFriendlyOnly && !intel.petFriendly) return false;
      }
      return true;
    });

    if (sortBy === 'rent-asc') return [...base].sort((a, b) => (a.rent || 999) - (b.rent || 999));
    if (sortBy === 'rent-desc') return [...base].sort((a, b) => b.rent - a.rent);
    if (sortBy === 'area-desc')
      return [...base].sort((a, b) => parseCarpetArea(b.carpet) - parseCarpetArea(a.carpet));
    return base;
  }, [
    availableProperties,
    filter,
    localityFilter,
    neighborhoodFilter,
    maxRentFilter,
    budgetBandFilter,
    furnishingFilter,
    seaViewOnly,
    petFriendlyOnly,
    sortBy,
  ]);

  const isFiltering =
    filter !== 'all' ||
    localityFilter !== 'all' ||
    neighborhoodFilter !== null ||
    maxRentFilter !== 'all' ||
    budgetBandFilter !== 'all' ||
    furnishingFilter !== 'all' ||
    seaViewOnly ||
    petFriendlyOnly ||
    sortBy !== 'curated';
  const displayedProperties =
    isFiltering || showAllListings
      ? filteredProperties
      : filteredProperties.slice(0, INITIAL_VISIBLE_COUNT);

  const siteCopy = useMemo(() => resolveSiteCopy(settings), [settings]);

  const offMarketWaUrl = buildWhatsAppUrl(
    settings.whatsapp,
    siteCopy.offMarketWhatsappMsg
  );

  const activeProperty =
    route.view === 'property' ? properties.find((p) => p.id === route.id) : undefined;
  const activePost =
    route.view === 'blog-post' ? blogs.find((b) => b.id === route.id) : undefined;
  const publishedBlogs = useMemo(() => blogs.filter((b) => b.published), [blogs]);

  const compareDisabled = savedProperties.length >= MAX_COMPARE_COUNT;

  return (
    <div className="linen-grain min-h-screen bg-alabaster text-charcoal">
      {/* Burnished Bronze Scroll Progress Hairline */}
      {route.view !== 'admin-portal' && (
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: 'left' }}
          aria-hidden="true"
          className="print-hide fixed inset-x-0 top-0 z-[60] h-[2px] bg-gradient-to-r from-bronze via-bronze-soft to-bronze"
        />
      )}

      {route.view !== 'admin-portal' && (
        <Header
          settings={settings}
          route={route}
          onNavigate={navigate}
        />
      )}

      {/* Drawers & Modals */}
      <ShortlistDrawer
        open={shortlistOpen}
        properties={savedProperties}
        settings={settings}
        onClose={() => setShortlistOpen(false)}
        onOpenProperty={(id) => navigate({ view: 'property', id })}
        onRemove={(id) => setSavedIds((prev) => prev.filter((item) => item !== id))}
        onClearAll={() => setSavedIds([])}
        onCompare={() => setCompareOpen(true)}
        onOpenLookbook={() => setLookbookOpen(true)}
      />

      <CompareModal
        open={compareOpen}
        properties={savedProperties}
        settings={settings}
        onClose={() => setCompareOpen(false)}
        onOpenProperty={(id) => navigate({ view: 'property', id })}
        onOpenLookbook={() => setLookbookOpen(true)}
      />

      <PrivateLookbookModal
        open={lookbookOpen}
        properties={savedProperties}
        settings={settings}
        onClose={() => setLookbookOpen(false)}
      />

      <AIConciergeDrawer
        open={aiConciergeOpen}
        properties={availableProperties}
        settings={settings}
        onClose={() => setAiConciergeOpen(false)}
        onOpenProperty={(id) => navigate({ view: 'property', id })}
      />

      <LandlordFunnelModal
        open={landlordModalOpen}
        settings={settings}
        onClose={() => setLandlordModalOpen(false)}
        onSubmitLead={handleSubmitLead}
      />

      <AnimatePresence>
        {privateModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Request private pocket listings"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPrivateModalOpen(false)}
              className="absolute inset-0 bg-espresso-dark/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-bronze">
                    <Lock className="h-3.5 w-3.5" />
                    Private Pocket Desk
                  </p>
                  <h2 className="mt-1 font-heading text-3xl font-medium text-charcoal">
                    Unlock Off-Market Homes
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPrivateModalOpen(false)}
                  aria-label="Close modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-charcoal hover:border-bronze cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmitLead({
                    name: privateName.trim() || 'Private Portfolio Client',
                    phone: sanitizePhone(privatePhone) || 'Not provided',
                    email: '',
                    location: 'South Mumbai Off-Market',
                    config: 'Confidential Brief',
                    budget: '₹3L+',
                    source: 'Private Portfolio Banner',
                    leadType: 'Private Portfolio',
                    message: privatePref.trim() || 'Requested unlisted pocket mandates',
                  });
                  setPrivateSaved(true);
                }}
                className="mt-5 space-y-4"
              >
                <input
                  type="text"
                  value={privateName}
                  onChange={(e) => {
                    setPrivateName(e.target.value);
                    setPrivateSaved(false);
                  }}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
                />
                <input
                  type="tel"
                  value={privatePhone}
                  onChange={(e) => {
                    setPrivatePhone(e.target.value);
                    setPrivateSaved(false);
                  }}
                  placeholder="WhatsApp number (10 digits)"
                  className="w-full rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-charcoal tabular-nums focus:border-forest focus:outline-none"
                />
                <input
                  type="text"
                  value={privatePref}
                  onChange={(e) => {
                    setPrivatePref(e.target.value);
                    setPrivateSaved(false);
                  }}
                  placeholder="Preferred tower, BHK, or budget (optional)"
                  className="w-full rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
                />
                {privateSaved ? (
                  <div className="space-y-2.5 rounded-xl border border-forest/20 bg-forest/5 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-forest">
                      <CheckCircle2 className="h-4 w-4" />
                      Request logged privately with Bhavin.
                    </p>
                    <a
                      href={offMarketWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-medium text-white hover:bg-forest-hover"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Continue on WhatsApp Now
                    </a>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button
                      type="submit"
                      className="w-full rounded-full bg-charcoal px-5 py-3 text-sm font-medium text-white hover:bg-forest cursor-pointer"
                    >
                      Request Confidential Shortlist
                    </button>
                    <a
                      href={offMarketWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-bronze hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Or message directly on WhatsApp
                    </a>
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Minimalist Floating Shortlist Compare Bar (appears when 1–3 flats are shortlisted) */}
      <AnimatePresence>
        {route.view !== 'admin-portal' && savedProperties.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`print-hide fixed left-4 z-40 flex items-center gap-2 rounded-full border border-hairline bg-espresso-dark/94 px-3 py-2 text-white shadow-xl backdrop-blur-md sm:bottom-6 sm:left-6 ${
              route.view === 'property' ? 'bottom-20' : 'bottom-5'
            }`}
          >
            <button
              type="button"
              onClick={() => setShortlistOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-white hover:text-bronze-soft cursor-pointer tabular-nums"
            >
              <Heart className="h-3.5 w-3.5 text-bronze-soft" fill="currentColor" />
              <span>{savedProperties.length}/{MAX_COMPARE_COUNT} Shortlisted</span>
            </button>
            <span className="h-4 w-px bg-white/20" aria-hidden="true" />
            {savedProperties.length >= 2 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-white/12 px-3 py-1 text-xs font-medium text-white hover:bg-bronze cursor-pointer"
              >
                <Scale className="h-3 w-3" />
                Compare
              </button>
            )}
            <button
              type="button"
              onClick={() => setLookbookOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-bronze px-3 py-1 text-xs font-medium text-white hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer"
            >
              <Download className="h-3 w-3" />
              <span className="hidden sm:inline">Lookbook</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Single compact translucent AI Finder button (hidden on mobile property detail so Call/WhatsApp bar stays clean) */}
      {route.view !== 'admin-portal' && (
        <div className={route.view === 'property' ? 'hidden sm:block' : ''}>
          <WhatsAppWidget onOpenAiConcierge={() => setAiConciergeOpen(true)} />
        </div>
      )}

      {route.view === 'admin-portal' && (
        <AdminDashboard
          properties={properties}
          blogs={blogs}
          leads={leads}
          settings={settings}
          closings={closings}
          testimonials={testimonials}
          authToken={authToken}
          adminEmail={adminEmail}
          onAuthenticated={(token, email) => {
            setAuthToken(token);
            setAdminEmail(email);
          }}
          onLogout={handleAdminLogout}
          onSaveProperty={handleSaveProperty}
          onQuickUpdateProperty={handleQuickUpdateProperty}
          onReorderProperty={handleReorderProperty}
          onDeleteProperty={handleDeleteProperty}
          onTogglePropertyFeatured={handleToggleFeatured}
          onSaveBlog={handleSaveBlog}
          onDeleteBlog={handleDeleteBlog}
          onUpdateLeadStatus={handleUpdateLeadStatus}
          onUpdateLeadNotes={handleUpdateLeadNotes}
          onDeleteLead={handleDeleteLead}
          onSaveSettings={setSettings}
          onSaveClosings={setClosings}
          onSaveTestimonials={setTestimonials}
          onImportBackup={handleImportBackup}
          onResetDefaults={handleResetDefaults}
          onViewPublicSite={() => navigate({ view: 'home' }, 'home')}
        />
      )}

      {route.view === 'property' && activeProperty && (
        <>
          <PropertyDetailView
            property={activeProperty}
            settings={settings}
            saved={savedIds.includes(activeProperty.id)}
            compareDisabled={compareDisabled}
            onToggleSave={toggleSaveProperty}
            onBack={() => navigate({ view: 'home' }, 'listings')}
            onSubmitLead={handleSubmitLead}
          />
          <Footer settings={settings} onNavigate={navigate} />
        </>
      )}

      {route.view === 'blog' && (
        <>
          <BlogListView
            posts={blogs}
            onOpenPost={(id) => navigate({ view: 'blog-post', id })}
            onBackHome={() => navigate({ view: 'home' }, 'home')}
          />
          <Footer settings={settings} onNavigate={navigate} />
        </>
      )}

      {route.view === 'blog-post' && activePost && (
        <>
          <BlogPostView
            post={activePost}
            allPosts={blogs}
            onOpenPost={(id) => navigate({ view: 'blog-post', id })}
            onBackToBlog={() => navigate({ view: 'blog' })}
            onContact={() => navigate({ view: 'home' }, 'contact')}
          />
          <Footer settings={settings} onNavigate={navigate} />
        </>
      )}

      {route.view === 'home' && (
        <>
          <main>
            {/* 1. Full-Bleed 6-Slide Cinematic Hero (Zero Numbers) */}
            <CinematicHero
              properties={availableProperties}
              settings={settings}
              onOpenProperty={(id) => navigate({ view: 'property', id })}
              onExploreListings={() => navigate({ view: 'home' }, 'listings')}
              onStartMatchmaker={() => navigate({ view: 'home' }, 'matchmaker')}
              onQuickSearch={handleQuickSearch}
            />

            {/* 1b. Iconic Towers Ticker & Signature Addresses (Zero Numbers) */}
            <SignatureShowcase
              properties={availableProperties}
              onOpenProperty={(id) => navigate({ view: 'property', id })}
            />

            {/* 1c. Inside South Mumbai · 9:16 Reels Horizontal Inertia Carousel */}
            {siteCopy.sections.reels && (
              <ReelsShowcase
                properties={availableProperties}
                settings={settings}
                savedIds={savedIds}
                onToggleSave={toggleSaveProperty}
                onOpenProperty={(id) => navigate({ view: 'property', id })}
              />
            )}

            {/* 2. Explore by Micro-Market */}
            {siteCopy.sections.neighborhoods && (
              <NeighborhoodGuide
                properties={availableProperties}
                settings={settings}
                activeArea={neighborhoodFilter}
                onSelectArea={handleSelectNeighborhood}
              />
            )}

            {/* 3. Dual-Mode Listings Grid */}
            <section id="listings" className="border-t border-hairline py-24 sm:py-28">
              <div className="mx-auto max-w-7xl px-5 sm:px-8">
                {/* Resident vs. Corporate / Expat Lease Dual-Mode Toggle */}
                <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-hairline bg-surface p-5 sm:flex-row sm:items-center sm:px-6">
                  <div>
                    <div
                      role="tablist"
                      aria-label="Lease perspective"
                      className="inline-flex flex-wrap items-center gap-1 rounded-full border border-hairline bg-alabaster p-1"
                    >
                      {(
                        [
                          { id: 'resident', label: 'Resident / Family' },
                          { id: 'corporate', label: 'Corporate / Expat Lease' },
                        ] as const
                      ).map((opt) => {
                        const active = leaseMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            role="tab"
                            type="button"
                            aria-selected={active}
                            onClick={() => setLeaseMode(opt.id)}
                            className={`relative rounded-full px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${
                              active ? 'text-white' : 'text-muted hover:text-charcoal'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="lease-mode-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                className="absolute inset-0 rounded-full bg-forest"
                              />
                            )}
                            <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <p className="max-w-lg text-xs font-light leading-relaxed text-muted">
                    {leaseMode === 'resident'
                      ? 'Highlighting schools & parks proximity, Vaastu alignment, sea views, pet-friendly towers, and transparent move-in cost breakdowns.'
                      : 'Highlighting company lease eligibility, GST & registration support, proximity to Lower Parel / BKC / Nariman Point, turn-key furnished homes, and approximate USD rent.'}
                  </p>
                </div>

                <div className="flex flex-col items-start justify-between gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end">
                  <div>
                    <p className="text-xs font-medium tracking-wide text-bronze">
                      {siteCopy.listingsEyebrow}
                    </p>
                    <h2 className="mt-2 font-heading text-4xl font-normal tracking-tight text-charcoal sm:text-5xl">
                      {siteCopy.listingsTitle}
                    </h2>
                  </div>

                  {/* Clean horizontal filter bar */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div
                      role="tablist"
                      aria-label="Filter by BHK"
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      {FILTER_TABS.map((tab) => {
                        const active = filter === tab.value;
                        return (
                          <button
                            key={tab.value}
                            role="tab"
                            aria-selected={active}
                            type="button"
                            onClick={() => {
                              setFilter(tab.value);
                              setNeighborhoodFilter(null);
                              setShowAllListings(false);
                            }}
                            className={`relative whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${
                              active
                                ? 'text-white'
                                : 'border border-hairline bg-surface text-muted hover:border-bronze hover:text-charcoal'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="active-bhk-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                className="absolute inset-0 rounded-full bg-forest"
                              />
                            )}
                            <span className="relative z-10">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <select
                      aria-label="Filter by locality"
                      value={localityFilter}
                      onChange={(e) => {
                        setLocalityFilter(e.target.value);
                        setNeighborhoodFilter(null);
                        setShowAllListings(false);
                      }}
                      className="rounded-full border border-hairline bg-surface px-4 py-2 text-xs font-medium text-charcoal focus:border-bronze focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Localities</option>
                      {localities.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Sort properties"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortValue)}
                      className="rounded-full border border-hairline bg-surface px-4 py-2 text-xs font-medium text-charcoal focus:border-bronze focus:outline-none cursor-pointer"
                    >
                      <option value="curated">Sort: Curated</option>
                      <option value="rent-asc">Rent: Low to High</option>
                      <option value="rent-desc">Rent: High to Low</option>
                      <option value="area-desc">Area: Largest</option>
                    </select>
                  </div>
                </div>

                {/* Secondary Refinement Row: Budget Range, Furnishing, Sea View, Pet-Friendly */}
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label="Filter by budget range"
                    value={budgetBandFilter}
                    onChange={(e) => {
                      setBudgetBandFilter(e.target.value as BudgetBandFilter);
                      setMaxRentFilter('all');
                      setShowAllListings(false);
                    }}
                    className="rounded-full border border-hairline bg-surface px-4 py-2 text-xs font-medium text-charcoal focus:border-bronze focus:outline-none cursor-pointer"
                  >
                    <option value="all">Budget: Any Range</option>
                    <option value="0-2">Under ₹2L / mo</option>
                    <option value="2-4">₹2L – ₹4L / mo</option>
                    <option value="4-8">₹4L – ₹8L / mo</option>
                    <option value="8+">₹8L+ / mo &amp; On Request</option>
                  </select>

                  <select
                    aria-label="Filter by furnishing"
                    value={furnishingFilter}
                    onChange={(e) => {
                      setFurnishingFilter(e.target.value as FurnishingFilter);
                      setShowAllListings(false);
                    }}
                    className="rounded-full border border-hairline bg-surface px-4 py-2 text-xs font-medium text-charcoal focus:border-bronze focus:outline-none cursor-pointer"
                  >
                    <option value="all">Furnishing: Any</option>
                    <option value="Furnished">Fully Furnished</option>
                    <option value="Semi-Furnished">Semi-Furnished</option>
                    <option value="Bare Shell">Bare Shell</option>
                  </select>

                  <button
                    type="button"
                    aria-pressed={seaViewOnly}
                    onClick={() => {
                      setSeaViewOnly((v) => !v);
                      setShowAllListings(false);
                    }}
                    className={`rounded-full border px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      seaViewOnly
                        ? 'border-charcoal bg-charcoal text-white'
                        : 'border-hairline bg-surface text-charcoal hover:border-bronze'
                    }`}
                  >
                    Sea View
                  </button>

                  <button
                    type="button"
                    aria-pressed={petFriendlyOnly}
                    onClick={() => {
                      setPetFriendlyOnly((v) => !v);
                      setShowAllListings(false);
                    }}
                    className={`rounded-full border px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      petFriendlyOnly
                        ? 'border-charcoal bg-charcoal text-white'
                        : 'border-hairline bg-surface text-charcoal hover:border-bronze'
                    }`}
                  >
                    Pet-Friendly
                  </button>

                  {isFiltering && (
                    <button
                      type="button"
                      onClick={() => {
                        setFilter('all');
                        setLocalityFilter('all');
                        setNeighborhoodFilter(null);
                        setMaxRentFilter('all');
                        setBudgetBandFilter('all');
                        setFurnishingFilter('all');
                        setSeaViewOnly(false);
                        setPetFriendlyOnly(false);
                        setSortBy('curated');
                      }}
                      className="ml-auto text-xs font-medium text-muted underline underline-offset-4 hover:text-charcoal cursor-pointer"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>

                {(neighborhoodFilter || maxRentFilter !== 'all') && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      {neighborhoodFilter && (
                        <span>
                          Area:{' '}
                          <strong className="font-medium capitalize text-charcoal">
                            {neighborhoodFilter}
                          </strong>
                        </span>
                      )}
                      {maxRentFilter !== 'all' && (
                        <span>
                          Budget:{' '}
                          <strong className="font-sans font-medium text-charcoal tabular-nums">
                            Up to ₹{maxRentFilter}L / mo
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {displayedProperties.length === 0 ? (
                  <div className="mt-12 rounded-2xl border border-hairline bg-surface p-14 text-center">
                    <p className="font-heading text-2xl font-medium text-charcoal">
                      No matching residences found.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilter('all');
                        setLocalityFilter('all');
                        setNeighborhoodFilter(null);
                        setMaxRentFilter('all');
                        setBudgetBandFilter('all');
                        setFurnishingFilter('all');
                        setSeaViewOnly(false);
                        setPetFriendlyOnly(false);
                        setSortBy('curated');
                      }}
                      className="mt-4 text-sm font-medium text-forest underline underline-offset-4 hover:text-bronze cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {displayedProperties.map((property, idx) => (
                      <motion.div
                        key={property.id}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.02, margin: '120px' }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                      >
                        <PropertyCard
                          property={property}
                          leaseMode={leaseMode}
                          saved={savedIds.includes(property.id)}
                          compareDisabled={compareDisabled}
                          eager={idx < 6}
                          onToggleSave={toggleSaveProperty}
                          onOpen={(id) => navigate({ view: 'property', id })}
                        />
                      </motion.div>
                    ))}
                  </div>
                )}

                {!isFiltering && filteredProperties.length > INITIAL_VISIBLE_COUNT && (
                  <div className="mt-14 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllListings((prev) => !prev)}
                      className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-8 py-3.5 text-sm font-medium text-charcoal hover:border-bronze hover:text-bronze cursor-pointer tabular-nums"
                    >
                      {showAllListings
                        ? 'Show Featured 6 Only'
                        : `Load All Properties (${filteredProperties.length})`}
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* 4. Interactive 3-Step Matchmaker Quiz */}
            {siteCopy.sections.matchmaker && (
              <RhythmMatchmaker
                properties={availableProperties}
                settings={settings}
                onOpenProperty={(id) => navigate({ view: 'property', id })}
                onSubmitLead={handleSubmitLead}
              />
            )}

            {/* 5. Off-Market / Private Pocket Listings Dark Espresso Banner */}
            {siteCopy.sections.offMarket && (
              <section className="linen-grain bg-espresso-dark py-22 text-white sm:py-26">
                <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center">
                  <div className="max-w-2xl">
                    <p className="inline-flex items-center gap-2 text-xs font-medium text-bronze-soft">
                      <Lock className="h-3.5 w-3.5" />
                      {siteCopy.offMarketEyebrow}
                    </p>
                    <h2 className="mt-3 font-heading text-3xl font-normal leading-snug text-white sm:text-4xl">
                      {siteCopy.offMarketHeadline}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPrivateSaved(false);
                        setPrivateModalOpen(true);
                      }}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-bronze px-7 py-3.5 text-sm font-medium text-white hover:bg-bronze-soft hover:text-espresso-dark cursor-pointer transition-colors"
                    >
                      <Lock className="h-4 w-4" />
                      {siteCopy.offMarketCta}
                    </button>
                    <a
                      href={offMarketWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 px-5 py-3.5 text-sm font-medium text-white hover:border-bronze-soft hover:text-bronze-soft transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </section>
            )}

            {/* 5b. Landlord Funnel: List Your Residence */}
            {siteCopy.sections.landlordFunnel !== false && (
              <LandlordFunnelSection
                settings={settings}
                onOpenModal={() => setLandlordModalOpen(true)}
              />
            )}

            {/* 6. Founder / Broker Intro Card & Bespoke Advisory */}
            {siteCopy.sections.founder && (
              <section id="about" className="border-t border-hairline bg-surface py-24 sm:py-28">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                  <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.02, margin: '120px' }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="lg:col-span-5"
                    >
                      <div className="group editorial-frame overflow-hidden rounded-xl bg-stone-subtle shadow-[0_22px_54px_rgba(35,31,29,0.1)]">
                        <img
                          src={siteCopy.founderPhoto}
                          alt={`${siteCopy.founderName} — ${siteCopy.founderRole}`}
                          referrerPolicy="no-referrer"
                          className="editorial-photo aspect-[3/4] w-full object-cover object-top transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.02, margin: '120px' }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="lg:col-span-7"
                    >
                      <p className="text-xs font-medium tracking-wide text-bronze">
                        {siteCopy.founderRole} · MahaRERA{' '}
                        <span className="font-sans tabular-nums">{settings.reraId}</span>
                      </p>
                      <h2 className="mt-3 font-heading text-4xl font-normal tracking-tight text-charcoal sm:text-5xl">
                        {siteCopy.founderName}
                      </h2>
                      <p className="mt-5 max-w-xl text-sm font-light leading-relaxed text-charcoal/85 sm:text-base">
                        {siteCopy.founderBio}
                      </p>

                      <div className="mt-8 grid grid-cols-3 gap-6 border-y border-hairline py-6 tabular-nums">
                        <div>
                          <p className="font-sans text-2xl font-semibold text-charcoal">
                            {availableProperties.length}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">{siteCopy.advisoryActiveLabel || 'Active Mandates'}</p>
                        </div>
                        <div>
                          <p className="font-sans text-2xl font-semibold text-charcoal">
                            {siteCopy.founderPartnersStat}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">Broker Partners</p>
                        </div>
                        <div>
                          <p className="font-sans text-xl font-semibold text-charcoal sm:text-2xl">
                            {siteCopy.advisoryMonthlyRange || '₹1L–₹27L+'}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">Monthly Range</p>
                        </div>
                      </div>

                      <div className="mt-7 flex flex-wrap items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => navigate({ view: 'home' }, 'contact')}
                          className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
                        >
                          Schedule a Private Call
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <a
                          href={siteCopy.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-hairline bg-alabaster px-5 py-3 text-sm font-medium text-charcoal transition-colors hover:border-bronze hover:text-bronze"
                        >
                          <Instagram className="h-4 w-4" aria-hidden="true" />
                          {siteCopy.instagramHandle}
                        </a>
                        <span className="text-xs font-medium text-muted">
                          {siteCopy.founderResponsePromise}
                        </span>
                      </div>
                    </motion.div>
                  </div>

                  <div className="mt-20 grid gap-x-16 gap-y-10 sm:grid-cols-2">
                    {siteCopy.advisoryPillars.map((pillar, idx) => (
                      <div key={`${pillar.title}-${idx}`} className="border-t border-hairline pt-6">
                        <h3 className="font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                          {pillar.title}
                        </h3>
                        <p className="mt-2 max-w-md text-sm font-light leading-relaxed text-muted">
                          {pillar.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Subtle Bronze Chapter Divider */}
            <div aria-hidden="true" className="bg-alabaster py-2">
              <div className="mx-auto flex max-w-7xl items-center justify-center gap-4 px-5 sm:px-8">
                <span className="h-px flex-1 bg-hairline" />
                <span className="h-1.5 w-1.5 rotate-45 bg-bronze/65" />
                <span className="h-px flex-1 bg-hairline" />
              </div>
            </div>

            {/* 7. Recently Leased 3-Card Strip & Client Voice */}
            {siteCopy.sections.recentlyLeased && (
              <RecentlyLeasedStrip
                closings={closings}
                leasedProperties={recentlyLeasedProperties}
                testimonials={testimonials}
                settings={settings}
                onRequestShortlist={() => navigate({ view: 'home' }, 'contact')}
              />
            )}

            {/* 8. Single Consolidated Shortlist & Contact Form */}
            {siteCopy.sections.contact && (
              <MatchmakerSection
                properties={properties}
                settings={settings}
                onSubmitLead={handleSubmitLead}
                onOpenProperty={(id) => navigate({ view: 'property', id })}
              />
            )}

            {/* 9. Minimal Advisory Journal right above Footer */}
            {publishedBlogs.length > 0 && (
              <section className="border-t border-hairline bg-alabaster py-24 sm:py-28">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
                    <div>
                      <p className="text-xs font-medium tracking-wide text-bronze">
                        Advisory Journal
                      </p>
                      <h2 className="mt-2 font-heading text-4xl font-normal tracking-tight text-charcoal">
                        Market <span className="italic">Notes</span>
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'blog' })}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-bronze cursor-pointer"
                    >
                      All Articles
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-10 grid gap-10 md:grid-cols-3">
                    {publishedBlogs.slice(0, 3).map((post) => (
                      <article key={post.id} className="group flex flex-col">
                        <p className="font-sans text-xs text-muted tabular-nums">
                          {formatDateLong(post.date)}
                        </p>
                        <h3 className="mt-2.5 font-heading text-2xl font-medium leading-snug text-charcoal">
                          <button
                            type="button"
                            onClick={() => navigate({ view: 'blog-post', id: post.id })}
                            className="text-left hover:text-bronze cursor-pointer"
                          >
                            {post.title}
                          </button>
                        </h3>
                        <p className="mt-2.5 line-clamp-1 text-sm font-light text-muted">
                          {post.excerpt}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate({ view: 'blog-post', id: post.id })}
                          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-bronze cursor-pointer"
                        >
                          Read
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </main>

          <Footer settings={settings} onNavigate={navigate} />
        </>
      )}
    </div>
  );
}
