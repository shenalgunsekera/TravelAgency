export type PackageCategory =
  | 'cultural'
  | 'adventure'
  | 'wildlife'
  | 'beach'
  | 'heritage'
  | 'honeymoon'
  | 'family'
  | 'luxury';

export type PackageDifficulty = 'easy' | 'moderate' | 'challenging';

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  meals: ('breakfast' | 'lunch' | 'dinner')[];
  accommodation: string;
  highlights: string[];
  imageUrl?: string;
}

export interface PricingTier {
  minPax: number;
  maxPax: number;
  pricePerPerson: number; // USD
}

export interface Addon {
  id: string;
  name: string;
  description: string;
  price: number;
  priceType: 'per_person' | 'per_group';
  imageUrl?: string;
  category: 'activity' | 'transport' | 'accommodation' | 'meal';
}

export interface TravelPackage {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: PackageCategory[];
  difficulty: PackageDifficulty;
  durationDays: number;
  durationNights: number;
  destinations: string[];
  coverImageUrl: string;
  galleryImages: string[];
  pricingTiers: PricingTier[];
  basePrice: number;
  addons: Addon[];
  itinerary: ItineraryDay[];
  includes: string[];
  excludes: string[];
  highlights: string[];
  maxGroupSize: number;
  minGroupSize: number;
  featured: boolean;
  active: boolean;
  rating: number;
  reviewCount: number;
  createdAt: unknown;
  updatedAt: unknown;
  createdBy: string;
}

export interface PackageReview {
  id: string;
  packageId: string;
  userId: string;
  authorName: string;
  authorPhotoUrl?: string;
  rating: number;
  title: string;
  comment: string;
  travelDate: unknown;
  createdAt: unknown;
  helpful: number;
}
