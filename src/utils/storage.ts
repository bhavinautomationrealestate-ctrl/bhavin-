import type {
  BlogPost,
  ClosedMandate,
  Lead,
  Property,
  SiteBackupData,
  SiteSettings,
  Testimonial,
} from '../types';
import {
  DEFAULT_SETTINGS,
  INITIAL_BLOG_POSTS,
  INITIAL_CLOSED_MANDATES,
  INITIAL_TESTIMONIALS,
} from '../data/defaults';
import { INITIAL_PROPERTIES } from '../data/properties';
import monteSouthLuxuryImg from '../assets/images/monte_south_luxury_1798544117977.jpg';

const KEYS = {
  properties: 'bre_properties_v1',
  blogs: 'bre_blogs_v1',
  leads: 'bre_leads_v1',
  settings: 'bre_settings_v2',
  savedIds: 'bre_saved_ids_v1',
  closings: 'bre_closings_v1',
  testimonials: 'bre_testimonials_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const DRIVE_LISTINGS_SEED_FLAG = 'bre_seeded_gdrive_all_12_v1';
const DRIVE_IDS = new Set([
  'meadows-khetwadi-3bhk',
  'chirag-heights-dadar-3bhk',
  'dhuleva-7-babulnath',
  'dhuleva-232-girgaon',
  'lodha-evoq-wadala-4bhk',
  'monte-south-2bhk-drive',
  'monte-south-2-3bhk-drive',
  'monte-south-6bhk-28f',
  'onyx-charni-road-2bhk',
  'pg-house-matunga-2bhk',
  'sattava-sumera-sewri',
  'shapoorji-open-secret-sewri',
]);

const UPGRADE_V3_PROPS_FLAG = 'bre_upgraded_v3_props';

export function loadProperties(): Property[] {
  const stored = readJson<Property[] | null>(KEYS.properties, null);
  let base = Array.isArray(stored) && stored.length > 0 ? stored : INITIAL_PROPERTIES;
  if (typeof window !== 'undefined' && !window.localStorage.getItem(DRIVE_LISTINGS_SEED_FLAG)) {
    window.localStorage.setItem(DRIVE_LISTINGS_SEED_FLAG, '1');
    const additions = INITIAL_PROPERTIES.filter(
      (p) => DRIVE_IDS.has(p.id) && !base.some((existing) => existing.id === p.id)
    );
    if (additions.length > 0) {
      base = [...additions, ...base];
      saveProperties(base);
    }
  }
  if (typeof window !== 'undefined' && !window.localStorage.getItem(UPGRADE_V3_PROPS_FLAG)) {
    window.localStorage.setItem(UPGRADE_V3_PROPS_FLAG, '1');
    const initialById = new Map(INITIAL_PROPERTIES.map((p) => [p.id, p]));
    const migrated = base.map((p, idx) => {
      const seed = initialById.get(p.id);
      return {
        ...p,
        title: p.title === 'Oberoi 360 west' ? 'Oberoi 360 West' : p.title,
        rentBand: p.rentBand || seed?.rentBand,
        carpet:
          (!p.carpet || p.carpet === 'On Request' || p.carpet === 'Multiple Layouts' || p.carpet === 'Full-Floor Residence') && seed?.carpet
            ? seed.carpet
            : p.carpet,
        deposit: (!p.deposit || p.deposit === 'On Request') && seed?.deposit ? seed.deposit : p.deposit,
        tags: p.tags && p.tags.length > 0 ? p.tags : seed?.tags,
        privatePocket: p.privatePocket ?? seed?.privatePocket,
        sortOrder: p.sortOrder ?? idx,
      };
    });
    saveProperties(migrated);
    return migrated;
  }
  if (typeof window !== 'undefined' && !window.localStorage.getItem('bre_upgraded_v4_monte_img')) {
    window.localStorage.setItem('bre_upgraded_v4_monte_img', '1');
    const migrated = base.map((p) => {
      if (p.id !== 'monte-south-2bhk-drive') return p;
      const replaceRaw = (url: string) =>
        url === '/assets/drive/monte-south-2bhk-2.jpg' ? monteSouthLuxuryImg : url;
      return {
        ...p,
        image: replaceRaw(p.image),
        gallery: Array.isArray(p.gallery) ? p.gallery.map(replaceRaw) : p.gallery,
      };
    });
    saveProperties(migrated);
    return migrated;
  }
  return base;
}

export function saveProperties(properties: Property[]): boolean {
  return writeJson(KEYS.properties, properties);
}

const UPGRADE_V3_BLOGS_FLAG = 'bre_upgraded_v3_blogs';

export function loadBlogs(): BlogPost[] {
  const stored = readJson<BlogPost[] | null>(KEYS.blogs, null);
  const base = Array.isArray(stored) && stored.length > 0 ? stored : INITIAL_BLOG_POSTS;
  if (typeof window !== 'undefined' && !window.localStorage.getItem(UPGRADE_V3_BLOGS_FLAG)) {
    window.localStorage.setItem(UPGRADE_V3_BLOGS_FLAG, '1');
    const missing = INITIAL_BLOG_POSTS.filter((p) => !base.some((existing) => existing.id === p.id));
    if (missing.length > 0) {
      const next = [...missing, ...base];
      saveBlogs(next);
      return next;
    }
  }
  return base;
}

export function saveBlogs(blogs: BlogPost[]): boolean {
  return writeJson(KEYS.blogs, blogs);
}

export function loadLeads(): Lead[] {
  const stored = readJson<Lead[] | null>(KEYS.leads, null);
  return Array.isArray(stored) ? stored : [];
}

export function saveLeads(leads: Lead[]): boolean {
  return writeJson(KEYS.leads, leads);
}

const DRIVE_REELS_SEED_FLAG = 'bre_seeded_gdrive_reels_all_12_v1';

const UPGRADE_V3_SETTINGS_FLAG = 'bre_upgraded_v3_settings';

export function loadSettings(): SiteSettings {
  const stored = readJson<Partial<SiteSettings> | null>(KEYS.settings, null);
  let merged = stored ? { ...DEFAULT_SETTINGS, ...stored } : DEFAULT_SETTINGS;
  if (
    merged.reels &&
    Array.isArray(merged.reels) &&
    typeof window !== 'undefined' &&
    !window.localStorage.getItem(DRIVE_REELS_SEED_FLAG)
  ) {
    window.localStorage.setItem(DRIVE_REELS_SEED_FLAG, '1');
    const newReels = [
      { id: 'reel-meadows-khetwadi', propertyId: 'meadows-khetwadi-3bhk', title: 'Meadows', location: '11th Khetwadi · Designer 3 BHK', duration: '0:50', bhk: '3 BHK', rentOverride: '₹2.2L–₹2.8L', image: '/assets/meadows-living.jpg', videoUrl: '/assets/aistudio/Meadows_11th_Khetwadi__3BHK_baf64a39.mp4' },
      { id: 'reel-chirag-heights-dadar', propertyId: 'chirag-heights-dadar-3bhk', title: 'Chirag Heights', location: 'Parsee Colony · Dadar East', duration: '1:05', bhk: '3 BHK', rentOverride: '₹1.8L–₹2.2L', image: '/assets/chirag-view.jpg', videoUrl: '/assets/aistudio/Chirag_Heights_Dadar_3BHK_aec51588.mp4' },
      { id: 'reel-dhuleva-7', propertyId: 'dhuleva-7-babulnath', title: 'Dhuleva VII', location: 'Babulnath · Sea-Facing & Spa', duration: '1:13', bhk: '4 & 6 BHK', rentOverride: '₹6.5L–₹11L', image: '/assets/drive/dhuleva-7-1.jpg', videoUrl: '/assets/drive/dhuleva-7.mp4' },
      { id: 'reel-dhuleva-232', propertyId: 'dhuleva-232-girgaon', title: 'Dhuleva 232', location: 'Girgaon · Sea-View Tower', duration: '0:24', bhk: '2–5.5 BHK', rentOverride: '₹2.0L–₹6.5L', image: '/assets/drive/dhuleva-232-3.jpg', videoUrl: '/assets/drive/dhuleva-232.mp4' },
      { id: 'reel-lodha-evoq', propertyId: 'lodha-evoq-wadala-4bhk', title: 'Lodha EVOQ', location: 'Wadala NCP · Furnished 4 BHK', duration: '2:35', bhk: '4 BHK', rentOverride: '₹2.8L–₹3.5L', image: '/assets/drive/lodha-evoq-3.jpg', videoUrl: '/assets/drive/lodha-evoq.mp4' },
      { id: 'reel-monte-south-6bhk', propertyId: 'monte-south-6bhk-28f', title: 'Monte South 28F', location: 'Byculla · Full-Floor 6 BHK', duration: '2:15', bhk: '6 BHK', rentOverride: '₹5.5L–₹7.5L', image: '/assets/drive/monte-south-6bhk-2.jpg', videoUrl: '/assets/drive/monte-south-6bhk.mp4' },
      { id: 'reel-monte-south-2-3bhk', propertyId: 'monte-south-2-3bhk-drive', title: 'Monte South', location: 'Byculla · 2, 2.5, 3 & 3.5 BHK', duration: '0:49', bhk: '2–3.5 BHK', rentOverride: '₹1.5L–₹3.0L', image: '/assets/drive/monte-south-2-3bhk-1.jpg', videoUrl: '/assets/drive/monte-south-2-3bhk.mp4' },
      { id: 'reel-monte-south-2bhk', propertyId: 'monte-south-2bhk-drive', title: 'Monte South', location: 'Byculla · High Floor 2 BHK', duration: '0:34', bhk: '2 BHK', rentOverride: '₹1.35L–₹1.6L', image: monteSouthLuxuryImg, videoUrl: '/assets/drive/monte-south-2bhk.mp4' },
      { id: 'reel-onyx-charni', propertyId: 'onyx-charni-road-2bhk', title: 'Onyx', location: 'Charni Road · City View 2 BHK', duration: '0:53', bhk: '2 BHK', rentOverride: '₹1.25L–₹1.55L', image: '/assets/drive/onyx-charni-road-cover.jpg', videoUrl: '/assets/drive/onyx-charni-road.mp4' },
      { id: 'reel-pg-house-matunga', propertyId: 'pg-house-matunga-2bhk', title: 'PG House', location: 'Matunga · Spacious 2 BHK', duration: '1:23', bhk: '2 BHK', rentOverride: '₹1.05L–₹1.35L', image: '/assets/drive/pg-house-matunga-cover.jpg', videoUrl: '/assets/drive/pg-house-matunga.mp4' },
      { id: 'reel-sattava-sumera', propertyId: 'sattava-sumera-sewri', title: 'Sattava Sumera', location: 'Sewri · 3 BHK w/ Servant Room', duration: '1:23', bhk: '2 & 3 BHK', rentOverride: '₹1.4L–₹2.1L', image: '/assets/drive/sattava-sumera-2.jpg', videoUrl: '/assets/drive/sattava-sumera.mp4' },
      { id: 'reel-shapoorji-open-secret', propertyId: 'shapoorji-open-secret-sewri', title: 'Open Secret', location: 'Sewri · Shapoorji Residences', duration: '0:48', bhk: '2–3 BHK', rentOverride: '₹1.0L–₹1.45L', image: '/assets/drive/shapoorji-open-secret-1.jpg', videoUrl: '/assets/drive/shapoorji-open-secret.mp4' },
    ].filter((r) => !merged.reels!.some((existing) => existing.id === r.id));

    if (newReels.length > 0) {
      merged = {
        ...merged,
        reels: [...newReels, ...merged.reels],
      };
      saveSettings(merged);
    }
  }
  if (typeof window !== 'undefined' && !window.localStorage.getItem(UPGRADE_V3_SETTINGS_FLAG)) {
    window.localStorage.setItem(UPGRADE_V3_SETTINGS_FLAG, '1');
    const cleanEmail =
      !merged.email || merged.email === 'bhavinautomationrealestate@gmail.com'
        ? 'hello@bhavinrealestate.in'
        : merged.email;
    const cleanReels = Array.isArray(merged.reels)
      ? merged.reels.map((r) => ({
          ...r,
          rentOverride: r.rentOverride === 'On Request' ? undefined : r.rentOverride,
        }))
      : merged.reels;
    merged = {
      ...merged,
      email: cleanEmail,
      footerEmail:
        !merged.footerEmail || merged.footerEmail === 'bhavinautomationrealestate@gmail.com'
          ? 'hello@bhavinrealestate.in'
          : merged.footerEmail,
      advisoryMonthlyRange: merged.advisoryMonthlyRange || '₹1L–₹27L+',
      reels: cleanReels,
    };
    saveSettings(merged);
  }
  if (typeof window !== 'undefined' && !window.localStorage.getItem('bre_upgraded_v4_monte_reel_img')) {
    window.localStorage.setItem('bre_upgraded_v4_monte_reel_img', '1');
    if (Array.isArray(merged.reels)) {
      const updatedReels = merged.reels.map((r) => {
        if (r.id !== 'reel-monte-south-2bhk') return r;
        const replaceRaw = (url?: string) =>
          url === '/assets/drive/monte-south-2bhk-2.jpg' ? monteSouthLuxuryImg : url;
        return {
          ...r,
          image: replaceRaw(r.image) || monteSouthLuxuryImg,
          coverImage: replaceRaw(r.coverImage),
        };
      });
      merged = { ...merged, reels: updatedReels };
      saveSettings(merged);
    }
  }
  return merged;
}

export function saveSettings(settings: SiteSettings): boolean {
  return writeJson(KEYS.settings, settings);
}

export function loadSavedIds(): string[] {
  const stored = readJson<string[] | null>(KEYS.savedIds, null);
  return Array.isArray(stored) ? stored : [];
}

export function saveSavedIds(ids: string[]): boolean {
  return writeJson(KEYS.savedIds, ids);
}

export function loadClosings(): ClosedMandate[] {
  const stored = readJson<ClosedMandate[] | null>(KEYS.closings, null);
  return Array.isArray(stored) ? stored : INITIAL_CLOSED_MANDATES;
}

export function saveClosings(items: ClosedMandate[]): boolean {
  return writeJson(KEYS.closings, items);
}

export function loadTestimonials(): Testimonial[] {
  const stored = readJson<Testimonial[] | null>(KEYS.testimonials, null);
  return Array.isArray(stored) ? stored : INITIAL_TESTIMONIALS;
}

export function saveTestimonials(items: Testimonial[]): boolean {
  return writeJson(KEYS.testimonials, items);
}

export function resetDefaultData(): void {
  saveProperties(INITIAL_PROPERTIES);
  saveBlogs(INITIAL_BLOG_POSTS);
  saveSettings(DEFAULT_SETTINGS);
  saveClosings(INITIAL_CLOSED_MANDATES);
  saveTestimonials(INITIAL_TESTIMONIALS);
}

export function buildBackupPayload(data: Omit<SiteBackupData, 'exportedAt'>): string {
  const payload: SiteBackupData = {
    exportedAt: new Date().toISOString(),
    ...data,
  };
  return JSON.stringify(payload, null, 2);
}
