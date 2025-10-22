export interface UserProgress {
  id?: string;
  userId: string;
  totalXP: number;
  currentLevel: number;
  unlockedThemes: string[];
  isPremium: boolean;
}

export interface Session {
  id?: string;
  userId: string;
  durationMinutes: number;
  xpEarned: number;
  completedAt: Date;
}

export interface User {
  id: string;
  email: string;
  createdAt: Date;
  currentStreak: number;
  longestStreak: number;
  lastSessionDate: Date | null;
}

export interface TimerState {
  duration: number;
  timeRemaining: number;
  isRunning: boolean;
  isPaused: boolean;
}

export interface Theme {
  id: string;
  name: string;
  unlockLevel: number;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    accent: string;
  };
  isPremium: boolean;
}

export interface Resources {
  wood: number;
  stone: number;
  coins: number;
}

export interface PlacedBuilding {
  id: string;
  buildingType: string;
  gridX: number;
  gridY: number;
  placedAt: Date;
}

export interface Companion {
  type: 'dog' | 'horse';
  name: string;
  happiness: number;
  lastInteraction: Date | null;
  unlocked: boolean;
}

export interface IslandState {
  resources: Resources;
  placedBuildings: PlacedBuilding[];
  unlockedBuildings: string[];
  companions: Companion[];
}
