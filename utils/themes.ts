import { Theme } from '../types';

export const THEMES: Theme[] = [
  {
    id: 'default',
    name: 'Forest Dawn',
    unlockLevel: 1,
    colors: {
      primary: '#4CAF50',
      secondary: '#81C784',
      background: '#E8F5E9',
      accent: '#2E7D32',
    },
    isPremium: false,
  },
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    unlockLevel: 5,
    colors: {
      primary: '#2196F3',
      secondary: '#64B5F6',
      background: '#E3F2FD',
      accent: '#1565C0',
    },
    isPremium: false,
  },
  {
    id: 'sunset',
    name: 'Golden Sunset',
    unlockLevel: 10,
    colors: {
      primary: '#FF9800',
      secondary: '#FFB74D',
      background: '#FFF3E0',
      accent: '#E65100',
    },
    isPremium: false,
  },
  {
    id: 'midnight',
    name: 'Midnight Sky',
    unlockLevel: 15,
    colors: {
      primary: '#673AB7',
      secondary: '#9575CD',
      background: '#EDE7F6',
      accent: '#4527A0',
    },
    isPremium: true,
  },
];

export const getAvailableThemes = (currentLevel: number, isPremium: boolean): Theme[] => {
  return THEMES.filter(theme => {
    if (theme.isPremium && !isPremium) return false;
    return currentLevel >= theme.unlockLevel;
  });
};

export const getThemeById = (themeId: string): Theme => {
  return THEMES.find(theme => theme.id === themeId) || THEMES[0];
};
