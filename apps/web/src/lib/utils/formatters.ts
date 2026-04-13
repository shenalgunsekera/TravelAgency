export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

export function formatShortDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDuration(days: number): string {
  const nights = days - 1;
  return `${days} Day${days > 1 ? 's' : ''} / ${nights} Night${nights > 1 ? 's' : ''}`;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

export function getPriceRange(pricingTiers: { pricePerPerson: number }[]): { min: number; max: number } {
  if (!pricingTiers || pricingTiers.length === 0) return { min: 0, max: 0 };
  const prices = pricingTiers.map(t => t.pricePerPerson).filter(p => p > 0);
  if (prices.length === 0) return { min: 0, max: 0 };
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function formatPriceRange(
  pricingTiers: { pricePerPerson: number }[],
  fallbackPrice?: number
): string {
  const { min, max } = getPriceRange(pricingTiers);
  if (min === 0 && fallbackPrice) return `From ${formatCurrency(fallbackPrice)}`;
  if (min === max || max === 0) return `From ${formatCurrency(min)}`;
  return `${formatCurrency(min)} – ${formatCurrency(max)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}
