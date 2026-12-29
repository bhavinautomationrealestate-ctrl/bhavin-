import type {
  AdvisoryPillar,
  HeroSlideConfig,
  NeighborhoodConfig,
  ReelConfig,
  SectionVisibility,
  SiteSettings,
} from '../types';
import {
  FOUNDER_PORTRAIT_IMAGE,
  HERO_PANORAMA_IMAGES,
  NEIGHBORHOOD_IMAGES,
} from '../utils/propertyImages';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../utils/format';
import monteSouthLuxuryImg from '../assets/images/monte_south_luxury_1798544117977.jpg';

export const DEFAULT_SECTION_VISIBILITY: SectionVisibility = {
  reels: true,
  neighborhoods: true,
  matchmaker: true,
  offMarket: true,
  landlordFunnel: true,
  founder: true,
  recentlyLeased: true,
  contact: true,
};

export const DEFAULT_HERO_SLIDES: HeroSlideConfig[] = [
  {
    id: 'slide-1',
    propertyId: '146',
    image: HERO_PANORAMA_IMAGES.elDoradoPrabhadevi,
    label: 'Private Duplex · Prabhadevi',
    title: 'El Dorado',
    location: 'Prabhadevi, South Mumbai',
    meta: '4.5 BHK · 3,000 Sq. Ft.',
  },
  {
    id: 'slide-2',
    propertyId: '255',
    image: HERO_PANORAMA_IMAGES.worliSeaFace,
    label: 'Arabian Sea Views · Worli Sea Face',
    title: 'Worli Sea Face Penthouse',
    location: 'Worli Sea Face, South Mumbai',
    meta: 'Sea-Facing · Turn-Key Residence',
  },
  {
    id: 'slide-3',
    propertyId: '234',
    image: HERO_PANORAMA_IMAGES.prestigeMahalaxmi,
    label: 'Racecourse Horizon · Mahalaxmi',
    title: 'Prestige Jasdan',
    location: 'Mahalaxmi, South Mumbai',
    meta: '4.5 BHK · 2,300 Sq. Ft.',
  },
  {
    id: 'slide-4',
    propertyId: '270',
    image: HERO_PANORAMA_IMAGES.piramalAranya,
    label: 'Botanical Sanctuary · Byculla',
    title: 'Piramal Aranya',
    location: 'Byculla (E), South Mumbai',
    meta: '2 BHK · Rani Baug Greens',
  },
  {
    id: 'slide-5',
    propertyId: '213',
    image: HERO_PANORAMA_IMAGES.runwalNirvana,
    label: 'High-Floor Corner · Parel',
    title: 'Runwal Nirvana',
    location: 'Parel, South Mumbai',
    meta: '3 BHK · 1,080 Sq. Ft.',
  },
  {
    id: 'slide-6',
    propertyId: '147',
    image: HERO_PANORAMA_IMAGES.oberoiWorli,
    label: 'Iconic Sky Residence · Worli',
    title: 'Oberoi 360 West',
    location: 'Worli, South Mumbai',
    meta: '4.5 BHK · 5,500 Sq. Ft.',
  },
];

