export type PropertyCategory = '1bhk' | '2bhk' | '3bhk' | '4bhk';

export type AvailabilityStatus =
  | 'Available'
  | 'Available Now'
  | 'Recently Leased'
  | 'Rented'
  | 'Under Negotiation'
  | 'Coming Soon';

export type PropertyFurnishing = 'Furnished' | 'Semi-Furnished' | 'Bare Shell' | 'Unfurnished';

export type PropertyTag = 'Sea View' | 'Pet-Friendly' | 'Vaastu' | 'EV Ready';

export interface Property {
  id: string;
  title: string;
  category: PropertyCategory;
  location: string;
  bhk: string;
  carpet: string;
  deposit: string;
  furnishing: PropertyFurnishing;
  availability: AvailabilityStatus;
  tenantNotes: string;
  rent: number;
  rentBand?: string;
  image: string;
  gallery?: string[];
  videoUrl?: string;
  videos?: string[];
  highlights: string[];
  tenantPreferences: string[];
  furnitureInclusions: string[];
  tags?: PropertyTag[];
  showInHero?: boolean;
  signatureAddress?: boolean;
  privatePocket?: boolean;
  sortOrder?: number;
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

export type LeadStatus = 'New' | 'Contacted' | 'Visit Done' | 'Follow-up' | 'Closed';

export type LeadType =
  | 'Curated Shortlist'
  | 'Private Portfolio'
  | 'Matchmaker'
  | 'Landlord Mandate'
  | 'Property Inquiry';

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
  leadType?: LeadType;
  internalNotes?: string;
  status: LeadStatus;
  propertyId?: string;
}

export interface HeroSlideConfig {
  id: string;
  propertyId: string;
  image: string;
  label: string;
  title: string;
  location: string;
  meta: string;
  rentOverride?: string;
}

export interface ReelConfig {
  id: string;
  propertyId: string;
  title: string;
  location: string;
  duration: string;
  bhk: string;
  rentOverride?: string;
  image: string;
  coverImage?: string;
  videoUrl?: string;
}

export type ProximityKey =
  | 'coastal-road'
  | 'sea-link'
  | 'bkc'
  | 'lower-parel'
  | 'nariman-point'
  | 'schools';

export interface NeighborhoodConfig {
  label: string;
  match: string;
  tagline: string;
  towers: string;
  fallbackRange: string;
  image: string;
  landmarks?: string[];
  proximity?: Partial<Record<ProximityKey, string>>;
}

export interface AdvisoryPillar {
  title: string;
  desc: string;
}

export interface SectionVisibility {
  reels: boolean;
  neighborhoods: boolean;
  matchmaker: boolean;
  offMarket: boolean;
  landlordFunnel?: boolean;
  founder: boolean;
  recentlyLeased: boolean;
  contact: boolean;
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
  // Full CMS editable controls
  instagramUrl?: string;
  instagramHandle?: string;
  footerEmail?: string;
  footerTagline?: string;
  footerAreas?: string;
  copyrightText?: string;
  whatsappGreeting?: string;
  // Founder & Advisory
  founderName?: string;
  founderRole?: string;
  founderPhoto?: string;
  founderBio?: string;
  founderResponsePromise?: string;
  founderPartnersStat?: string;
  advisoryMonthlyRange?: string;
  advisoryActiveLabel?: string;
  advisoryPillars?: AdvisoryPillar[];
  // Off-Market Banner
  offMarketEyebrow?: string;
  offMarketHeadline?: string;
  offMarketCta?: string;
  offMarketWhatsappMsg?: string;
  // Section Headings
  listingsEyebrow?: string;
  listingsTitle?: string;
  trackRecordEyebrow?: string;
  trackRecordTitle?: string;
  contactEyebrow?: string;
  contactTitle?: string;
  contactSubtitle?: string;
  // Dynamic media sections
  heroSlides?: HeroSlideConfig[];
  reels?: ReelConfig[];
  neighborhoods?: NeighborhoodConfig[];
  sections?: SectionVisibility;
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
  | { view: 'admin-portal' };
