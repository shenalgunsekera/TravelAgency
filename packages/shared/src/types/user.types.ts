export type UserRole = 'user' | 'admin' | 'super_admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phone?: string;
  country?: string;
  role: UserRole;
  preferredCurrency: 'USD' | 'LKR' | 'EUR' | 'GBP';
  newsletterSubscribed: boolean;
  totalBookings: number;
  totalSpent: number;
  createdAt: unknown;
  updatedAt: unknown;
  lastLoginAt: unknown;
  provider: 'email' | 'google';
}
