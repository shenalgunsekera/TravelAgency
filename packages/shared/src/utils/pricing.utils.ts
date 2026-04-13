import type { PricingTier, Addon } from '../types/package.types';
import type { TravelerInfo, BookingAddon, PriceBreakdown, PromoCode } from '../types/booking.types';

export const VAT_RATE = 0.15;
export const CHILD_DISCOUNT = 0.5; // Children get 50% off

export function resolvePricingTier(tiers: PricingTier[], totalAdultPax: number): PricingTier | null {
  return tiers.find(tier => totalAdultPax >= tier.minPax && totalAdultPax <= tier.maxPax) ?? tiers[tiers.length - 1] ?? null;
}

export function calculatePrice(
  pricingTiers: PricingTier[],
  travelers: TravelerInfo,
  selectedAddons: BookingAddon[],
  promo?: Pick<PromoCode, 'discountType' | 'discountValue'> | null
): PriceBreakdown {
  const { adults, children, infants } = travelers;
  const tier = resolvePricingTier(pricingTiers, adults || 1);
  const basePricePerPerson = tier?.pricePerPerson ?? 0;

  const adultSubtotal = basePricePerPerson * adults;
  const childSubtotal = basePricePerPerson * CHILD_DISCOUNT * children;
  // Infants are free

  const packageSubtotal = adultSubtotal + childSubtotal;

  // Addons
  const addonTotal = selectedAddons.reduce((sum, addon) => {
    if (addon.priceType === 'per_person') {
      return sum + addon.price * addon.quantity * (adults + children);
    }
    return sum + addon.price * addon.quantity;
  }, 0);

  const subtotalBeforePromo = packageSubtotal + addonTotal;

  // Promo discount
  let promoDiscount = 0;
  if (promo) {
    if (promo.discountType === 'percentage') {
      promoDiscount = subtotalBeforePromo * (promo.discountValue / 100);
    } else {
      promoDiscount = Math.min(promo.discountValue, subtotalBeforePromo);
    }
  }

  const subtotal = subtotalBeforePromo - promoDiscount;
  const taxes = subtotal * VAT_RATE;
  const total = subtotal + taxes;

  return {
    basePricePerPerson,
    adults,
    children,
    infants,
    adultSubtotal,
    childSubtotal,
    addonTotal,
    promoDiscount,
    subtotal,
    taxes,
    total,
    currency: 'USD',
  };
}

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateBookingRef(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 90000) + 10000;
  return `SL-${year}-${random}`;
}
