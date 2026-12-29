export function formatRent(rentLakhs: number): string {
  if (!Number.isFinite(rentLakhs) || rentLakhs <= 0) return 'On Request';
  return `₹${rentLakhs % 1 === 0 ? rentLakhs.toFixed(0) : rentLakhs.toFixed(2).replace(/0$/, '')}L`;
}

export function formatPropertyRentDisplay(rentLakhs: number, rentBand?: string): { primary: string; showPerMonth: boolean } {
  if (rentBand && rentBand.trim()) {
    const clean = rentBand.trim().replace(/\s*\/\s*mo(nth)?$/i, '');
    const isRangeOrPrice = clean.includes('₹');
    return { primary: clean, showPerMonth: isRangeOrPrice && !clean.toLowerCase().includes('cr') };
  }
  if (Number.isFinite(rentLakhs) && rentLakhs > 0) {
    return { primary: formatRent(rentLakhs), showPerMonth: true };
  }
  return { primary: 'On Request', showPerMonth: false };
}

// Approximate INR -> USD conversion for Corporate / Expat Lease mode (1 USD ≈ ₹84)
const INR_PER_USD = 84;

export function formatRentUsd(rentLakhs: number): string {
  if (!Number.isFinite(rentLakhs) || rentLakhs <= 0) return 'Rate on request';
  const usd = Math.round(((rentLakhs * 100000) / INR_PER_USD) / 50) * 50;
  return `~$${usd.toLocaleString('en-US')}`;
}

export function formatDateLong(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function sanitizePhone(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

export const INSTAGRAM_URL = 'https://www.instagram.com/bhavinrealestate/';
export const INSTAGRAM_HANDLE = '@bhavinrealestate';

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const clean = sanitizePhone(whatsappNumber) || '919137848224';
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function mapLocationToLeadOption(location: string): string {
  const lower = location.toLowerCase();
  if (lower.includes('worli') || lower.includes('parel') || lower.includes('prabhadevi') || lower.includes('mahalaxmi')) {
    return 'Worli / Lower Parel / Prabhadevi';
  }
  if (lower.includes('colaba') || lower.includes('cuffe') || lower.includes('fort')) {
    return 'Colaba / Cuffe Parade / Fort';
  }
  if (lower.includes('marine') || lower.includes('nariman')) {
    return 'Marine Drive / Nariman Point';
  }
  if (lower.includes('dadar') || lower.includes('mahim') || lower.includes('byculla') || lower.includes('lalbaug')) {
    return 'Dadar / Mahim / Byculla';
  }
  if (lower.includes('bandra')) {
    return 'Bandra & Western Suburbs';
  }
  return 'Other Mumbai Location';
}

export function mapRentToBudgetOption(rent: number): string {
  if (rent < 2.0) return '₹1.5L - ₹2.0L';
  if (rent < 2.5) return '₹2.0L - ₹2.5L';
  if (rent < 3.5) return '₹2.5L - ₹3.5L';
  return '₹3.5L+';
}

export function mapBhkToConfigOption(bhk: string): string {
  if (bhk.startsWith('1')) return '1 BHK';
  if (bhk.startsWith('2')) return '2 BHK';
  if (bhk.startsWith('3')) return '3 BHK';
  if (bhk.startsWith('4')) return '4 BHK';
  return 'Penthouse / Large Format';
}

export function escapeCsvCell(value: string): string {
  const safe = String(value ?? '').replace(/"/g, '""');
  return `"${safe}"`;
}
