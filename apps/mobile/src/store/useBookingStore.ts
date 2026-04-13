import { create } from 'zustand';
import { calculatePrice } from '@serendib/shared';
import type { TravelPackage, TravelerInfo, BookingAddon, PriceBreakdown, ContactDetails } from '@serendib/shared';

export type BookingStep = 'travelers' | 'addons' | 'contact' | 'review' | 'confirmed';

interface BookingState {
  // Current package being booked
  package: TravelPackage | null;
  step: BookingStep;

  // Booking data
  travelDate: Date | null;
  returnDate: Date | null;
  travelers: TravelerInfo;
  selectedAddons: BookingAddon[];
  contactDetails: ContactDetails | null;
  promoCode: string | null;
  promoDiscount: { type: 'percentage' | 'fixed'; value: number } | null;

  // Computed
  priceBreakdown: PriceBreakdown | null;

  // Actions
  initBooking: (pkg: TravelPackage) => void;
  setTravelDate: (date: Date) => void;
  setTravelers: (travelers: TravelerInfo) => void;
  toggleAddon: (addon: BookingAddon) => void;
  setContactDetails: (details: ContactDetails) => void;
  setPromoCode: (code: string | null, discount: BookingState['promoDiscount']) => void;
  setStep: (step: BookingStep) => void;
  resetBooking: () => void;
}

const DEFAULT_TRAVELERS: TravelerInfo = { adults: 2, children: 0, infants: 0 };

export const useBookingStore = create<BookingState>((set, get) => ({
  package: null,
  step: 'travelers',
  travelDate: null,
  returnDate: null,
  travelers: DEFAULT_TRAVELERS,
  selectedAddons: [],
  contactDetails: null,
  promoCode: null,
  promoDiscount: null,
  priceBreakdown: null,

  initBooking: (pkg) => {
    const breakdown = calculatePrice(pkg.pricingTiers, DEFAULT_TRAVELERS, []);
    set({ package: pkg, step: 'travelers', travelers: DEFAULT_TRAVELERS, selectedAddons: [], contactDetails: null, promoCode: null, promoDiscount: null, priceBreakdown: breakdown });
  },

  setTravelDate: (date) => {
    const { package: pkg } = get();
    const returnDate = pkg ? new Date(date.getTime() + pkg.durationDays * 24 * 60 * 60 * 1000) : null;
    set({ travelDate: date, returnDate });
  },

  setTravelers: (travelers) => {
    const { package: pkg, selectedAddons, promoDiscount } = get();
    const breakdown = pkg ? calculatePrice(pkg.pricingTiers, travelers, selectedAddons, promoDiscount as never) : null;
    set({ travelers, priceBreakdown: breakdown });
  },

  toggleAddon: (addon) => {
    const { package: pkg, travelers, selectedAddons, promoDiscount } = get();
    const exists = selectedAddons.find(a => a.addonId === addon.addonId);
    const newAddons = exists ? selectedAddons.filter(a => a.addonId !== addon.addonId) : [...selectedAddons, addon];
    const breakdown = pkg ? calculatePrice(pkg.pricingTiers, travelers, newAddons, promoDiscount as never) : null;
    set({ selectedAddons: newAddons, priceBreakdown: breakdown });
  },

  setContactDetails: (details) => set({ contactDetails: details }),

  setPromoCode: (code, discount) => {
    const { package: pkg, travelers, selectedAddons } = get();
    const breakdown = pkg ? calculatePrice(pkg.pricingTiers, travelers, selectedAddons, discount as never) : null;
    set({ promoCode: code, promoDiscount: discount, priceBreakdown: breakdown });
  },

  setStep: (step) => set({ step }),

  resetBooking: () => set({
    package: null, step: 'travelers', travelDate: null, returnDate: null,
    travelers: DEFAULT_TRAVELERS, selectedAddons: [], contactDetails: null,
    promoCode: null, promoDiscount: null, priceBreakdown: null,
  }),
}));
