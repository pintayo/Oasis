import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProgress, User, Session, TimerState, IslandState, Resources, PlacedBuilding, Companion } from '../types';
import { calculateXP, calculateLevel, didLevelUp } from '../utils/xpSystem';
import { calculateStreak } from '../utils/streakSystem';
import { RESOURCE_REWARDS_PER_SESSION, canAffordBuilding, subtractCost, getBuildingsUnlockedAtLevel } from '../utils/buildings';

interface AppState {
  user: User | null;
  progress: UserProgress | null;
  timerState: TimerState;
  selectedTheme: string;
  isOfflineMode: boolean;
  island: IslandState;
  darkModePreference: 'system' | 'light' | 'dark';
  
  setUser: (user: User | null) => void;
  setProgress: (progress: UserProgress) => void;
  updateTimerState: (state: Partial<TimerState>) => void;
  decrementTimer: () => void;
  setSelectedTheme: (themeId: string) => void;
  setDarkModePreference: (preference: 'system' | 'light' | 'dark') => void;
  
  completeSession: (durationMinutes: number) => Promise<{
    xpEarned: number;
    leveledUp: boolean;
    newLevel: number;
    streakIncremented: boolean;
    resourcesEarned: Resources;
    newlyUnlockedBuildings: string[];
  }>;
  
  placeBuilding: (buildingType: string, gridX: number, gridY: number) => boolean;
  interactWithCompanion: (companionType: 'dog' | 'horse') => void;
  
  loadLocalData: () => Promise<void>;
  saveLocalData: () => Promise<void>;
  
  resetTimer: () => void;
}

const DEFAULT_TIMER_DURATION = 25 * 60;

const DEFAULT_ISLAND_STATE: IslandState = {
  resources: { wood: 0, stone: 0, coins: 0 },
  placedBuildings: [],
  unlockedBuildings: [],
  companions: [
    { type: 'dog', name: 'Max', happiness: 100, lastInteraction: null, unlocked: false },
    { type: 'horse', name: 'Spirit', happiness: 100, lastInteraction: null, unlocked: false },
  ],
};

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
  island: DEFAULT_ISLAND_STATE,
  darkModePreference: 'system',
  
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

  setDarkModePreference: async (preference) => {
    set({ darkModePreference: preference });
    await AsyncStorage.setItem('darkModePreference', preference);
  },
  
  completeSession: async (durationMinutes) => {
    const { progress, user, timerState, island } = get();
    
    if (!progress) {
      return {
        xpEarned: 0,
        leveledUp: false,
        newLevel: 1,
        streakIncremented: false,
        resourcesEarned: { wood: 0, stone: 0, coins: 0 },
        newlyUnlockedBuildings: [],
      };
    }
    
    const isDev1SecTimer = timerState.duration === 1;
    const xpEarned = calculateXP(durationMinutes, isDev1SecTimer);
    const oldXP = progress.totalXP;
    const newXP = oldXP + xpEarned;
    const leveledUp = didLevelUp(oldXP, newXP);
    const oldLevel = calculateLevel(oldXP);
    const newLevel = calculateLevel(newXP);
    
    const BASE_SESSION_MINUTES = 25;
    const sessionRatio = durationMinutes / BASE_SESSION_MINUTES;
    const resourcesEarned = {
      wood: Math.floor(RESOURCE_REWARDS_PER_SESSION.wood * sessionRatio),
      stone: Math.floor(RESOURCE_REWARDS_PER_SESSION.stone * sessionRatio),
      coins: Math.floor(RESOURCE_REWARDS_PER_SESSION.coins * sessionRatio),
    };
    const updatedResources = {
      wood: island.resources.wood + resourcesEarned.wood,
      stone: island.resources.stone + resourcesEarned.stone,
      coins: island.resources.coins + resourcesEarned.coins,
    };
    
    let newlyUnlockedBuildings: string[] = [];
    let updatedUnlockedBuildings = [...island.unlockedBuildings];
    
    if (leveledUp) {
      for (let level = oldLevel + 1; level <= newLevel; level++) {
        const unlockedAtLevel = getBuildingsUnlockedAtLevel(level);
        newlyUnlockedBuildings.push(...unlockedAtLevel);
        updatedUnlockedBuildings.push(...unlockedAtLevel);
        
        if (level === 25) {
          const dogCompanion = island.companions.find(c => c.type === 'dog');
          if (dogCompanion) dogCompanion.unlocked = true;
        }
        if (level === 40) {
          const horseCompanion = island.companions.find(c => c.type === 'horse');
          if (horseCompanion) horseCompanion.unlocked = true;
        }
      }
    }
    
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
    
    const updatedIsland: IslandState = {
      ...island,
      resources: updatedResources,
      unlockedBuildings: updatedUnlockedBuildings,
    };
    
    set({ progress: updatedProgress, island: updatedIsland });
    
    await get().saveLocalData();
    
    return { xpEarned, leveledUp, newLevel, streakIncremented, resourcesEarned, newlyUnlockedBuildings };
  },
  
  placeBuilding: (buildingType, gridX, gridY) => {
    const { island } = get();
    
    if (!canAffordBuilding(island.resources, buildingType)) {
      return false;
    }
    
    const newBuilding: PlacedBuilding = {
      id: `${buildingType}-${Date.now()}`,
      buildingType,
      gridX,
      gridY,
      placedAt: new Date(),
    };
    
    const updatedIsland: IslandState = {
      ...island,
      resources: subtractCost(island.resources, buildingType),
      placedBuildings: [...island.placedBuildings, newBuilding],
    };
    
    set({ island: updatedIsland });
    get().saveLocalData();
    return true;
  },
  
  interactWithCompanion: (companionType) => {
    const { island } = get();
    const companion = island.companions.find(c => c.type === companionType);
    
    if (!companion || !companion.unlocked) return;
    
    const updatedCompanions = island.companions.map(c => 
      c.type === companionType
        ? { ...c, happiness: Math.min(100, c.happiness + 10), lastInteraction: new Date() }
        : c
    );
    
    set({
      island: {
        ...island,
        companions: updatedCompanions,
      }
    });
    
    get().saveLocalData();
  },
  
  loadLocalData: async () => {
    try {
      const [userJson, progressJson, themeId, islandJson, darkModePref] = await Promise.all([
        AsyncStorage.getItem('user'),
        AsyncStorage.getItem('progress'),
        AsyncStorage.getItem('selectedTheme'),
        AsyncStorage.getItem('island'),
        AsyncStorage.getItem('darkModePreference'),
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

      if (darkModePref && ['system', 'light', 'dark'].includes(darkModePref)) {
        set({ darkModePreference: darkModePref as 'system' | 'light' | 'dark' });
      }
      
      if (islandJson) {
        const island = JSON.parse(islandJson);
        island.placedBuildings = island.placedBuildings.map((b: any) => ({
          ...b,
          placedAt: new Date(b.placedAt),
        }));
        island.companions = island.companions.map((c: any) => ({
          ...c,
          lastInteraction: c.lastInteraction ? new Date(c.lastInteraction) : null,
        }));
        set({ island });
      } else {
        set({ island: DEFAULT_ISLAND_STATE });
      }
    } catch (error) {
      console.error('Error loading local data:', error);
    }
  },
  
  saveLocalData: async () => {
    try {
      const { user, progress, island } = get();
      
      if (user) {
        await AsyncStorage.setItem('user', JSON.stringify(user));
      }
      
      if (progress) {
        await AsyncStorage.setItem('progress', JSON.stringify(progress));
      }
      
      await AsyncStorage.setItem('island', JSON.stringify(island));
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
