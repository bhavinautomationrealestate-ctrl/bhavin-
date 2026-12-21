export type PropertyCategory = '1bhk' | '2bhk' | '3bhk' | '4bhk';

export type AvailabilityStatus =
  | 'Available'
  | 'Rented'
  | 'Under Negotiation'
  | 'Coming Soon';

export interface Property {
  id: string;
  title: string;
  category: PropertyCategory;
  location: string;
  bhk: string;
  carpet: string;
  deposit: string;
  furnishing: 'Furnished' | 'Semi-Furnished' | 'Unfurnished';
  availability: AvailabilityStatus;
  tenantNotes: string;
  rent: number;
  image: string;
  gallery?: string[];
  videoUrl?: string;
  videos?: string[];
  highlights: string[];
  tenantPreferences: string[];
  furnitureInclusions: string[];
  featured: boolean;
  published: boolean;
}

export interface ClosedMandate {
  id: string;
  enclave: string;
  config: string;
  rent: string;
  outcome: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  date: string;
  author: string;
  authorRole: string;
  category: string;
  readTime: string;
  metaTitle: string;
  metaDescription: string;
  content: string;
  published: boolean;
}

export type LeadStatus = 'New' | 'Contacted' | 'Follow-up' | 'Closed';

export interface Lead {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  location: string;
  config: string;
  budget: string;
  message: string;
  source: string;
  status: LeadStatus;
  propertyId?: string;
}

export interface SiteSettings {
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  domain: string;
  reraId: string;
  address: string;
  heroTitle: string;
  heroDesc: string;
  heroFeaturedId?: string;
  founderQuote?: string;
}

export interface SiteBackupData {
  exportedAt: string;
  properties: Property[];
  blogs: BlogPost[];
  leads: Lead[];
  settings: SiteSettings;
  closings: ClosedMandate[];
  testimonials: Testimonial[];
}

export type AppRoute =
  | { view: 'home' }
  | { view: 'property'; id: string }
  | { view: 'blog' }
  | { view: 'blog-post'; id: string }
  | { view: 'admin' };
