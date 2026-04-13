import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
  QueryConstraint,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './config';
import type { TravelPackage, Booking, UserProfile } from '@serendib/shared';

// ─── Packages ─────────────────────────────────────────────────────────────────

export async function getPackages(filters?: {
  featured?: boolean;
  category?: string;
  active?: boolean;
  limitCount?: number;
}): Promise<TravelPackage[]> {
  const constraints: QueryConstraint[] = [];
  if (filters?.active !== undefined) constraints.push(where('active', '==', filters.active));
  if (filters?.featured) constraints.push(where('featured', '==', true));
  if (filters?.category) constraints.push(where('category', 'array-contains', filters.category));
  // No orderBy — sort client-side to avoid composite index requirements
  const q = query(collection(db, 'packages'), ...constraints);
  const snap = await getDocs(q);
  let results = snap.docs.map(d => ({ id: d.id, ...d.data() } as TravelPackage));
  results.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  if (filters?.limitCount) results = results.slice(0, filters.limitCount);
  return results;
}

export async function getPackageBySlug(slug: string): Promise<TravelPackage | null> {
  const q = query(collection(db, 'packages'), where('slug', '==', slug), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as TravelPackage;
}

export async function getPackageById(id: string): Promise<TravelPackage | null> {
  const snap = await getDoc(doc(db, 'packages', id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as TravelPackage) : null;
}

export async function createPackage(data: Omit<TravelPackage, 'id' | 'createdAt' | 'updatedAt'>) {
  return addDoc(collection(db, 'packages'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updatePackage(id: string, data: Partial<TravelPackage>) {
  return updateDoc(doc(db, 'packages', id), { ...data, updatedAt: serverTimestamp() });
}

export async function deletePackage(id: string) {
  return deleteDoc(doc(db, 'packages', id));
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export async function createBooking(data: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>) {
  return addDoc(collection(db, 'bookings'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getUserBookings(userId: string): Promise<Booking[]> {
  const q = query(collection(db, 'bookings'), where('userId', '==', userId));
  const snap = await getDocs(q);
  const bookings = snap.docs.map(d => ({ id: d.id, ...d.data() } as Booking));
  // Sort client-side to avoid requiring a composite index
  return bookings.sort((a, b) => {
    const aTime = (a.createdAt as unknown as { seconds: number })?.seconds ?? 0;
    const bTime = (b.createdAt as unknown as { seconds: number })?.seconds ?? 0;
    return bTime - aTime;
  });
}

export async function getAllBookings(filters?: { status?: string; limitCount?: number }): Promise<Booking[]> {
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];
  if (filters?.status) constraints.unshift(where('status', '==', filters.status));
  if (filters?.limitCount) constraints.push(limit(filters.limitCount));
  const q = query(collection(db, 'bookings'), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Booking));
}

export async function updateBookingStatus(id: string, status: string, notes?: string) {
  return updateDoc(doc(db, 'bookings', id), {
    status,
    ...(notes !== undefined && { notes }),
    updatedAt: serverTimestamp(),
    ...(status === 'confirmed' && { confirmedAt: serverTimestamp() }),
    ...(status === 'cancelled' && { cancelledAt: serverTimestamp() }),
  });
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function getAllUsers(limitCount = 50): Promise<UserProfile[]> {
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data() as UserProfile);
}

export async function updateUserRole(uid: string, role: 'user' | 'admin' | 'super_admin') {
  return updateDoc(doc(db, 'users', uid), { role, updatedAt: serverTimestamp() });
}

// ─── Chat Sessions ─────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: 'user' | 'assistant' | 'admin';
  content: string;
  timestamp?: Timestamp;
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  userId?: string;
  userEmail?: string;
  userName?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  resolved?: boolean;
  unreadByAdmin?: boolean;
}

/** Save a message from the chatbot widget */
export async function saveChatMessage(sessionId: string, message: { role: string; content: string }) {
  const ref  = doc(db, 'chatbot_sessions', sessionId);
  const snap = await getDoc(ref);
  const msg  = { ...message, timestamp: serverTimestamp() };
  if (!snap.exists()) {
    await setDoc(ref, {
      messages: [msg],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      resolved: false,
      unreadByAdmin: message.role === 'user',
    });
  } else {
    const messages = snap.data().messages || [];
    await updateDoc(ref, {
      messages: [...messages, msg],
      updatedAt: serverTimestamp(),
      ...(message.role === 'user' && { unreadByAdmin: true }),
    });
  }
}

/** Get all chat sessions (for admin panel) */
export async function getAllChatSessions(): Promise<ChatSession[]> {
  const q    = query(collection(db, 'chatbot_sessions'), orderBy('updatedAt', 'desc'), limit(100));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatSession));
}

/** Admin: send a reply message to a chat session */
export async function sendAdminChatReply(sessionId: string, content: string) {
  const ref  = doc(db, 'chatbot_sessions', sessionId);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error('Session not found');
  const messages = snap.data().messages || [];
  await updateDoc(ref, {
    messages: [...messages, { role: 'admin', content, timestamp: Timestamp.now() }],
    updatedAt: serverTimestamp(),
    unreadByAdmin: false,
  });
}

/** Admin: mark chat session as resolved */
export async function resolveChatSession(sessionId: string) {
  return updateDoc(doc(db, 'chatbot_sessions', sessionId), {
    resolved: true,
    updatedAt: serverTimestamp(),
    unreadByAdmin: false,
  });
}

/** Real-time listener for a single chat session */
export function subscribeToChatSession(
  sessionId: string,
  callback: (session: ChatSession) => void
): Unsubscribe {
  return onSnapshot(doc(db, 'chatbot_sessions', sessionId), snap => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() } as ChatSession);
  });
}

/** Real-time listener for all chat sessions list */
export function subscribeToChatSessions(
  callback: (sessions: ChatSession[]) => void
): Unsubscribe {
  const q = query(collection(db, 'chatbot_sessions'), orderBy('updatedAt', 'desc'), limit(100));
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatSession)));
  });
}

// ─── Leads ────────────────────────────────────────────────────────────────────

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
export type LeadSource = 'contact_form' | 'package_inquiry' | 'chatbot' | 'manual';

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  packageInterest?: string;
  source: LeadSource;
  status: LeadStatus;
  notes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export async function createLead(data: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) {
  return addDoc(collection(db, 'leads'), {
    ...data,
    status: data.status || 'new',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getAllLeads(): Promise<Lead[]> {
  const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Lead));
}

export async function updateLead(id: string, data: Partial<Pick<Lead, 'status' | 'notes'>>) {
  return updateDoc(doc(db, 'leads', id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteLead(id: string) {
  return deleteDoc(doc(db, 'leads', id));
}

export function subscribeToLeads(callback: (leads: Lead[]) => void): Unsubscribe {
  const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Lead)));
  });
}

// ─── Promo Codes ─────────────────────────────────────────────────────────────

export async function validatePromoCode(code: string) {
  const q    = query(collection(db, 'promos'), where('code', '==', code.toUpperCase()), where('active', '==', true), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const promo = snap.docs[0].data();
  const now   = Timestamp.now();
  if (promo.validFrom > now || promo.validUntil < now) return null;
  if (promo.currentUses >= promo.maxUses) return null;
  return {
    id: snap.docs[0].id,
    code: promo.code as string,
    discountType: promo.discountType as 'percentage' | 'fixed',
    discountValue: promo.discountValue as number,
  };
}
