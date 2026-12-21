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

export function loadProperties(): Property[] {
  const stored = readJson<Property[] | null>(KEYS.properties, null);
  return Array.isArray(stored) && stored.length > 0 ? stored : INITIAL_PROPERTIES;
}

export function saveProperties(properties: Property[]): boolean {
  return writeJson(KEYS.properties, properties);
}

export function loadBlogs(): BlogPost[] {
  const stored = readJson<BlogPost[] | null>(KEYS.blogs, null);
  return Array.isArray(stored) && stored.length > 0 ? stored : INITIAL_BLOG_POSTS;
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

export function loadSettings(): SiteSettings {
  const stored = readJson<Partial<SiteSettings> | null>(KEYS.settings, null);
  return stored ? { ...DEFAULT_SETTINGS, ...stored } : DEFAULT_SETTINGS;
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