export const DEFAULT_REELS: ReelConfig[] = [
  {
    id: 'reel-meadows-khetwadi',
    propertyId: 'meadows-khetwadi-3bhk',
    title: 'Meadows',
    location: '11th Khetwadi · Designer 3 BHK',
    duration: '0:50',
    bhk: '3 BHK',
    rentOverride: 'On Request',
    image: '/assets/meadows-living.jpg',
    videoUrl: '/assets/aistudio/Meadows_11th_Khetwadi__3BHK_baf64a39.mp4',
  },
  {
    id: 'reel-chirag-heights-dadar',
    propertyId: 'chirag-heights-dadar-3bhk',
    title: 'Chirag Heights',
    location: 'Parsee Colony · Dadar East',
    duration: '1:05',
    bhk: '3 BHK',
    rentOverride: 'On Request',
    image: '/assets/chirag-view.jpg',
    videoUrl: '/assets/aistudio/Chirag_Heights_Dadar_3BHK_aec51588.mp4',
  },
  {
    id: 'reel-dhuleva-7',
    propertyId: 'dhuleva-7-babulnath',
    title: 'Dhuleva VII',
    location: 'Babulnath · Sea-Facing & Spa',
    duration: '1:13',
    bhk: '4 & 6 BHK',
    rentOverride: 'On Request',
    image: '/assets/drive/dhuleva-7-1.jpg',
    videoUrl: '/assets/drive/dhuleva-7.mp4',
  },
  {
    id: 'reel-dhuleva-232',
    propertyId: 'dhuleva-232-girgaon',
    title: 'Dhuleva 232',
    location: 'Girgaon · Sea-View Tower',
    duration: '0:24',
    bhk: '2–5.5 BHK',
    rentOverride: 'On Request',
    image: '/assets/drive/dhuleva-232-3.jpg',
    videoUrl: '/assets/drive/dhuleva-232.mp4',
  },
  {
    id: 'reel-lodha-evoq',
    propertyId: 'lodha-evoq-wadala-4bhk',
    title: 'Lodha EVOQ',
    location: 'Wadala NCP · Furnished 4 BHK',
    duration: '2:35',
    bhk: '4 BHK',
    rentOverride: 'On Request',
    image: '/assets/drive/lodha-evoq-3.jpg',
    videoUrl: '/assets/drive/lodha-evoq.mp4',
  },
  {
    id: 'reel-monte-south-6bhk',
    propertyId: 'monte-south-6bhk-28f',
    title: 'Monte South 28F',
    location: 'Byculla · Full-Floor 6 BHK',
    duration: '2:15',
    bhk: '6 BHK',
    rentOverride: 'On Request',
    image: '/assets/drive/monte-south-6bhk-2.jpg',
    videoUrl: '/assets/drive/monte-south-6bhk.mp4',
  },
  {
    id: 'reel-monte-south-2-3bhk',
    propertyId: 'monte-south-2-3bhk-drive',
    title: 'Monte South',
    location: 'Byculla · 2, 2.5, 3 & 3.5 BHK',
    duration: '0:49',
    bhk: '2–3.5 BHK',
    rentOverride: 'On Request',
    image: '/assets/drive/monte-south-2-3bhk-1.jpg',
    videoUrl: '/assets/drive/monte-south-2-3bhk.mp4',
  },
  {
    id: 'reel-monte-south-2bhk',
    propertyId: 'monte-south-2bhk-drive',
    title: 'Monte South',
    location: 'Byculla · High Floor 2 BHK',
    duration: '0:34',
    bhk: '2 BHK',
    rentOverride: 'On Request',
    image: monteSouthLuxuryImg,
    videoUrl: '/assets/drive/monte-south-2bhk.mp4',
  },
  {
    id: 'reel-onyx-charni',
    propertyId: 'onyx-charni-road-2bhk',
    title: 'Onyx',
    location: 'Charni Road · City View 2 BHK',
    duration: '0:53',
    bhk: '2 BHK',
    rentOverride: 'On Request',
    image: '/assets/drive/onyx-charni-road-cover.jpg',
    videoUrl: '/assets/drive/onyx-charni-road.mp4',
  },
  {
    id: 'reel-pg-house-matunga',
    propertyId: 'pg-house-matunga-2bhk',
    title: 'PG House',
    location: 'Matunga · Spacious 2 BHK',
    duration: '1:23',
    bhk: '2 BHK',
    rentOverride: 'On Request',
    image: '/assets/drive/pg-house-matunga-cover.jpg',
    videoUrl: '/assets/drive/pg-house-matunga.mp4',
  },
  {
    id: 'reel-sattava-sumera',
    propertyId: 'sattava-sumera-sewri',
    title: 'Sattava Sumera',
    location: 'Sewri · 3 BHK w/ Servant Room',
    duration: '1:23',
    bhk: '2 & 3 BHK',
    rentOverride: 'On Request',
    image: '/assets/drive/sattava-sumera-2.jpg',
    videoUrl: '/assets/drive/sattava-sumera.mp4',
  },
  {
    id: 'reel-shapoorji-open-secret',
    propertyId: 'shapoorji-open-secret-sewri',
    title: 'Open Secret',
    location: 'Sewri · Shapoorji Residences',
    duration: '0:48',
    bhk: '2–3 BHK',
    rentOverride: 'On Request',
    image: '/assets/drive/shapoorji-open-secret-1.jpg',
    videoUrl: '/assets/drive/shapoorji-open-secret.mp4',
  },
  {
    id: 'reel-worli',
    propertyId: '147',
    title: 'Oberoi 360 West',
    location: 'Worli · Arabian Sea Deck',
    duration: '0:32',
    bhk: '4.5 BHK',
    image: NEIGHBORHOOD_IMAGES.worli,
  },
  {
    id: 'reel-mahalaxmi',
    propertyId: '234',
    title: 'Prestige Jasdan',
    location: 'Mahalaxmi · Racecourse Light',
    duration: '0:28',
    bhk: '4.5 BHK',
    image: NEIGHBORHOOD_IMAGES.mahalaxmi,
  },
  {
    id: 'reel-prabhadevi',
    propertyId: '146',
    title: 'El Dorado',
    location: 'Prabhadevi · Private Duplex',
    duration: '0:35',
    bhk: '4.5 BHK',
    image: NEIGHBORHOOD_IMAGES.prabhadevi,
  },
  {
    id: 'reel-lower-parel',
    propertyId: '213',
    title: 'Runwal Nirvana',
    location: 'Lower Parel · Sky Horizon',
    duration: '0:26',
    bhk: '3 BHK',
    image: NEIGHBORHOOD_IMAGES.lowerParel,
  },
  {
    id: 'reel-byculla',
    propertyId: '270',
    title: 'Piramal Aranya',
    location: 'Byculla · Rani Baug Greens',
    duration: '0:30',
    bhk: '2 BHK',
    image: NEIGHBORHOOD_IMAGES.byculla,
  },
  {
    id: 'reel-colaba',
    propertyId: '263',
    title: 'Heritage Art Deco Tour',
    location: 'Colaba · Coastal Promenade',
    duration: '0:34',
    bhk: '3 BHK',
    rentOverride: 'On Request',
    image: NEIGHBORHOOD_IMAGES.colaba,
  },
];

