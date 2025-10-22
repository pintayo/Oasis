# FocusScape - React Native Expo Mobile App

## Project Overview
FocusScape is a gamified productivity timer mobile app that combines Pomodoro-style focus sessions with RPG-style progression mechanics. Users earn XP for focused time, level up, unlock themes, and watch their virtual world evolve.

## Tech Stack
- **Framework**: React Native with Expo SDK 54 (Expo Go compatible)
- **Navigation**: Expo Router (file-based routing with tabs)
- **State Management**: Zustand
- **Animations**: React Native Animated API, Expo Linear Gradient, Expo Haptics
- **Backend**: Supabase (PostgreSQL with authentication)
- **Local Storage**: AsyncStorage for offline functionality
- **Notifications**: Expo Notifications (basic setup for future reminders)
- **UI**: React Native SVG for world visualization

## Project Structure
```
app/
├── (tabs)/          # Tab navigation screens
│   ├── index.tsx    # Timer screen with world visualization
│   ├── progress.tsx # Stats, XP, streaks, themes
│   ├── settings.tsx # Timer settings and theme selection
│   └── _layout.tsx  # Tab navigation layout
├── _layout.tsx      # Root layout with notifications
components/
├── SimpleTimerRing.tsx  # Timer ring with gradient progress (React Native Animated)
├── SimpleTree.tsx       # Tree growth stages with opacity animations
├── SimpleButton.tsx     # Pressable button with scale animation
└── SimpleCelebration.tsx # Celebration modal with fade and auto-dismiss
store/
└── useStore.ts      # Zustand global state (user, progress, timer)
utils/
├── xpSystem.ts      # XP calculation and level progression logic
├── streakSystem.ts  # Daily streak tracking logic
├── themes.ts        # Theme definitions and unlock logic
└── supabase.ts      # Supabase client and API functions
types/
└── index.ts         # TypeScript type definitions
```

## Core Features Implemented

### 1. Pomodoro Timer
- Customizable duration (15, 25, 45, 60 minutes)
- Start/Pause/Resume/Reset controls
- Visual progress ring animation
- Haptic feedback on interactions
- Pulse animation during active sessions

### 2. XP & Level System
- 10 XP earned per minute of focused time
- 100 XP required per level (Level 1 = 0-99 XP, Level 2 = 100-199 XP, etc.)
- Progress bar showing XP progress in current level
- Level-up celebration modal with trophy animation

### 3. Visual World Evolution
- Dynamic background based on selected theme
- Mountains in background for depth
- Trees that multiply as user levels up (2 per level, max 10)
- Buildings unlock at Level 5+ (1 per 3 levels, max 5)
- All visuals adapt to theme colors

### 4. Theme System
- 4 themes total: Forest Dawn (default), Ocean Breeze, Golden Sunset, Midnight Sky
- Unlocks at levels 1, 5, 10, 15
- Free tier: First 3 themes
- Premium tier: All themes including Midnight Sky
- Theme selection in Settings with locked/unlocked badges

### 5. Streak Tracking
- Daily streak counter (consecutive days)
- Best streak tracking
- Auto-reset if skipping days
- Streak continues if user focuses today or yesterday

### 6. Offline Functionality
- All data stored locally with AsyncStorage
- Timer works completely offline
- User, progress, and sessions persist across app restarts
- Supabase sync optional (app works without it)

### 7. Premium Structure
- Free: Levels 1-10, basic themes
- Premium: All levels, all themes, AI messages placeholder
- Premium badge shown in Settings and theme cards

## State Management

### Zustand Store (`useStore.ts`)
- `user`: User profile with streak data
- `progress`: Total XP, level, unlocked themes, premium status
- `timerState`: Duration, time remaining, running/paused status
- `selectedTheme`: Current theme ID
- `completeSession()`: Awards XP, updates level, updates streak
- `loadLocalData()`: Restores state from AsyncStorage
- `saveLocalData()`: Persists state to AsyncStorage

