import type { Property } from '../types';
import seaViewLiving from '../assets/images/luxury_sea_view_living_1797616974479.jpg';
import skylinePenthouse from '../assets/images/mumbai_skyline_penthouse_1797616973514.jpg';
import residence3bhk from '../assets/images/modern_3bhk_residence_1797616975462.jpg';
import bedroomSuite from '../assets/images/luxury_bedroom_suite_1797616974849.jpg';
import living2bhk from '../assets/images/modern_2bhk_living_1797616976034.jpg';
import boutique1bhk from '../assets/images/boutique_1bhk_apartment_1797616980390.jpg';
import heroTwilightWorli from '../assets/images/hero_twilight_worli_1797688794405.jpg';
import heroGoldenMahalaxmi from '../assets/images/hero_golden_mahalaxmi_1797688818097.jpg';
import neighborhoodWorliAerial from '../assets/images/neighborhood_worli_aerial_1797689756884.jpg';
import neighborhoodPrabhadeviTerrace from '../assets/images/neighborhood_prabhadevi_terrace_1797689755375.jpg';
import neighborhoodBycullaHeritage from '../assets/images/neighborhood_byculla_heritage_1797689756150.jpg';
import neighborhoodMahalaxmiRacecourse from '../assets/images/neighborhood_mahalaxmi_racecourse_1797689792324.jpg';
import neighborhoodLowerParel from '../assets/images/neighborhood_lower_parel_1797765412691.jpg';
import neighborhoodColabaHeritage from '../assets/images/neighborhood_colaba_heritage_1797765413151.jpg';
import advisoryStudioLounge from '../assets/images/advisory_studio_lounge_1797689756967.jpg';
import marbleKitchenDining from '../assets/images/luxury_marble_kitchen_dining_1797689794617.jpg';
import founderPortrait from '../assets/images/bhavin_founder_portrait_1797790697946.jpg';
import residenceHeritage1bhk from '../assets/images/residence_heritage_1bhk_1797765413989.jpg';
import residenceGarden2bhk from '../assets/images/residence_garden_2bhk_1797765413945.jpg';
import residenceCorner3bhk from '../assets/images/residence_corner_3bhk_1797765414187.jpg';

export const HERO_PANORAMA_IMAGES = {
  oberoiWorli: heroTwilightWorli,
  prestigeMahalaxmi: heroGoldenMahalaxmi,
  elDoradoPrabhadevi: skylinePenthouse,
  piramalAranya: residenceGarden2bhk,
  runwalNirvana: residenceCorner3bhk,
  worliSeaFace: seaViewLiving,
};

export const NEIGHBORHOOD_IMAGES = {
  worli: neighborhoodWorliAerial,
  mahalaxmi: neighborhoodMahalaxmiRacecourse,
  prabhadevi: neighborhoodPrabhadeviTerrace,
  byculla: neighborhoodBycullaHeritage,
  lowerParel: neighborhoodLowerParel,
  colaba: neighborhoodColabaHeritage,
};

export const ADVISORY_STUDIO_IMAGE = advisoryStudioLounge;
export const FOUNDER_PORTRAIT_IMAGE = founderPortrait;

// Distinct 1-to-1 photo assignment across all 19 default listings (zero duplicates, zero blanks)
const UNIQUE_LISTING_IMAGES: Record<string, string> = {
  '249': residenceHeritage1bhk,        // Nekjat Maratha Sadan (1 BHK, Lalbaug)
  '268': boutique1bhk,                 // Ajay Apartment (1 BHK, Byculla E)
  '239': residenceGarden2bhk,          // Monte South, T2 (2 BHK, Byculla W)
  '270': neighborhoodBycullaHeritage,  // Piramal Aranya, Ahan (2 BHK, Byculla E)
  '208': living2bhk,                   // Salsette (2 BHK, Byculla E)
  '267': marbleKitchenDining,          // Monte South, T1 (2.5 BHK, Byculla W)
  '255': seaViewLiving,                // Himalaya (2 BHK, Worli Seaface)
  '265': bedroomSuite,                 // Monte South, T1 (2.5 BHK, Byculla W)
  '269': neighborhoodLowerParel,       // Monte South, T2 (3 BHK, Byculla 2)
  '213': residenceCorner3bhk,          // Runwal Nirvana (3 BHK, Parel)
  '266': advisoryStudioLounge,         // Monte South, T2 (3 BHK, Byculla W)
  '263': neighborhoodColabaHeritage,   // Piramal Aranya, Arav (3 BHK, Byculla E)
  '92': residence3bhk,                 // Monte South, T1 (3.5 BHK, Byculla W)
  '245': neighborhoodPrabhadeviTerrace,// Monte South, T1 (3.5 BHK, Byculla W)
  '189': neighborhoodMahalaxmiRacecourse, // Piramal Mahalaxmi, South (3 BHK)
  '231': neighborhoodWorliAerial,      // Prestige Jasdan (3.5 BHK, Mahalaxmi)
  '234': heroGoldenMahalaxmi,          // Prestige Jasdan (4.5 BHK, Mahalaxmi)
  '146': skylinePenthouse,             // El Dorado (4.5 BHK Duplex, Prabhadevi)
  '147': heroTwilightWorli,            // Oberoi 360 West (4.5 BHK, Worli)
};

