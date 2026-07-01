/**
 * AGS Thangamaligai — Store: UI State (Zustand)
 *
 * Manages global UI elements such as the side navigation drawer state.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandAsyncStorage } from '../utils/storage';

interface UIState {
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  themeMode: 'light' | 'dark';
  setThemeMode: (mode: 'light' | 'dark') => void;
  toggleThemeMode: () => void;
  language: string;
  setLanguage: (lang: string) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
      themeMode: 'light',
      setThemeMode: (themeMode) => set({ themeMode }),
      toggleThemeMode: () =>
        set((state) => ({ themeMode: state.themeMode === 'light' ? 'dark' : 'light' })),
      language: 'English',
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'ags-ui-storage',
      storage: createJSONStorage(() => zustandAsyncStorage),
      partialize: (state) => ({
        themeMode: state.themeMode,
        language: state.language,
      }),
    }
  )
);