## Supabase Integration (Optional)

The app works fully offline, but Supabase can be configured for:
- User authentication (email/password)
- Cloud sync of progress across devices
- Session history tracking
- Leaderboards (future feature)

### Required Tables
- `users`: User profile and streak data
- `sessions`: Completed focus sessions with XP earned
- `user_progress`: Total XP, level, unlocked themes

See README.md for complete SQL schema and RLS policies.

## Environment Variables
```
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## Running the App

1. Install dependencies: `npm install`
2. Start Expo: `npm start`
3. Scan QR code with Expo Go app (iOS/Android)
4. App loads in offline mode by default

## Dev Mode (Testing & Development)

The app includes a dev mode for easy testing of XP and level progression:

**Configuration:** `utils/devConfig.ts`
```typescript
export const DEV_MODE = true; // Toggle dev features
export const DEV_XP_PER_SECOND = 100; // XP earned per 1-second session
```

**Features:**
- **1-second timer** appears in Settings when `DEV_MODE = true`
- Instantly test level progression without waiting
- Adjustable XP rewards via `DEV_XP_PER_SECOND` variable
- Visual indicator (🔧) shows when dev mode is active

**Usage:**
1. Set `DEV_MODE = true` in `utils/devConfig.ts`
2. Adjust `DEV_XP_PER_SECOND` to desired XP amount (100 = 1 level, 1000 = 10 levels)
3. Go to Settings → Select "1s" timer
4. Press Start → Instant XP/level up!
5. Test themes, world evolution, buildings at any level

**Turn Off Dev Mode:** Set `DEV_MODE = false` to hide 1-second timer

## User Preferences
None currently set. Users can customize:
- Timer duration (15/25/45/60 minutes)
- Theme selection (unlock by leveling up)

## Recent Changes
- **Oct 22, 2025**: Simplified Expo Go SDK 54 Compatible Version
  - Upgraded to Expo SDK 54 for iOS Expo Go compatibility
  - Replaced Reanimated with React Native Animated API
  - Built 4 simplified components (SimpleTimerRing, SimpleTree, SimpleButton, SimpleCelebration)
  - Timer ring with gradient progress and pulse animation (JS-based, no native driver for strokeDashoffset)
  - Tree growth stages with opacity transitions (5 stages from seedling to full tree)
  - Button press animations with haptic feedback
  - Celebration modal with auto-dismiss after 3 seconds
  - All aesthetic design preserved (soft gradients, mint/lavender/dusty rose palette)
  - Works perfectly in Expo Go on iOS and Android
- **Oct 22, 2025**: Initial MVP implementation
  - Complete Pomodoro timer with XP/level system
  - Visual world evolution with trees and buildings
  - Theme unlock system with 4 themes
  - Streak tracking and offline persistence
  - Animated level-up celebrations and XP gains
  - Tab navigation with Timer, Progress, Settings
  - Supabase integration structure (optional)
  - README with comprehensive setup instructions
  - **Dev Mode**: 1-second timer for rapid testing with adjustable XP rewards

## Architecture Decisions

1. **Offline-First Design**: All core features work without internet. Supabase is optional enhancement for cloud sync.

2. **File-Based Routing**: Expo Router simplifies navigation structure and provides type-safe routing.

3. **Zustand Over Redux**: Simpler API, less boilerplate, perfect for this size app.

4. **SVG for World Visualization**: Scalable, performant, easy to animate, theme-compatible.

5. **AsyncStorage for Persistence**: Standard React Native solution, works on all platforms.

6. **Premium Placeholder**: Basic free/premium structure ready for RevenueCat integration later.

## Next Steps (Future Enhancements)
- RevenueCat subscription integration
- Expo push notifications for streak reminders
- AI encouragement messages (OpenAI integration)
- Session history and statistics charts
- Social features (leaderboards, share progress)
- Sound effects and enhanced haptics
- More themes and world stages (20+ levels)
- Weekly/monthly challenges
