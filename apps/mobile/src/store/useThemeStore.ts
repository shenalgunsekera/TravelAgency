import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';

type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'system',
      resolvedTheme: (Appearance.getColorScheme() ?? 'light') as 'light' | 'dark',
      setTheme: (theme: Theme) => {
        const resolved = theme === 'system'
          ? ((Appearance.getColorScheme() ?? 'light') as 'light' | 'dark')
          : theme;
        set({ theme, resolvedTheme: resolved });
      },
    }),
    {
      name: 'theme-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
