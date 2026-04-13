export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'deposit_paid'
  | 'fully_paid'
  | 'cancelled'
  | 'completed'
  | 'refunded';

export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'refunded';

export interface TravelerInfo {
  adults: number;
  children: number;
  infants: number;
}

export interface BookingAddon {
  addonId: string;
  name: string;
  price: number;
  priceType: 'per_person' | 'per_group';
  quantity: number;
}

export interface PriceBreakdown {
  basePricePerPerson: number;
  adults: number;
  children: number;
  infants: number;
  adultSubtotal: number;
  childSubtotal: number;
  addonTotal: number;
  promoDiscount: number;
  subtotal: number;
  taxes: number;
  total: number;
  currency: 'USD';
}

export interface ContactDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  specialRequests?: string;
}

export interface Booking {
  id: string;
  bookingRef: string;
  userId: string;
  packageId: string;
  packageTitle: string;
  packageSlug: string;
  coverImageUrl: string;
  travelDate: unknown;
  returnDate: unknown;
  travelers: TravelerInfo;
  selectedAddons: BookingAddon[];
  contactDetails: ContactDetails;
  priceBreakdown: PriceBreakdown;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  promoCode?: string;
  notes?: string;
  createdAt: unknown;
  updatedAt: unknown;
  confirmedAt?: unknown;
  cancelledAt?: unknown;
  cancellationReason?: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minBookingValue: number;
  maxUses: number;
  currentUses: number;
  validFrom: unknown;
  validUntil: unknown;
  active: boolean;
}
