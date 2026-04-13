import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithCredential,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';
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
  // For Expo, use @react-native-google-signin/google-signin
  // This is a placeholder — configure with your web client ID
  throw new Error('Configure Google Sign-In with your client ID in app.json and GoogleSignIn.configure()');
}

export async function signOut() {
  return firebaseSignOut(auth);
}

async function createUserProfile(user: User, provider: 'email' | 'google') {
  const existing = await getDoc(doc(db, 'users', user.uid));
  if (existing.exists()) return;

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
