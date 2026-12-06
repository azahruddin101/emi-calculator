import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const THEME_STORAGE_KEY = 'emi-theme';

const systemTheme = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

const applyTheme = (theme) => document.documentElement.classList.toggle('dark', theme === 'dark');

export const useThemeStore = create(
  persist(
    (set, get) => ({
      // First visit follows the OS setting; after a toggle, the choice is remembered.
      theme: systemTheme(),
      toggle: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
    }),
    { name: THEME_STORAGE_KEY },
  ),
);

applyTheme(useThemeStore.getState().theme);
useThemeStore.subscribe((s) => applyTheme(s.theme));