const FALLBACK_CYCLE: string[] = [
  residenceCorner3bhk,
  residenceGarden2bhk,
  seaViewLiving,
  residence3bhk,
  marbleKitchenDining,
  living2bhk,
  bedroomSuite,
  residenceHeritage1bhk,
  boutique1bhk,
  skylinePenthouse,
];

export const EDITORIAL_PHOTO_PRESETS = [
  { label: 'Worli Twilight', src: heroTwilightWorli },
  { label: 'Mahalaxmi Golden', src: heroGoldenMahalaxmi },
  { label: 'Sea View Living', src: seaViewLiving },
  { label: 'Corner 3 BHK', src: residenceCorner3bhk },
  { label: 'Garden 2 BHK', src: residenceGarden2bhk },
  { label: 'Heritage 1 BHK', src: residenceHeritage1bhk },
  { label: 'Skyline Terrace', src: skylinePenthouse },
  { label: 'Marble Kitchen', src: marbleKitchenDining },
  { label: '3 BHK Residence', src: residence3bhk },
  { label: 'Master Suite', src: bedroomSuite },
  { label: '2 BHK Living', src: living2bhk },
  { label: 'Boutique 1 BHK', src: boutique1bhk },
  { label: 'Lower Parel Skyline', src: neighborhoodLowerParel },
  { label: 'Colaba Art Deco', src: neighborhoodColabaHeritage },
  { label: 'Advisory Lounge', src: advisoryStudioLounge },
];

export function getDefaultPropertyImage(property: Pick<Property, 'id' | 'category' | 'location'>): string {
  if (UNIQUE_LISTING_IMAGES[property.id]) {
    return UNIQUE_LISTING_IMAGES[property.id];
  }
  const idNum = Math.abs(parseInt(property.id.replace(/\D/g, ''), 10) || 0);
  if (property.category === '1bhk') {
    return idNum % 2 === 0 ? boutique1bhk : residenceHeritage1bhk;
  }
  if (property.category === '4bhk') {
    return idNum % 2 === 0 ? skylinePenthouse : heroTwilightWorli;
  }
  return FALLBACK_CYCLE[idNum % FALLBACK_CYCLE.length];
}

export function resolvePropertyImage(property: Property): string {
  return property.image && property.image.trim().length > 0
    ? property.image
    : getDefaultPropertyImage(property);
}

export function resolvePropertyGallery(property: Property): string[] {
  const cover = resolvePropertyImage(property);
  const custom = (property.gallery || []).map((s) => s.trim()).filter(Boolean);
  if (custom.length > 0) {
    return Array.from(new Set([cover, ...custom]));
  }

  const fallbackPool =
    property.category === '4bhk'
      ? [cover, residenceCorner3bhk, marbleKitchenDining, bedroomSuite]
      : property.category === '3bhk'
      ? [cover, residenceCorner3bhk, marbleKitchenDining, bedroomSuite]
      : property.category === '2bhk'
      ? [cover, residenceGarden2bhk, marbleKitchenDining, bedroomSuite]
      : [cover, residenceHeritage1bhk, marbleKitchenDining, advisoryStudioLounge];

  return Array.from(new Set(fallbackPool));
}