export const DEFAULT_NEIGHBORHOODS: NeighborhoodConfig[] = [
  {
    label: 'Worli',
    match: 'worli',
    tagline: 'Sea-facing towers & Sea Link prestige',
    towers: 'Oberoi 360 West · Sea Face',
    fallbackRange: '₹1.8L–₹27L',
    image: NEIGHBORHOOD_IMAGES.worli,
    landmarks: ['Coastal Road', 'Bandra-Worli Sea Link', 'Podar International', 'Palladium'],
    proximity: {
      'coastal-road': '3 mins',
      'sea-link': '4 mins',
      bkc: '16 mins',
      'lower-parel': '8 mins',
      'nariman-point': '18 mins',
      schools: '6 mins',
    },
  },
  {
    label: 'Mahalaxmi',
    match: 'mahalaxmi',
    tagline: 'Racecourse greens & skyline views',
    towers: 'Prestige Jasdan · Piramal Mahalaxmi',
    fallbackRange: '₹2.9L–₹5.5L',
    image: NEIGHBORHOOD_IMAGES.mahalaxmi,
    landmarks: ['Mahalaxmi Racecourse', 'Coastal Road (Haji Ali)', 'Hill Spring Intl.'],
    proximity: {
      'coastal-road': '5 mins',
      'sea-link': '11 mins',
      bkc: '22 mins',
      'lower-parel': '6 mins',
      'nariman-point': '15 mins',
      schools: '8 mins',
    },
  },
  {
    label: 'Prabhadevi',
    match: 'prabhadevi',
    tagline: 'Serene coastal enclaves & duplexes',
    towers: 'El Dorado · Waterfront Decks',
    fallbackRange: '₹3.5L–₹6L+',
    image: NEIGHBORHOOD_IMAGES.prabhadevi,
    landmarks: ['Siddhivinayak Precinct', 'Dadar Chowpatty', 'Bombay Scottish'],
    proximity: {
      'coastal-road': '7 mins',
      'sea-link': '5 mins',
      bkc: '18 mins',
      'lower-parel': '9 mins',
      'nariman-point': '22 mins',
      schools: '7 mins',
    },
  },
  {
    label: 'Byculla',
    match: 'byculla',
    tagline: 'Botanical sanctuary & soaring clubs',
    towers: 'Piramal Aranya · Monte South',
    fallbackRange: '₹1.35L–₹4.5L',
    image: NEIGHBORHOOD_IMAGES.byculla,
    landmarks: ['Rani Baug Greens', 'Eastern Freeway', 'Atal Setu Link'],
    proximity: {
      'coastal-road': '14 mins',
      'sea-link': '16 mins',
      bkc: '24 mins',
      'lower-parel': '11 mins',
      'nariman-point': '18 mins',
      schools: '12 mins',
    },
  },
  {
    label: 'Lower Parel',
    match: 'parel',
    tagline: 'Corporate hub, fine dining & sky decks',
    towers: 'Runwal Nirvana · Peninsula Park',
    fallbackRange: '₹1.8L–₹4.5L',
    image: NEIGHBORHOOD_IMAGES.lowerParel,
    landmarks: ['Peninsula Corporate Park', 'Palladium & St. Regis', 'JBCN International'],
    proximity: {
      'coastal-road': '10 mins',
      'sea-link': '12 mins',
      bkc: '20 mins',
      'lower-parel': '4 mins',
      'nariman-point': '20 mins',
      schools: '6 mins',
    },
  },
  {
    label: 'Colaba',
    match: 'colaba',
    tagline: 'Heritage Art Deco & breezy sea promenades',
    towers: 'Cuffe Parade · Heritage Lanes',
    fallbackRange: '₹2.5L–₹12L+',
    image: NEIGHBORHOOD_IMAGES.colaba,
    landmarks: ['Marine Drive Promenade', 'Cathedral & John Connon', 'Nariman Point'],
    proximity: {
      'coastal-road': '8 mins',
      'sea-link': '22 mins',
      bkc: '32 mins',
      'lower-parel': '20 mins',
      'nariman-point': '6 mins',
      schools: '5 mins',
    },
  },
];

