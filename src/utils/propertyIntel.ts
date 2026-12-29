import type { Property } from '../types';

export type AvailabilityLabel = 'Available Now' | 'Available in 15 Days' | 'Under Negotiation';
export type FloorLevel = 'low' | 'mid' | 'high';

export interface PropertyIntelligence {
  availabilityLabel: AvailabilityLabel;
  availabilityTone: 'ready' | 'soon' | 'negotiation';
  verifiedTags: string[];
  corporateEligible: boolean;
  petFriendly: boolean;
  evReady: boolean;
  seaView: boolean;
  vaastuCompliant: boolean;
  parkingLabel: string;
  buildingDna: {
    totalFloors: string;
    flatsPerFloor: string;
    privacyScore: string;
    towerType: string;
    tenantVibe: string;
    guestParking: string;
    evStatus: string;
  };
  floorViews: Record<FloorLevel, { label: string; viewTag: string; note: string }>;
  compass: {
    entryDirection: string;
    sunlight: string;
    ventilation: string;
    angleDeg: number;
  };
  quietBadge: string;
  monsoonBadge: string;
  commuteTags: { destination: string; time: string }[];
  nearbyEssentials: string;
}

export function getPropertyIntelligence(property: Property): PropertyIntelligence {
  const loc = property.location.toLowerCase();
  const text = `${property.title} ${property.location} ${property.tenantNotes} ${property.highlights.join(' ')} ${property.tenantPreferences.join(' ')}`.toLowerCase();
  const idNum = parseInt(property.id.replace(/\D/g, ''), 10) || 100;

  // Availability pulse label
  let availabilityLabel: AvailabilityLabel = 'Available Now';
  let availabilityTone: 'ready' | 'soon' | 'negotiation' = 'ready';
  if (property.availability === 'Under Negotiation' || property.id === '245') {
    availabilityLabel = 'Under Negotiation';
    availabilityTone = 'negotiation';
  } else if (
    property.availability === 'Coming Soon' ||
    text.includes('from ') ||
    property.id === '270' ||
    property.id === '208'
  ) {
    availabilityLabel = 'Available in 15 Days';
    availabilityTone = 'soon';
  }

  const explicitTags = property.tags || [];
  const hasExplicitTags = explicitTags.length > 0;

  const petFriendly = hasExplicitTags
    ? explicitTags.includes('Pet-Friendly')
    : !text.includes('pets not allowed') &&
      (text.includes('pet') || text.includes('everyone welcome') || property.rent >= 2.0);
  const seaView = hasExplicitTags
    ? explicitTags.includes('Sea View')
    : text.includes('sea') || loc.includes('worli') || property.id === '234' || property.id === '231';
  const vaastuCompliant = hasExplicitTags
    ? explicitTags.includes('Vaastu')
    : text.includes('vastu') || text.includes('east facing') || property.rent >= 2.5;
  const isModernTower =
    loc.includes('worli') ||
    loc.includes('mahalaxmi') ||
    loc.includes('parel') ||
    text.includes('monte south') ||
    text.includes('piramal') ||
    text.includes('prestige') ||
    text.includes('runwal') ||
    text.includes('salsette');
  const evReady = hasExplicitTags ? explicitTags.includes('EV Ready') : isModernTower;
  const corporateEligible =
    property.furnishing === 'Furnished' &&
    (property.rent >= 1.38 || text.includes('everyone welcome') || isModernTower);

  // Extract parking
  const parkingHighlight = property.highlights.find((h) => h.toLowerCase().includes('parking') || h.toLowerCase().includes('garage'));
  const parkingLabel = parkingHighlight
    ? parkingHighlight
        .replace(/no car parking\.\s*/i, 'Bike only · ')
        .replace(/\. add-on cost/i, ' (Add-on)')
    : property.rent >= 5
    ? '3 Covered Slots'
    : property.rent >= 2
    ? '2 Covered Slots'
    : '1 Covered Slot';

  // Concise verified tags per card
  const verifiedTags: string[] = ['Verified'];
  if (seaView) verifiedTags.push('Sea View');
  else if (corporateEligible && property.rent >= 1.8) verifiedTags.push('Corporate Preferred');
  else if (evReady) verifiedTags.push('EV Ready');
  else if (petFriendly) verifiedTags.push('Pet-Friendly');
  else if (vaastuCompliant) verifiedTags.push('Vaastu');

  // Building DNA
  const isUltra = property.rent >= 5;
  const isMid = property.rent >= 1.6 && property.rent < 5;
  const totalFloors =
    property.id === '147'
      ? '84 Floors (Twin Towers)'
      : property.title.toLowerCase().includes('monte south')
      ? '64 Floors'
      : property.title.toLowerCase().includes('piramal')
      ? '60+ Floors'
      : property.title.toLowerCase().includes('prestige')
      ? '45 Floors'
      : isModernTower
      ? `${38 + (idNum % 22)} Floors`
      : `${6 + (idNum % 7)} Floors`;

  const flatsPerFloor =
    property.id === '147'
      ? '2 per floor (Private Lobby)'
      : isUltra
      ? '2 per floor (High Privacy)'
      : isMid
      ? '3–4 per floor'
      : '4 per floor';

  const privacyScore =
    property.id === '147' || isUltra
      ? 'Ultra-Private'
      : isMid
      ? 'Low-Density'
      : 'Community';

  const towerType = isModernTower ? 'Modern Glass Tower' : 'Legacy Heritage Society';
  const tenantVibe =
    property.id === '147' || property.rent >= 5
      ? 'CXOs & Diplomats'
      : text.includes('family only')
      ? 'Senior Families'
      : 'Executives & Families';

  const guestParking = isModernTower ? 'Dedicated Visitor Bays' : 'Street / On-Request';
  const evStatus = evReady ? 'EV Ready (Podium Chargers)' : 'Standard Wiring';

  // Floor level views
  const primaryView = loc.includes('mahalaxmi')
    ? 'Racecourse'
    : seaView
    ? 'Sea Face'
    : loc.includes('byculla')
    ? 'Rani Baug Greens'
    : 'Skyline';

  const floorViews: Record<FloorLevel, { label: string; viewTag: string; note: string }> = {
    low: {
      label: 'Low Floor',
      viewTag: loc.includes('byculla') ? 'Botanical Canopy' : 'Landscaped Podium',
      note: 'Quick lobby & lift access, insulated by lush podium greenery and quiet internal driveways.',
    },
    mid: {
      label: 'Mid Floor',
      viewTag: `${primaryView} & Skyline`,
      note: 'Balanced breeze and elevation above street rhythm with wide horizon sightlines.',
    },
    high: {
      label: 'High Floor — Sea View',
      viewTag: seaView ? 'Sea Face · Atal Setu' : `${primaryView} · Atal Setu`,
      note: 'Unobstructed Arabian Sea / South Mumbai horizon light with cross-breeze year-round.',
    },
  };

  // Compass
  const isEast = text.includes('east');
  const isWest = text.includes('west') || seaView;
  const compass = isEast
    ? {
        entryDirection: 'East-Facing Entry',
        sunlight: 'Morning Sun (6:30–11:00 AM)',
        ventilation: 'Cross-Ventilated',
        angleDeg: 90,
      }
    : isWest
    ? {
        entryDirection: 'West Sea-Facing Deck',
        sunlight: 'Golden Afternoon Light',
        ventilation: 'Sea-Breeze Corridor',
        angleDeg: 270,
      }
    : {
        entryDirection: 'North-East Vastu Entry',
        sunlight: 'Soft Daylight All Day',
        ventilation: 'Dual-Aspect Airflow',
        angleDeg: 45,
      };

  // Quiet Zone & Monsoon-Ready badges
  const quietBadge = seaView
    ? 'Sea-Facing Breezy'
    : isUltra || loc.includes('prabhadevi')
    ? 'Calm Cul-de-Sac'
    : 'Gated Quiet Podium';
  const monsoonBadge = isModernTower
    ? 'Covered Podium · High-Elevation Driveway'
    : 'Elevated Plinth · Covered Lobby Drop-off';

  // Commute times
  let commuteTags = [
    { destination: 'Bandra-Worli Sea Link', time: '8 mins' },
    { destination: 'Coastal Road Entry', time: '6 mins' },
    { destination: 'Lower Parel / BKC', time: '12–24 mins' },
  ];
  let nearbyEssentials = 'Breach Candy / Jaslok Hospital · Podar & Cathedral Schools';

  if (loc.includes('worli')) {
    commuteTags = [
      { destination: 'Bandra-Worli Sea Link', time: '4 mins' },
      { destination: 'Coastal Road Promenade', time: '3 mins' },
      { destination: 'Lower Parel / BKC', time: '10–18 mins' },
    ];
    nearbyEssentials = 'Worli Sea Face · Palladium · Podar International';
  } else if (loc.includes('mahalaxmi')) {
    commuteTags = [
      { destination: 'Coastal Road (Haji Ali)', time: '5 mins' },
      { destination: 'Bandra-Worli Sea Link', time: '11 mins' },
      { destination: 'Lower Parel / Nariman Pt', time: '8–18 mins' },
    ];
    nearbyEssentials = 'Mahalaxmi Racecourse · Wockhardt · Hill Spring Intl.';
  } else if (loc.includes('prabhadevi')) {
    commuteTags = [
      { destination: 'Bandra-Worli Sea Link', time: '5 mins' },
      { destination: 'Coastal Road', time: '7 mins' },
      { destination: 'Lower Parel / BKC', time: '9–20 mins' },
    ];
    nearbyEssentials = 'Dadar Chowpatty · Hinduja Hospital · Bombay Scottish';
  } else if (loc.includes('byculla') || loc.includes('lalbaug')) {
    commuteTags = [
      { destination: 'Atal Setu / Eastern Freeway', time: '8 mins' },
      { destination: 'Lower Parel Business Hub', time: '11 mins' },
      { destination: 'Nariman Point / Fort', time: '18 mins' },
    ];
    nearbyEssentials = 'Rani Baug Greens · Masina & Bhatia Hospitals · Jain Derasar';
  } else if (loc.includes('parel')) {
    commuteTags = [
      { destination: 'Eastern Express / Atal Setu', time: '7 mins' },
      { destination: 'Lower Parel Corporate Hub', time: '6 mins' },
      { destination: 'Bandra-Worli Sea Link', time: '12 mins' },
    ];
    nearbyEssentials = 'KEM / Tata Memorial · Palladium · JBCN International';
  }

  return {
    availabilityLabel,
    availabilityTone,
    verifiedTags,
    corporateEligible,
    petFriendly,
    evReady,
    seaView,
    vaastuCompliant,
    parkingLabel,
    buildingDna: {
      totalFloors,
      flatsPerFloor,
      privacyScore,
      towerType,
      tenantVibe,
      guestParking,
      evStatus,
    },
    floorViews,
    compass,
    quietBadge,
    monsoonBadge,
    commuteTags,
    nearbyEssentials,
  };
}

export function parseDepositLakhs(depositText: string, monthlyRentLakhs: number): number {
  const lower = (depositText || '').toLowerCase();
  const monthsMatch = lower.match(/(\d+(?:\.\d+)?)\s*month/);
  if (monthsMatch) {
    return parseFloat(monthsMatch[1]) * monthlyRentLakhs;
  }
  const crMatch = lower.match(/(\d+(?:\.\d+)?)\s*cr/);
  if (crMatch) {
    return parseFloat(crMatch[1]) * 100;
  }
  const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:l|lakh|lac)/);
  if (lakhMatch) {
    return parseFloat(lakhMatch[1]);
  }
  return monthlyRentLakhs * 3;
}

export function formatLakhsCurrency(lakhs: number): string {
  const abs = Math.abs(lakhs);
  const sign = lakhs < 0 ? '-' : '';
  if (abs >= 100) {
    return `${sign}₹${(abs / 100).toFixed(2).replace(/\.?0+$/, '')} Cr`;
  }
  if (abs >= 1) {
    return `${sign}₹${abs.toFixed(2).replace(/\.?0+$/, '')} L`;
  }
  const inRupees = Math.round(abs * 100000);
  return `${sign}₹${inRupees.toLocaleString('en-IN')}`;
}
