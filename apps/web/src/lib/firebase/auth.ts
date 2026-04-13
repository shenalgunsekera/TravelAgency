'use client';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from './config';
import type { UserProfile } from '@serendib/shared';

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signUpWithEmail(email: string, password: string, displayName: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  await createUserProfile(cred.user, 'email');
  return cred;
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  const profileSnap = await getDoc(doc(db, 'users', cred.user.uid));
  if (!profileSnap.exists()) {
    await createUserProfile(cred.user, 'google');
  }
  return cred;
}

export async function signOut() {
  document.cookie = 'firebase-auth-token=; path=/; max-age=0';
  return firebaseSignOut(auth);
}

export async function resetPassword(email: string) {
  return sendPasswordResetEmail(auth, email);
}

async function createUserProfile(user: User, provider: 'email' | 'google') {
  const profile: UserProfile = {
    uid: user.uid,
    email: user.email!,
    displayName: user.displayName || 'Traveler',
    photoURL: user.photoURL ?? undefined,
    role: 'user',
    preferredCurrency: 'USD',
    newsletterSubscribed: false,
    totalBookings: 0,
    totalSpent: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
    provider,
  };
  await setDoc(doc(db, 'users', user.uid), profile);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}
