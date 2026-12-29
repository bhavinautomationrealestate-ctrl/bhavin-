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
  loadBlogs,
  loadClosings,
  loadLeads,
  loadProperties,
  loadSettings,
  loadTestimonials,
  resetDefaultData,
  saveBlogs,
  saveClosings,
  saveLeads,
  saveProperties,
  saveSettings,
  saveTestimonials,
} from '../utils/storage';
import { buildSupabaseHeaders, getBackendProviderName, getSupabaseConfig } from './supabaseClient';

export interface CmsSnapshot {
  properties: Property[];
  blogs: BlogPost[];
  leads: Lead[];
  settings: SiteSettings;
  closings: ClosedMandate[];
  testimonials: Testimonial[];
}

export interface CmsRepository {
  provider: 'supabase' | 'local-preview';
  loadAll(): CmsSnapshot;
  saveProperties(items: Property[]): void;
  saveBlogs(items: BlogPost[]): void;
  saveLeads(items: Lead[]): void;
  saveSettings(settings: SiteSettings): void;
  saveClosings(items: ClosedMandate[]): void;
  saveTestimonials(items: Testimonial[]): void;
  resetDefaults(): CmsSnapshot;
  importBackup(data: SiteBackupData): CmsSnapshot;
  submitLeadRemote?(lead: Lead): Promise<void>;
  uploadMedia?(file: File, folder: 'properties' | 'reels' | 'journal'): Promise<string | null>;
}

const localRepository: CmsRepository = {
  provider: 'local-preview',
  loadAll() {
    return {
      properties: loadProperties(),
      blogs: loadBlogs(),
      leads: loadLeads(),
      settings: loadSettings(),
      closings: loadClosings(),
      testimonials: loadTestimonials(),
    };
  },
  saveProperties(items) {
    saveProperties(items);
  },
  saveBlogs(items) {
    saveBlogs(items);
  },
  saveLeads(items) {
    saveLeads(items);
  },
  saveSettings(settings) {
    saveSettings(settings);
  },
  saveClosings(items) {
    saveClosings(items);
  },
  saveTestimonials(items) {
    saveTestimonials(items);
  },
  resetDefaults() {
    resetDefaultData();
    return this.loadAll();
  },
  importBackup(data) {
    saveProperties(data.properties);
    saveBlogs(data.blogs);
    saveLeads(data.leads);
    saveSettings(data.settings);
    saveClosings(data.closings);
    saveTestimonials(data.testimonials);
    return this.loadAll();
  },
  async submitLeadRemote(lead) {
    const cfg = getSupabaseConfig();
    if (!cfg.configured) return;
    await fetch(`${cfg.url}/rest/v1/leads`, {
      method: 'POST',
      headers: buildSupabaseHeaders(),
      body: JSON.stringify({
        id: lead.id,
        created_at: lead.createdAt,
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        location: lead.location,
        config: lead.config,
        budget: lead.budget,
        message: lead.message,
        source: lead.source,
        lead_type: lead.leadType || 'Curated Shortlist',
        internal_notes: lead.internalNotes || '',
        status: lead.status,
        property_id: lead.propertyId || null,
      }),
    }).catch(() => {});
  },
};

export function createCmsRepository(): CmsRepository {
  // Uses local-preview persistent store immediately and automatically enables
  // Supabase REST sync hooks when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set.
  return {
    ...localRepository,
    provider: getBackendProviderName(),
  };
}

export const cmsRepository = createCmsRepository();
