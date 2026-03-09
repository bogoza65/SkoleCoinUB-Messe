import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeId = 'default' | 'classroom' | 'space' | 'ocean';

export interface Theme {
  id: ThemeId;
  name: string;
  description: string;
  preview: string;
}

export const themes: Theme[] = [
  {
    id: 'default',
    name: 'Standard',
    description: 'Enkel og ren bakgrunn',
    preview: '🎨',
  },
  {
    id: 'classroom',
    name: 'Klasserom',
    description: 'Et koselig klasserom med tavle og bøker',
    preview: '📚',
  },
  {
    id: 'space',
    name: 'Verdensrom',
    description: 'Utforsk galaksen med stjerner og planeter',
    preview: '🚀',
  },
  {
    id: 'ocean',
    name: 'Hav',
    description: 'Dykk ned i havet med fisker og koraller',
    preview: '🐠',
  },
];

interface ThemeStore {
  selectedTheme: ThemeId;
  setTheme: (theme: ThemeId) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      selectedTheme: 'default',
      setTheme: (theme) => set({ selectedTheme: theme }),
    }),
    {
      name: 'student-theme',
    }
  )
);
