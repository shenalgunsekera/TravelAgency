import {
  collection,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { TravelPackage, Booking } from '@serendib/shared';

export async function getPackages(filters?: { featured?: boolean; category?: string }) {
  const constraints: Parameters<typeof query>[1][] = [where('active', '==', true), orderBy('rating', 'desc')];
  if (filters?.featured) constraints.push(where('featured', '==', true));
  if (filters?.category) constraints.push(where('category', 'array-contains', filters.category));

  const q = query(collection(db, 'packages'), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as TravelPackage));
}

export async function getUserBookings(userId: string): Promise<Booking[]> {
  const q = query(collection(db, 'bookings'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Booking));
}

export async function createBooking(data: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>) {
  return addDoc(collection(db, 'bookings'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
