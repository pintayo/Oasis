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