export const DEFAULT_ADVISORY_PILLARS = (reraId: string): AdvisoryPillar[] => [
  {
    title: 'Verified Inventory Only',
    desc: 'Every residence is vetted for ownership, building standards, and realistic pricing before it reaches your shortlist.',
  },
  {
    title: 'Co-Brokered Access',
    desc: 'Working closely with 10+ established local brokers to surface quiet, off-market apartments across premier towers.',
  },
  {
    title: 'End-to-End Execution',
    desc: 'Structured site visits, negotiation, corporate lease documentation, registered agreements, and handover handled personally.',
  },
  {
    title: 'MahaRERA Compliant',
    desc: `Operating with complete accountability and clear terms under MahaRERA Registration ID ${reraId}.`,
  },
];

export function resolveSiteCopy(settings: SiteSettings) {
  return {
    instagramUrl: settings.instagramUrl?.trim() || INSTAGRAM_URL,
    instagramHandle: settings.instagramHandle?.trim() || INSTAGRAM_HANDLE,
    footerEmail: settings.footerEmail?.trim() || 'hello@bhavinrealestate.in',
    footerTagline:
      settings.footerTagline?.trim() ||
      'Curated luxury rental brokerage serving South & Central Mumbai with verified inventory and direct landlord access.',
    footerAreas:
      settings.footerAreas?.trim() ||
      'Worli · Mahalaxmi · Prabhadevi · Byculla · Lower Parel · Colaba',
    copyrightText:
      settings.copyrightText?.trim() ||
      `© 2026 ${settings.businessName}. All rights reserved.`,
    whatsappGreeting:
      settings.whatsappGreeting?.trim() ||
      'Hi Bhavin, I am looking for a luxury rental in South Mumbai.',
    founderName: settings.founderName?.trim() || 'Bhavin Thakkar',
    founderRole: settings.founderRole?.trim() || 'Principal Advisor',
    founderPhoto: settings.founderPhoto?.trim() || FOUNDER_PORTRAIT_IMAGE,
    founderBio:
      settings.founderBio?.trim() ||
      'With deep hyperlocal focus across Worli, Mahalaxmi, Prabhadevi, Lower Parel, Byculla, and Colaba, Bhavin advises senior executives, relocating families, and diplomatic clients on verified South Mumbai leases. Every mandate is vetted personally—from landlord documentation and negotiation to registered agreement handover.',
    founderResponsePromise:
      settings.founderResponsePromise?.trim() ||
      'Typically replies within 15 mins on WhatsApp',
    founderPartnersStat: settings.founderPartnersStat?.trim() || '10+',
    advisoryMonthlyRange: settings.advisoryMonthlyRange?.trim() || '₹1L–₹27L+',
    advisoryActiveLabel: settings.advisoryActiveLabel?.trim() || 'Active Mandates',
    advisoryPillars:
      Array.isArray(settings.advisoryPillars) && settings.advisoryPillars.length > 0
        ? settings.advisoryPillars
        : DEFAULT_ADVISORY_PILLARS(settings.reraId),
    offMarketEyebrow: settings.offMarketEyebrow?.trim() || 'Private Pocket Listings',
    offMarketHeadline:
      settings.offMarketHeadline?.trim() ||
      "Looking for something ultra-discreet? Many of our ₹3L+ sea-facing residences aren't listed publicly.",
    offMarketCta: settings.offMarketCta?.trim() || 'Request Private Portfolio',
    offMarketWhatsappMsg:
      settings.offMarketWhatsappMsg?.trim() ||
      "Hi Bhavin, I'd like to request your private off-market portfolio for South Mumbai (₹3L+/mo residences).",
    listingsEyebrow: settings.listingsEyebrow?.trim() || 'Selected Residences',
    listingsTitle: settings.listingsTitle?.trim() || 'Available Portfolios',
    trackRecordEyebrow: settings.trackRecordEyebrow?.trim() || 'Track Record',
    trackRecordTitle: settings.trackRecordTitle?.trim() || 'Recently Leased Residences',
    contactEyebrow: settings.contactEyebrow?.trim() || 'Private Advisory',
    contactTitle: settings.contactTitle?.trim() || 'Request a Curated Shortlist',
    contactSubtitle:
      settings.contactSubtitle?.trim() ||
      'Share your preferred neighborhood, layout, and monthly rent. Receive landlord-verified options directly on WhatsApp.',
    heroSlides:
      Array.isArray(settings.heroSlides) && settings.heroSlides.length > 0
        ? settings.heroSlides
        : DEFAULT_HERO_SLIDES,
    reels:
      Array.isArray(settings.reels) && settings.reels.length > 0
        ? settings.reels
        : DEFAULT_REELS,
    neighborhoods:
      Array.isArray(settings.neighborhoods) && settings.neighborhoods.length > 0
        ? settings.neighborhoods
        : DEFAULT_NEIGHBORHOODS,
    sections: {
      ...DEFAULT_SECTION_VISIBILITY,
      ...(settings.sections || {}),
    },
  };
}
