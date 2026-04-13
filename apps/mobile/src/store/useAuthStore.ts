import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import type { UserProfile } from '@serendib/shared';

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  initialized: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  initialize: () => () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      loading: true,
      isAdmin: false,
      initialized: false,
      setUser: (user) => set({ user }),
      setProfile: (profile) => set({
        profile,
        isAdmin: profile?.role === 'admin' || profile?.role === 'super_admin',
      }),
      setLoading: (loading) => set({ loading }),
      initialize: () => {
        const unsubAuth = onAuthStateChanged(auth, (user) => {
          set({ user, loading: false, initialized: true });

          if (!user) {
            set({ profile: null, isAdmin: false });
            return;
          }

          // Listen to Firestore profile
          const unsubProfile = onSnapshot(doc(db, 'users', user.uid), (snap) => {
            const profile = snap.exists() ? (snap.data() as UserProfile) : null;
            set({ profile, isAdmin: profile?.role === 'admin' || profile?.role === 'super_admin' });
          });

          return unsubProfile;
        });

        return unsubAuth;
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ profile: state.profile }),
    }
  )
);
