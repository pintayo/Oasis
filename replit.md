# Oasis - Study Partner

## Project Overview
**Oasis - Study Partner** is a gamified productivity timer mobile app that combines Pomodoro-style focus sessions with RPG-style progression mechanics. Users earn XP for focused time, level up, unlock themes, and grow their beautiful oasis world.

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
│   ├── index.tsx    # Timer screen with tree visualization
│   ├── island.tsx   # Island view with building placement
│   ├── progress.tsx # Stats, XP, streaks, themes
│   ├── settings.tsx # Timer settings and theme selection
│   └── _layout.tsx  # Tab navigation layout (4 tabs)
├── _layout.tsx      # Root layout with notifications
components/
├── SimpleTimerRing.tsx  # Timer ring with gradient progress (React Native Animated)
├── SimpleTree.tsx       # Tree growth stages with opacity animations
├── SimpleButton.tsx     # Pressable button with scale animation
├── SimpleCelebration.tsx # Celebration modal with resources & unlocks
├── IsometricIsland.tsx  # SVG isometric island grid with tap-to-place
└── BuildingSprite.tsx   # SVG sprites for 7 building types
store/
└── useStore.ts      # Zustand global state (user, progress, timer, island, dark mode)
utils/
├── xpSystem.ts      # XP calculation and level progression logic
├── streakSystem.ts  # Daily streak tracking logic
├── themes.ts        # Theme definitions and unlock logic
├── buildings.ts     # Building definitions, costs, unlock levels
├── designSystem.ts  # Light and dark color palettes with getColors()
├── useDarkMode.ts   # Custom hook for dark mode detection
└── supabase.ts      # Supabase client and API functions
types/
└── index.ts         # TypeScript type definitions (includes island types)
```

## Core Features Implemented

### 1. Pomodoro Timer
- Customizable duration (15, 25, 45, 60 minutes)
- Start/Pause/Resume/Reset controls
- Visual progress ring animation
- Haptic feedback on interactions
- Pulse animation during active sessions
- Tree growth visualization during focus

### 2. XP & Level System
- 10 XP earned per minute of focused time
- 100 XP required per level (Level 1 = 0-99 XP, Level 2 = 100-199 XP, etc.)
- Progress bar showing XP progress in current level
- Level-up celebration modal with resources & unlocks

### 3. Island Progression System (Phase 1 - 2D SVG)
- **Isometric island view** with grid-based building placement
- **Resource economy**: Earn wood, stone, and coins from focus sessions
  - Per 25-min focus: 20 wood + 10 stone + 5 coins
- **7 Buildings unlock by level**:
  - Level 5: Campfire 🔥 (30 wood, 10 stone, 5 coins)
  - Level 10: Tent ⛺ (60 wood, 20 stone, 10 coins)
  - Level 15: House 🏠 (100 wood, 50 stone, 20 coins)
  - Level 20: Farm 🌾 (80 wood, 30 stone, 25 coins)
  - Level 30: Bridge 🌉 (150 wood, 100 stone, 50 coins)
  - Level 35: Well 💧 (50 wood, 80 stone, 30 coins)
  - Level 50: Lighthouse 🗼 (200 wood, 150 stone, 100 coins)
- **Tap-to-place mechanics**: Select building → tap island grid → place
- **Companions** (placeholders for future):
  - Level 25: Dog 🐕 unlocked
  - Level 40: Horse 🐴 unlocked
- **Visual feedback**: Resources displayed in celebration modal + Island screen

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
- User, progress, island state, and sessions persist across app restarts
- Supabase sync optional (app works without it)

### 7. Premium Structure
- Free: Levels 1-10, basic themes
- Premium: All levels, all themes, AI messages placeholder
- Premium badge shown in Settings and theme cards

### 8. Dark Mode Support
- **System detection**: Uses `useColorScheme()` to automatically detect device theme
- **Manual control**: Three-button toggle in Settings (System, Light, Dark)
- **Dark palette**: Dark background (#1A1F2E → #16213E), white text (#FFFFFF), neon mint accents (#5FD3D3)
- **Persistent preference**: Dark mode choice saved to AsyncStorage and loaded on app start
- **App-wide theming**: All screens (Timer, Island, Progress, Settings) fully support dark mode with proper gradients, text colors, and contrast
- **System indicator**: When "System" is selected, Settings shows current device theme detection
- **useDarkMode hook**: Custom hook that respects manual preference over system setting

## State Management

### Zustand Store (`useStore.ts`)
- `user`: User profile with streak data
- `progress`: Total XP, level, unlocked themes, premium status
- `timerState`: Duration, time remaining, running/paused status
- `selectedTheme`: Current theme ID
- `darkModePreference`: Dark mode setting ('system' | 'light' | 'dark')
- `island`: Resources (wood/stone/coins), placed buildings, unlocked buildings, companions
- `completeSession()`: Awards XP + resources, updates level, unlocks buildings, updates streak
- `placeBuilding()`: Deducts resources and places building on island grid
- `interactWithCompanion()`: Increases companion happiness (dog, horse)
- `setDarkModePreference()`: Updates dark mode preference and saves to AsyncStorage
- `loadLocalData()`: Restores state from AsyncStorage (includes island and dark mode)
- `saveLocalData()`: Persists state to AsyncStorage (includes island and dark mode)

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
Users can customize:
- Timer duration (15/25/45/60 minutes)
- Theme selection (unlock by leveling up)
- Dark mode preference (System, Light, or Dark)

## Recent Changes
- **Oct 22, 2025**: **Oasis Rebrand + Phase 1 Celebration Animations** 🎊
  - ✅ **Rebranded to "Oasis - Study Partner"**: App name, tagline, all UI text updated
  - ✅ **Turquoise Color Palette**: Primary #5FD3D3 (turquoise), Secondary #C4E8E1 (sage), Accent #F0C8C8 (dusty rose)
  - ✅ **10-Second Celebration Sequence**: 
    - 80-particle confetti burst (turquoise + rose colors)
    - Large resource text (32pt) with white glow and spring bounce
    - Level-up gold flash animation
    - Building unlock badge display
    - Oasis glow effect at 3s
    - Auto-transition to Oasis view after 5s
  - ✅ **Dark Mode**: Complete turquoise theming across all screens (Timer, Oasis, Progress, Settings)
  - ✅ **"Your Oasis"**: Updated all "island" references to "oasis" for cohesive branding
  - **Phase 2 (Coming Soon)**: 3D Babylon.js island (pending retention data validation)

- **Oct 22, 2025**: Phase 2 Tier 1 Enhancements (Completed)
  - ✅ **Locked Building Preview Carousel**: Oasis screen shows upcoming buildings with lock badges, progress bars, and "X levels to go" indicators
  - ✅ **Pure Focus Mode**: Full-screen immersive timer with dark gradient, useKeepAwake to prevent screen locking, live resource preview, exits to Oasis view
  - ✅ **Celebration Confetti**: Enhanced to 80-particle confetti burst with physics animations, spring-bounce resources, golden flash for level-ups, tap-to-dismiss
  - ✅ **Dark Mode Support**: System detection with useColorScheme(), manual toggle (System/Light/Dark), dark palette (#1A1F2E background, #FFFFFF text, #5FD3D3 accents), AsyncStorage persistence, complete UI theming across all screens
- **Oct 22, 2025**: Phase 1 - 2D SVG Island Progression System
  - Built isometric island view with 8x8 grid and tap-to-place mechanics
  - Implemented resource economy (wood, stone, coins from focus sessions)
  - Created 7 SVG building sprites (Campfire, Tent, House, Farm, Bridge, Well, Lighthouse)
  - Building unlock progression tied to levels (5/10/15/20/30/35/50)
  - Companion unlock system (Dog at 25, Horse at 40) - placeholders for Phase 2
  - New Island tab in navigation with resource display and building carousel
  - Celebration modal now shows resources earned + building unlocks
  - Island state persisted with AsyncStorage (buildings, resources, companions)
  - All animations use basic React Native Animated API (Expo Go compatible)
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

4. **SVG for World Visualization**: Scalable, performant, easy to animate, theme-compatible (2D for Phase 1).

5. **AsyncStorage for Persistence**: Standard React Native solution, works on all platforms.

6. **Premium Placeholder**: Basic free/premium structure ready for RevenueCat integration later.

7. **Hybrid Approach**: Phase 1 with 2D SVG + celebration animations, Phase 2 with 3D Babylon.js after validating retention.

## Roadmap

### **Phase 1: Celebration Animations + Rebrand** (Complete ✅)
- Rebrand to "Oasis - Study Partner"
- Turquoise color palette (#5FD3D3 primary)
- 10-second celebration sequence with confetti, resource bounce, level-up flash, building unlocks
- Auto-transition to Oasis view
- Dark mode support across all screens
- **Timeline**: Week of Oct 22, 2025
- **Goal**: Launch to App Store for user testing

### **Phase 2: 3D Island with Babylon.js** (Pending Validation)
- Replace 2D SVG island with 3D Babylon.js scene
- Animated 3D tree growth (5 stages)
- Low-poly GLB/GLTF building models
- Isometric camera with smooth panning
- Requires custom dev client (eas build)
- **Decision Point**: If D7 retention > 35%, build 3D. Otherwise, optimize 2D fundamentals.
- **Timeline**: Mid-November 2025 (after 1-2 weeks of user data)

### **Future Enhancements** (Post-Launch)
- RevenueCat subscription integration
- Expo push notifications for streak reminders
- Celebration audio (expo-av)
- AI encouragement messages (OpenAI integration)
- Session history and statistics charts
- Social features (leaderboards, share progress)
- More themes and world stages (20+ levels)
- Weekly/monthly challenges
- Dog companion system (Level 25 unlock)
- Horse companion system (Level 40 unlock)
