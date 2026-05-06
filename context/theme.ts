// context/theme.ts
import { create } from 'zustand';

type Theme = 'light' | 'dark' | 'purple' | 'blue' | 'green';

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: 'light',
  setTheme: (theme) => set({ theme }),
}));

export const themes = {
  light: {
    background: '#F8FAFC',
    card: '#FFFFFF',
    text: '#1E293B',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E2E8F0',
    primary: '#2563EB',
  },
  dark: {
    background: '#0F172A',
    card: '#1E293B',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    border: '#334155',
    tabBar: '#1E293B',
    tabBarBorder: '#334155',
    primary: '#3B82F6',
  },
  purple: {
    background: '#1E1B3A',
    card: '#2D1B69',
    text: '#E9D8FD',
    textSecondary: '#B794F4',
    border: '#6B46C1',
    tabBar: '#2D1B69',
    tabBarBorder: '#6B46C1',
    primary: '#8B5CF6',
  },
  blue: {
    background: '#0C1A2B',
    card: '#0F2942',
    text: '#DBEAFE',
    textSecondary: '#93C5FD',
    border: '#2563EB',
    tabBar: '#0F2942',
    tabBarBorder: '#2563EB',
    primary: '#3B82F6',
  },
  green: {
    background: '#0F241A',
    card: '#134D3A',
    text: '#D1FAE5',
    textSecondary: '#6EE7B7',
    border: '#10B981',
    tabBar: '#134D3A',
    tabBarBorder: '#10B981',
    primary: '#10B981',
  },
};