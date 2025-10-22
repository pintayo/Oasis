import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProgress, User, Session, TimerState } from '../types';
import { calculateXP, calculateLevel, didLevelUp } from '../utils/xpSystem';
import { calculateStreak } from '../utils/streakSystem';

interface AppState {
  user: User | null;
  progress: UserProgress | null;
  timerState: TimerState;
  selectedTheme: string;
  isOfflineMode: boolean;
  
  setUser: (user: User | null) => void;
  setProgress: (progress: UserProgress) => void;
  updateTimerState: (state: Partial<TimerState>) => void;
  decrementTimer: () => void;
  setSelectedTheme: (themeId: string) => void;
  
  completeSession: (durationMinutes: number) => Promise<{
    xpEarned: number;
    leveledUp: boolean;
    newLevel: number;
    streakIncremented: boolean;
  }>;
  
  loadLocalData: () => Promise<void>;
  saveLocalData: () => Promise<void>;
  
  resetTimer: () => void;
}

const DEFAULT_TIMER_DURATION = 25 * 60;

export const useStore = create<AppState>((set, get) => ({
  user: null,
  progress: null,
  timerState: {
    duration: DEFAULT_TIMER_DURATION,
    timeRemaining: DEFAULT_TIMER_DURATION,
    isRunning: false,
    isPaused: false,
  },
  selectedTheme: 'default',
  isOfflineMode: true,
  
  setUser: (user) => set({ user }),
  
  setProgress: (progress) => set({ progress }),
  
  updateTimerState: (state) => set((prev) => ({
    timerState: { ...prev.timerState, ...state }
  })),
  
  decrementTimer: () => set((state) => ({
    timerState: {
      ...state.timerState,
      timeRemaining: Math.max(0, state.timerState.timeRemaining - 1)
    }
  })),
  
  setSelectedTheme: async (themeId) => {
    set({ selectedTheme: themeId });
    await AsyncStorage.setItem('selectedTheme', themeId);
  },
  
  completeSession: async (durationMinutes) => {
    const { progress, user, timerState } = get();
    
    if (!progress) {
      return { xpEarned: 0, leveledUp: false, newLevel: 1, streakIncremented: false };
    }
    
    const isDev1SecTimer = timerState.duration === 1;
    const xpEarned = calculateXP(durationMinutes, isDev1SecTimer);
    const oldXP = progress.totalXP;
    const newXP = oldXP + xpEarned;
    const leveledUp = didLevelUp(oldXP, newXP);
    const newLevel = calculateLevel(newXP);
    
    let streakIncremented = false;
    let newStreak = user?.currentStreak || 0;
    
    if (user) {
      const streakData = calculateStreak(user.lastSessionDate);
      
      if (streakData.shouldResetStreak) {
        newStreak = 1;
        streakIncremented = true;
      } else if (streakData.shouldIncrementStreak) {
        newStreak = (user.currentStreak || 0) + 1;
        streakIncremented = true;
      }
      
      const updatedUser: User = {
        ...user,
        currentStreak: newStreak,
        longestStreak: Math.max(user.longestStreak, newStreak),
        lastSessionDate: new Date(),
      };
      
      set({ user: updatedUser });
    }
    
    const updatedProgress: UserProgress = {
      ...progress,
      totalXP: newXP,
      currentLevel: newLevel,
    };
    
    set({ progress: updatedProgress });
    
    await get().saveLocalData();
    
    return { xpEarned, leveledUp, newLevel, streakIncremented };
  },
  
  loadLocalData: async () => {
    try {
      const [userJson, progressJson, themeId] = await Promise.all([
        AsyncStorage.getItem('user'),
        AsyncStorage.getItem('progress'),
        AsyncStorage.getItem('selectedTheme'),
      ]);
      
      if (userJson) {
        const user = JSON.parse(userJson);
        if (user.lastSessionDate) {
          user.lastSessionDate = new Date(user.lastSessionDate);
        }
        set({ user });
      } else {
        const defaultUser: User = {
          id: 'local-user',
          email: 'offline@focusscape.app',
          createdAt: new Date(),
          currentStreak: 0,
          longestStreak: 0,
          lastSessionDate: null,
        };
        set({ user: defaultUser });
      }
      
      if (progressJson) {
        set({ progress: JSON.parse(progressJson) });
      } else {
        const defaultProgress: UserProgress = {
          userId: 'local-user',
          totalXP: 0,
          currentLevel: 1,
          unlockedThemes: ['default'],
          isPremium: false,
        };
        set({ progress: defaultProgress });
      }
      
      if (themeId) {
        set({ selectedTheme: themeId });
      }
    } catch (error) {
      console.error('Error loading local data:', error);
    }
  },
  
  saveLocalData: async () => {
    try {
      const { user, progress } = get();
      
      if (user) {
        await AsyncStorage.setItem('user', JSON.stringify(user));
      }
      
      if (progress) {
        await AsyncStorage.setItem('progress', JSON.stringify(progress));
      }
    } catch (error) {
      console.error('Error saving local data:', error);
    }
  },
  
  resetTimer: () => {
    set((state) => ({
      timerState: {
        ...state.timerState,
        timeRemaining: state.timerState.duration,
        isRunning: false,
        isPaused: false,
      }
    }));
  },
}));
