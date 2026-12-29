import { useEffect, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Film,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import type {
  AdvisoryPillar,
  HeroSlideConfig,
  NeighborhoodConfig,
  Property,
  ProximityKey,
  ReelConfig,
  SectionVisibility,
  SiteSettings,
} from '../types';
import {
  DEFAULT_ADVISORY_PILLARS,
  DEFAULT_HERO_SLIDES,
  DEFAULT_NEIGHBORHOODS,
  DEFAULT_REELS,
  DEFAULT_SECTION_VISIBILITY,
  resolveSiteCopy,
} from '../data/siteDefaults';
import { EDITORIAL_PHOTO_PRESETS, FOUNDER_PORTRAIT_IMAGE } from '../utils/propertyImages';
import { saveMediaBlob } from '../utils/mediaStore';
import { formatRent } from '../utils/format';

type EditorSubTab =
  | 'branding'
  | 'hero'
  | 'reels'
  | 'neighborhoods'
  | 'founder'
  | 'sections';

interface AdminSiteEditorTabProps {
  settings: SiteSettings;
  properties: Property[];
  initialSubTab?: EditorSubTab;
  onSaveSettings: (next: SiteSettings) => void;
  onNotify: (msg: string) => void;
}

function compressImage(file: File, maxWidth = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('Could not decode image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

function moveItem<T>(arr: T[], from: number, dir: -1 | 1): T[] {
  const to = from + dir;
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [picked] = copy.splice(from, 1);
  copy.splice(to, 0, picked);
  return copy;
}

export function AdminSiteEditorTab({
  settings,
  properties,
  initialSubTab = 'branding',
  onSaveSettings,
  onNotify,
}: AdminSiteEditorTabProps) {
  const [subTab, setSubTab] = useState<EditorSubTab>(initialSubTab);
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [dirty, setDirty] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    setDraft(settings);
    setDirty(false);
  }, [settings]);

  const resolved = resolveSiteCopy(draft);

  const patch = (partial: Partial<SiteSettings>) => {
    setDraft((prev) => ({ ...prev, ...partial }));
    setDirty(true);
  };

  const handleSaveAll = () => {
    onSaveSettings(draft);
    setDirty(false);
    onNotify('All website changes are now live!');
  };

  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    key: string,
    onDone: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey(key);
    try {
      const dataUrl = await compressImage(file);
      onDone(dataUrl);
      onNotify('Image uploaded. Click "Save All Changes" to publish.');
    } catch {
      onNotify('Could not read that image file.');
    } finally {
      setUploadingKey(null);
      e.target.value = '';
    }
  };

  const handleReelVideoUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    reelIdx: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 35 * 1024 * 1024) {
      onNotify('Please pick a video under 35 MB or paste a YouTube/Vimeo link.');
      e.target.value = '';
      return;
    }
    setUploadingKey(`reel-video-${reelIdx}`);
    try {
      const ref = await saveMediaBlob(file);
      const nextReels = resolved.reels.map((r, i) =>
        i === reelIdx ? { ...r, videoUrl: ref } : r
      );
      patch({ reels: nextReels });
      onNotify('Reel video uploaded. Click "Save All Changes" to publish.');
    } catch {
      onNotify('Could not store that video file.');
    } finally {
      setUploadingKey(null);
      e.target.value = '';
    }
  };

  const updateHeroSlide = (idx: number, partial: Partial<HeroSlideConfig>) => {
    patch({
      heroSlides: resolved.heroSlides.map((s, i) =>
        i === idx ? { ...s, ...partial } : s
      ),
    });
  };

  const updateReel = (idx: number, partial: Partial<ReelConfig>) => {
    patch({
      reels: resolved.reels.map((r, i) => (i === idx ? { ...r, ...partial } : r)),
    });
  };

  const updateNeighborhood = (idx: number, partial: Partial<NeighborhoodConfig>) => {
    patch({
      neighborhoods: resolved.neighborhoods.map((n, i) =>
        i === idx ? { ...n, ...partial } : n
      ),
    });
  };

  const updatePillar = (idx: number, partial: Partial<AdvisoryPillar>) => {
    patch({
      advisoryPillars: resolved.advisoryPillars.map((p, i) =>
        i === idx ? { ...p, ...partial } : p
      ),
    });
  };

  const toggleSection = (key: keyof SectionVisibility) => {
    patch({
      sections: {
        ...resolved.sections,
        [key]: !resolved.sections[key],
      },
    });
  };

  const subTabs: { id: EditorSubTab; label: string; icon: typeof Globe }[] = [
    { id: 'branding', label: 'Branding & Social', icon: Globe },
    { id: 'hero', label: 'Hero Slider', icon: ImageIcon },
    { id: 'reels', label: 'Reels & Videos', icon: Film },
    { id: 'neighborhoods', label: 'Micro-Markets', icon: MapPin },
    { id: 'founder', label: 'Founder & About', icon: UserCheck },
    { id: 'sections', label: 'Banners & Sections', icon: Layers },
  ];

  const inputClass =
    'w-full rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none';
  const labelClass =
    'mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted';

  return (
    <div className="space-y-6">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-18 z-20 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-surface/95 px-5 py-4 shadow-[0_6px_24px_rgba(35,31,29,0.06)] backdrop-blur-md">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-bronze">
            Full Website Editor
          </p>
          <p className="text-xs text-muted">
            {dirty
              ? 'You have unsaved changes — click Save All Changes to publish live.'
              : 'All sections, text, photos, slides, reels, and toggles are editable here.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {dirty && (
            <button
              type="button"
              onClick={() => {
                setDraft(settings);
                setDirty(false);
                onNotify('Unsaved changes discarded.');
              }}
              className="rounded-full border border-hairline px-4 py-2 text-xs font-medium text-charcoal hover:border-charcoal/40 cursor-pointer"
            >
              Discard
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveAll}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white cursor-pointer transition-colors ${
              dirty
                ? 'bg-bronze hover:bg-forest'
                : 'bg-forest hover:bg-forest-hover'
            }`}
          >
            {dirty ? <Save className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
            {dirty ? 'Save All Changes' : 'Saved & Live'}
          </button>
        </div>
      </div>

      {/* Sub-navigation Pills */}
      <div className="flex flex-wrap gap-2">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${
                active
                  ? 'bg-forest text-white'
                  : 'border border-hairline bg-surface text-muted hover:border-bronze hover:text-charcoal'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. BRANDING, CONTACT, SOCIAL & FOOTER */}
      {subTab === 'branding' && (
        <div className="max-w-4xl rounded-xl border border-hairline bg-surface p-6 sm:p-8">
          <h2 className="border-b border-hairline pb-4 font-heading text-3xl font-medium text-charcoal">
            Branding, Contact &amp; Footer
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Business Name</label>
              <input
                type="text"
                value={draft.businessName}
                onChange={(e) => patch({ businessName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tagline</label>
              <input
                type="text"
                value={draft.tagline}
                onChange={(e) => patch({ tagline: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Phone Display</label>
              <input
                type="text"
                value={draft.phone}
                onChange={(e) => patch({ phone: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClass}>WhatsApp Number (digits only)</label>
              <input
                type="text"
                value={draft.whatsapp}
                onChange={(e) => patch({ whatsapp: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Default WhatsApp Greeting Message</label>
              <input
                type="text"
                value={resolved.whatsappGreeting}
                onChange={(e) => patch({ whatsappGreeting: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Instagram Handle</label>
              <input
                type="text"
                value={resolved.instagramHandle}
                onChange={(e) => patch({ instagramHandle: e.target.value })}
                placeholder="@bhavinrealestate"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Instagram Profile URL</label>
              <input
                type="url"
                value={resolved.instagramUrl}
                onChange={(e) => patch({ instagramUrl: e.target.value })}
                placeholder="https://www.instagram.com/bhavinrealestate/"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Contact Form Email</label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => patch({ email: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Public Footer Display Email</label>
              <input
                type="email"
                value={resolved.footerEmail}
                onChange={(e) => patch({ footerEmail: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Website Domain URL</label>
              <input
                type="url"
                value={draft.domain}
                onChange={(e) => patch({ domain: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>MahaRERA Registration ID</label>
              <input
                type="text"
                value={draft.reraId}
                onChange={(e) => patch({ reraId: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Focus Areas / Address</label>
              <input
                type="text"
                value={draft.address}
                onChange={(e) => patch({ address: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Footer Description</label>
              <textarea
                rows={2}
                value={resolved.footerTagline}
                onChange={(e) => patch({ footerTagline: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Footer Neighborhood Strip</label>
              <input
                type="text"
                value={resolved.footerAreas}
                onChange={(e) => patch({ footerAreas: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Copyright Line</label>
              <input
                type="text"
                value={resolved.copyrightText}
                onChange={(e) => patch({ copyrightText: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. HERO CAROUSEL SLIDES */}
      {subTab === 'hero' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-hairline bg-surface p-6">
            <h2 className="border-b border-hairline pb-4 font-heading text-3xl font-medium text-charcoal">
              Hero Carousel Slides ({resolved.heroSlides.length})
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>Global Hero Headline (Optional Fallback)</label>
                <input
                  type="text"
                  value={draft.heroTitle}
                  onChange={(e) => patch({ heroTitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Global Hero Subtext</label>
                <textarea
                  rows={2}
                  value={draft.heroDesc}
                  onChange={(e) => patch({ heroDesc: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted">
                Edit titles, photos, linked properties, or reorder your hero slides.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    patch({ heroSlides: DEFAULT_HERO_SLIDES });
                    onNotify('Default 6 hero slides restored.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3.5 py-2 text-xs font-medium text-muted hover:text-charcoal cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Default Slides
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next: HeroSlideConfig = {
                      id: `slide-${Date.now()}`,
                      propertyId: properties[0]?.id || '147',
                      image: EDITORIAL_PHOTO_PRESETS[0].src,
                      label: 'Featured Residence · South Mumbai',
                      title: 'New Signature Residence',
                      location: 'Worli, South Mumbai',
                      meta: '3 BHK · Sea View',
                    };
                    patch({ heroSlides: [...resolved.heroSlides, next] });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Slide
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {resolved.heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className="rounded-xl border border-hairline bg-surface p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
                  <p className="font-heading text-xl font-medium text-charcoal">
                    Slide — {slide.title || 'Untitled'}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        patch({ heroSlides: moveItem(resolved.heroSlides, idx, -1) })
                      }
                      aria-label="Move slide up"
                      className="rounded-full border border-hairline p-1.5 text-muted hover:text-charcoal disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === resolved.heroSlides.length - 1}
                      onClick={() =>
                        patch({ heroSlides: moveItem(resolved.heroSlides, idx, 1) })
                      }
                      aria-label="Move slide down"
                      className="rounded-full border border-hairline p-1.5 text-muted hover:text-charcoal disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {resolved.heroSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            heroSlides: resolved.heroSlides.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Delete slide"
                        className="rounded-full border border-hairline p-1.5 text-muted hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-5 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-4">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="aspect-[16/10] w-full rounded-lg border border-hairline object-cover"
                    />
                    <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-hairline bg-alabaster px-3.5 py-2 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze">
                      {uploadingKey === `hero-${idx}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Upload New Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleImageUpload(e, `hero-${idx}`, (url) =>
                            updateHeroSlide(idx, { image: url })
                          )
                        }
                      />
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {EDITORIAL_PHOTO_PRESETS.slice(0, 6).map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => updateHeroSlide(idx, { image: preset.src })}
                          title={preset.label}
                          className="overflow-hidden rounded border border-hairline cursor-pointer"
                        >
                          <img
                            src={preset.src}
                            alt={preset.label}
                            className="h-7 w-10 object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                    <div>
                      <label className={labelClass}>Slide Eyebrow Label</label>
                      <input
                        type="text"
                        value={slide.label}
                        onChange={(e) => updateHeroSlide(idx, { label: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Building / Slide Title</label>
                      <input
                        type="text"
                        value={slide.title}
                        onChange={(e) => updateHeroSlide(idx, { title: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Locality Text</label>
                      <input
                        type="text"
                        value={slide.location}
                        onChange={(e) =>
                          updateHeroSlide(idx, { location: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Meta Line (BHK / Area)</label>
                      <input
                        type="text"
                        value={slide.meta}
                        onChange={(e) => updateHeroSlide(idx, { meta: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Linked Property</label>
                      <select
                        value={slide.propertyId}
                        onChange={(e) =>
                          updateHeroSlide(idx, { propertyId: e.target.value })
                        }
                        className={inputClass}
                      >
                        {properties.map((p) => (
                          <option key={p.id} value={p.id}>
                            #{p.id} — {p.title} ({formatRent(p.rent)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Rent Override (optional)</label>
                      <input
                        type="text"
                        value={slide.rentOverride || ''}
                        onChange={(e) =>
                          updateHeroSlide(idx, { rentOverride: e.target.value })
                        }
                        placeholder="Auto from linked property"
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Or Image URL</label>
                      <input
                        type="url"
                        value={slide.image.startsWith('data:') ? '' : slide.image}
                        onChange={(e) => updateHeroSlide(idx, { image: e.target.value })}
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. REELS & WALKTHROUGH VIDEOS */}
      {subTab === 'reels' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-6">
            <div>
              <h2 className="font-heading text-3xl font-medium text-charcoal">
                Walkthrough Reels ({resolved.reels.length})
              </h2>
              <p className="mt-1 text-xs text-muted">
                Edit vertical 9:16 reel cards, upload clips, or link Instagram / YouTube / Vimeo videos.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  patch({ reels: DEFAULT_REELS });
                  onNotify('Default 6 reels restored.');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3.5 py-2 text-xs font-medium text-muted hover:text-charcoal cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Default Reels
              </button>
              <button
                type="button"
                onClick={() => {
                  const next: ReelConfig = {
                    id: `reel-${Date.now()}`,
                    propertyId: properties[0]?.id || '147',
                    title: 'New Walkthrough',
                    location: 'South Mumbai',
                    duration: '0:30',
                    bhk: '3 BHK',
                    image: EDITORIAL_PHOTO_PRESETS[0].src,
                  };
                  patch({ reels: [...resolved.reels, next] });
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Reel
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {resolved.reels.map((reel, idx) => (
              <div
                key={reel.id}
                className="rounded-xl border border-hairline bg-surface p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
                  <p className="font-heading text-xl font-medium text-charcoal">
                    {reel.title || 'Untitled Reel'}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => patch({ reels: moveItem(resolved.reels, idx, -1) })}
                      aria-label="Move reel up"
                      className="rounded-full border border-hairline p-1.5 text-muted hover:text-charcoal disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === resolved.reels.length - 1}
                      onClick={() => patch({ reels: moveItem(resolved.reels, idx, 1) })}
                      aria-label="Move reel down"
                      className="rounded-full border border-hairline p-1.5 text-muted hover:text-charcoal disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {resolved.reels.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          patch({ reels: resolved.reels.filter((_, i) => i !== idx) })
                        }
                        aria-label="Delete reel"
                        className="rounded-full border border-hairline p-1.5 text-muted hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-5 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-3">
                    <img
                      src={reel.coverImage || reel.image}
                      alt={reel.title}
                      className="aspect-[9/14] w-full max-w-[180px] rounded-lg border border-hairline object-cover"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-alabaster px-3.5 py-2 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze">
                      {uploadingKey === `reel-img-${idx}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Clean Cover Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleImageUpload(e, `reel-img-${idx}`, (url) =>
                            updateReel(idx, { coverImage: url, image: url })
                          )
                        }
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-9">
                    <div>
                      <label className={labelClass}>Reel Title</label>
                      <input
                        type="text"
                        value={reel.title}
                        onChange={(e) => updateReel(idx, { title: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Location / Caption</label>
                      <input
                        type="text"
                        value={reel.location}
                        onChange={(e) => updateReel(idx, { location: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>BHK Badge</label>
                      <input
                        type="text"
                        value={reel.bhk}
                        onChange={(e) => updateReel(idx, { bhk: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Duration Label</label>
                      <input
                        type="text"
                        value={reel.duration}
                        onChange={(e) => updateReel(idx, { duration: e.target.value })}
                        placeholder="0:30"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Linked Property</label>
                      <select
                        value={reel.propertyId}
                        onChange={(e) => updateReel(idx, { propertyId: e.target.value })}
                        className={inputClass}
                      >
                        {properties.map((p) => (
                          <option key={p.id} value={p.id}>
                            #{p.id} — {p.title} ({formatRent(p.rent)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Rent Band Override (optional)</label>
                      <input
                        type="text"
                        value={reel.rentOverride || ''}
                        onChange={(e) =>
                          updateReel(idx, { rentOverride: e.target.value })
                        }
                        placeholder="e.g. ₹2.5L–₹3.2L/mo"
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Clean Cover Thumbnail URL (prevents text overlap)</label>
                      <input
                        type="url"
                        value={reel.coverImage && !reel.coverImage.startsWith('data:') ? reel.coverImage : ''}
                        onChange={(e) => updateReel(idx, { coverImage: e.target.value })}
                        placeholder="https://... (optional separate clean cover image)"
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>
                        Video URL (YouTube / Vimeo / MP4) or Upload Clip
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={reel.videoUrl || ''}
                          onChange={(e) => updateReel(idx, { videoUrl: e.target.value })}
                          placeholder="Paste video URL or upload MP4..."
                          className={`${inputClass} flex-1 min-w-[200px]`}
                        />
                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover">
                          {uploadingKey === `reel-video-${idx}` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" />
                          )}
                          Upload Video
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={(e) => void handleReelVideoUpload(e, idx)}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. MICRO-MARKET / NEIGHBORHOOD GUIDE */}
      {subTab === 'neighborhoods' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-6">
            <div>
              <h2 className="font-heading text-3xl font-medium text-charcoal">
                Micro-Market Cards ({resolved.neighborhoods.length})
              </h2>
              <p className="mt-1 text-xs text-muted">
                Customize enclaves, photos, taglines, landmark towers, and fallback rent bands.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  patch({ neighborhoods: DEFAULT_NEIGHBORHOODS });
                  onNotify('Default 6 micro-markets restored.');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3.5 py-2 text-xs font-medium text-muted hover:text-charcoal cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Defaults
              </button>
              <button
                type="button"
                onClick={() => {
                  const next: NeighborhoodConfig = {
                    label: 'New Enclave',
                    match: 'south mumbai',
                    tagline: 'Refined residences & leafy lanes',
                    towers: 'Signature Towers',
                    fallbackRange: 'On Request',
                    image: EDITORIAL_PHOTO_PRESETS[0].src,
                  };
                  patch({ neighborhoods: [...resolved.neighborhoods, next] });
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Area
              </button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {resolved.neighborhoods.map((area, idx) => (
              <div
                key={`${area.label}-${idx}`}
                className="rounded-xl border border-hairline bg-surface p-5 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-hairline pb-3">
                  <p className="font-heading text-xl font-medium text-charcoal">
                    {area.label}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        patch({
                          neighborhoods: moveItem(resolved.neighborhoods, idx, -1),
                        })
                      }
                      aria-label="Move area up"
                      className="rounded-full border border-hairline p-1.5 text-muted hover:text-charcoal disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === resolved.neighborhoods.length - 1}
                      onClick={() =>
                        patch({
                          neighborhoods: moveItem(resolved.neighborhoods, idx, 1),
                        })
                      }
                      aria-label="Move area down"
                      className="rounded-full border border-hairline p-1.5 text-muted hover:text-charcoal disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {resolved.neighborhoods.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            neighborhoods: resolved.neighborhoods.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        aria-label="Delete area"
                        className="rounded-full border border-hairline p-1.5 text-muted hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <img
                    src={area.image}
                    alt={area.label}
                    className="aspect-[4/3] w-28 shrink-0 rounded-lg border border-hairline object-cover"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-alabaster px-3.5 py-2 text-xs font-medium text-charcoal hover:border-bronze hover:text-bronze">
                    {uploadingKey === `area-${idx}` ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Change Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        void handleImageUpload(e, `area-${idx}`, (url) =>
                          updateNeighborhood(idx, { image: url })
                        )
                      }
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Area Name</label>
                    <input
                      type="text"
                      value={area.label}
                      onChange={(e) => updateNeighborhood(idx, { label: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Filter Keyword</label>
                    <input
                      type="text"
                      value={area.match}
                      onChange={(e) => updateNeighborhood(idx, { match: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Tagline</label>
                    <input
                      type="text"
                      value={area.tagline}
                      onChange={(e) => updateNeighborhood(idx, { tagline: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Landmark Towers</label>
                    <input
                      type="text"
                      value={area.towers}
                      onChange={(e) => updateNeighborhood(idx, { towers: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Rent Band</label>
                    <input
                      type="text"
                      value={area.fallbackRange}
                      onChange={(e) =>
                        updateNeighborhood(idx, { fallbackRange: e.target.value })
                      }
                      placeholder="e.g. ₹1.8L–₹4.5L"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Landmark Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={(area.landmarks || []).join(', ')}
                      onChange={(e) =>
                        updateNeighborhood(idx, {
                          landmarks: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Sea Face, Coastal Road, International Schools"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2 grid grid-cols-2 gap-2 border-t border-hairline pt-3 sm:grid-cols-3">
                    {(
                      [
                        ['coastal-road', 'Coastal Rd'],
                        ['sea-link', 'Sea Link'],
                        ['bkc', 'BKC'],
                        ['lower-parel', 'Lower Parel'],
                        ['nariman-point', 'Nariman Pt'],
                        ['schools', 'Schools'],
                      ] as [ProximityKey, string][]
                    ).map(([key, label]) => (
                      <div key={key}>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-muted">
                          {label}
                        </label>
                        <input
                          type="text"
                          value={area.proximity?.[key] || ''}
                          onChange={(e) =>
                            updateNeighborhood(idx, {
                              proximity: {
                                ...(area.proximity || {}),
                                [key]: e.target.value,
                              },
                            })
                          }
                          placeholder="e.g. 5 min"
                          className="w-full rounded-md border border-hairline bg-alabaster px-2.5 py-1.5 text-xs text-charcoal tabular-nums focus:border-forest focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. FOUNDER & ADVISORY PILLARS */}
      {subTab === 'founder' && (
        <div className="space-y-6">
          <div className="max-w-4xl rounded-xl border border-hairline bg-surface p-6 sm:p-8">
            <h2 className="border-b border-hairline pb-4 font-heading text-3xl font-medium text-charcoal">
              Founder Profile &amp; Portrait
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-12">
              <div className="space-y-3 md:col-span-4">
                <img
                  src={resolved.founderPhoto}
                  alt={resolved.founderName}
                  className="aspect-[3/4] w-full rounded-xl border border-hairline object-cover object-top"
                />
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-medium text-white hover:bg-forest-hover">
                    {uploadingKey === 'founder' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload Portrait
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        void handleImageUpload(e, 'founder', (url) =>
                          patch({ founderPhoto: url })
                        )
                      }
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => patch({ founderPhoto: FOUNDER_PORTRAIT_IMAGE })}
                    className="rounded-full border border-hairline px-3 py-2 text-xs text-muted hover:text-charcoal cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 md:col-span-8">
                <div>
                  <label className={labelClass}>Founder Name</label>
                  <input
                    type="text"
                    value={resolved.founderName}
                    onChange={(e) => patch({ founderName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Role / Title</label>
                  <input
                    type="text"
                    value={resolved.founderRole}
                    onChange={(e) => patch({ founderRole: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Broker Partners Stat</label>
                  <input
                    type="text"
                    value={resolved.founderPartnersStat}
                    onChange={(e) => patch({ founderPartnersStat: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Advisory Monthly Range Stat</label>
                  <input
                    type="text"
                    value={resolved.advisoryMonthlyRange}
                    onChange={(e) => patch({ advisoryMonthlyRange: e.target.value })}
                    placeholder="₹1L–₹27L+"
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Active Mandates Label</label>
                  <input
                    type="text"
                    value={resolved.advisoryActiveLabel}
                    onChange={(e) => patch({ advisoryActiveLabel: e.target.value })}
                    placeholder="Active Mandates"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>WhatsApp Response Promise</label>
                  <input
                    type="text"
                    value={resolved.founderResponsePromise}
                    onChange={(e) => patch({ founderResponsePromise: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Founder Bio</label>
                  <textarea
                    rows={4}
                    value={resolved.founderBio}
                    onChange={(e) => patch({ founderBio: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Founder Quote</label>
                  <textarea
                    rows={2}
                    value={draft.founderQuote || ''}
                    onChange={(e) => patch({ founderQuote: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-4xl rounded-xl border border-hairline bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
              <h3 className="font-heading text-2xl font-medium text-charcoal">
                Advisory Pillars ({resolved.advisoryPillars.length})
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    patch({ advisoryPillars: DEFAULT_ADVISORY_PILLARS(draft.reraId) })
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-hairline px-3 py-1.5 text-xs text-muted hover:text-charcoal cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() =>
                    patch({
                      advisoryPillars: [
                        ...resolved.advisoryPillars,
                        { title: 'New Pillar', desc: 'Short description of your service.' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-forest px-3.5 py-1.5 text-xs font-medium text-white hover:bg-forest-hover cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  Add Pillar
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {resolved.advisoryPillars.map((pillar, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-xl border border-hairline bg-alabaster p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-bronze">
                      Pillar {idx + 1}
                    </span>
                    {resolved.advisoryPillars.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            advisoryPillars: resolved.advisoryPillars.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-muted hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={pillar.title}
                    onChange={(e) => updatePillar(idx, { title: e.target.value })}
                    placeholder="Title"
                    className={inputClass}
                  />
                  <textarea
                    rows={3}
                    value={pillar.desc}
                    onChange={(e) => updatePillar(idx, { desc: e.target.value })}
                    placeholder="Description"
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. BANNERS, HEADINGS & SECTION VISIBILITY */}
      {subTab === 'sections' && (
        <div className="space-y-6 max-w-4xl">
          {/* Show / Hide Sections */}
          <div className="rounded-xl border border-hairline bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
              <div>
                <h2 className="font-heading text-3xl font-medium text-charcoal">
                  Show / Hide Homepage Sections
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Toggle any section ON or OFF without deleting your content.
                </p>
              </div>
              <button
                type="button"
                onClick={() => patch({ sections: DEFAULT_SECTION_VISIBILITY })}
                className="text-xs text-muted underline underline-offset-2 hover:text-charcoal cursor-pointer"
              >
                Show All
              </button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {(
                [
                  { key: 'reels', label: 'Walkthrough Reels (9:16 Carousel)' },
                  { key: 'neighborhoods', label: 'Explore by Micro-Market' },
                  { key: 'matchmaker', label: '3-Step Matchmaker Quiz' },
                  { key: 'offMarket', label: 'Private Off-Market Banner' },
                  { key: 'landlordFunnel', label: 'Landlord Funnel (List Your Residence)' },
                  { key: 'founder', label: 'Founder & Advisory Section' },
                  { key: 'recentlyLeased', label: 'Recently Leased & Testimonials' },
                  { key: 'contact', label: 'Curated Shortlist Lead Form' },
                ] as { key: keyof SectionVisibility; label: string }[]
              ).map((item) => {
                const visible = resolved.sections[item.key] !== false;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleSection(item.key)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm cursor-pointer transition-colors ${
                      visible
                        ? 'border-bronze/40 bg-alabaster text-charcoal'
                        : 'border-hairline bg-surface text-muted'
                    }`}
                  >
                    <span className="font-medium">{item.label}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        visible
                          ? 'bg-forest text-white'
                          : 'bg-stone-subtle text-muted'
                      }`}
                    >
                      {visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {visible ? 'Visible' : 'Hidden'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Off-Market Dark Banner */}
          <div className="rounded-xl border border-hairline bg-surface p-6 sm:p-8">
            <h3 className="border-b border-hairline pb-4 font-heading text-2xl font-medium text-charcoal">
              Private Off-Market Banner
            </h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Eyebrow Label</label>
                <input
                  type="text"
                  value={resolved.offMarketEyebrow}
                  onChange={(e) => patch({ offMarketEyebrow: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Button Text</label>
                <input
                  type="text"
                  value={resolved.offMarketCta}
                  onChange={(e) => patch({ offMarketCta: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Banner Headline</label>
                <textarea
                  rows={2}
                  value={resolved.offMarketHeadline}
                  onChange={(e) => patch({ offMarketHeadline: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Prefilled WhatsApp Message</label>
                <input
                  type="text"
                  value={resolved.offMarketWhatsappMsg}
                  onChange={(e) => patch({ offMarketWhatsappMsg: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Section Headings */}
          <div className="rounded-xl border border-hairline bg-surface p-6 sm:p-8">
            <h3 className="border-b border-hairline pb-4 font-heading text-2xl font-medium text-charcoal">
              Section Headings &amp; Copy
            </h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Listings Eyebrow</label>
                <input
                  type="text"
                  value={resolved.listingsEyebrow}
                  onChange={(e) => patch({ listingsEyebrow: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Listings Heading</label>
                <input
                  type="text"
                  value={resolved.listingsTitle}
                  onChange={(e) => patch({ listingsTitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Track Record Eyebrow</label>
                <input
                  type="text"
                  value={resolved.trackRecordEyebrow}
                  onChange={(e) => patch({ trackRecordEyebrow: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Track Record Heading</label>
                <input
                  type="text"
                  value={resolved.trackRecordTitle}
                  onChange={(e) => patch({ trackRecordTitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Contact Eyebrow</label>
                <input
                  type="text"
                  value={resolved.contactEyebrow}
                  onChange={(e) => patch({ contactEyebrow: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Contact Heading</label>
                <input
                  type="text"
                  value={resolved.contactTitle}
                  onChange={(e) => patch({ contactTitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Contact Subtitle</label>
                <textarea
                  rows={2}
                  value={resolved.contactSubtitle}
                  onChange={(e) => patch({ contactSubtitle: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
