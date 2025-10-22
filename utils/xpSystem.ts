import { DEV_MODE, DEV_XP_PER_SECOND } from './devConfig';

const XP_PER_MINUTE = 10;
const XP_PER_LEVEL = 100;

export const calculateXP = (minutes: number, isDev1SecTimer: boolean = false): number => {
  if (DEV_MODE && isDev1SecTimer) {
    return DEV_XP_PER_SECOND;
  }
  return Math.floor(minutes * XP_PER_MINUTE);
};

export const calculateLevel = (totalXP: number): number => {
  return Math.floor(totalXP / XP_PER_LEVEL) + 1;
};

export const getXPForNextLevel = (currentLevel: number): number => {
  return currentLevel * XP_PER_LEVEL;
};

export const getXPProgressInCurrentLevel = (totalXP: number): {
  currentLevelXP: number;
  nextLevelXP: number;
  progress: number;
} => {
  const currentLevel = calculateLevel(totalXP);
  const xpForCurrentLevel = (currentLevel - 1) * XP_PER_LEVEL;
  const xpForNextLevel = currentLevel * XP_PER_LEVEL;
  const currentLevelXP = totalXP - xpForCurrentLevel;
  const progress = currentLevelXP / XP_PER_LEVEL;

  return {
    currentLevelXP,
    nextLevelXP: XP_PER_LEVEL,
    progress,
  };
};

export const didLevelUp = (oldXP: number, newXP: number): boolean => {
  const oldLevel = calculateLevel(oldXP);
  const newLevel = calculateLevel(newXP);
  return newLevel > oldLevel;
};
