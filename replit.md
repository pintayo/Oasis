# Oasis - Study Partner

## Overview
**Oasis - Study Partner** is a gamified mobile productivity timer app that merges Pomodoro-style focus sessions with RPG progression. Users earn XP for focused time, level up, unlock themes, and cultivate a personalized "oasis" world. The project aims to enhance user engagement and retention through a rewarding, visually evolving experience.

## User Preferences
Users can customize:
- Timer duration (15/25/45/60 minutes)
- Theme selection (unlock by leveling up)
- Dark mode preference (System, Light, or Dark)

## System Architecture

### UI/UX Decisions
- **Color Palette**: Primary turquoise (#5FD3D3), secondary sage (#C4E8E1), accent dusty rose (#F0C8C8).
- **Theming**: App-wide light and dark mode support with system detection and manual override.
- **Visuals**: Phase 1 uses 2D SVG for isometric island and building visualization; future plans for 3D Babylon.js.
- **Animations**: React Native Animated API for timer rings, tree growth, button feedback, and celebration effects (confetti, resource bounce, level-up flash).
- **Navigation**: Expo Router for file-based tab navigation.

### Technical Implementations
- **Framework**: React Native with Expo SDK 54 (Expo Go compatible).
- **State Management**: Zustand for global state (user, progress, timer, island, dark mode).
- **Offline-First**: All core functionality and data persistence (via AsyncStorage) work completely offline.
- **Dev Mode**: Includes a configuration (`utils/devConfig.ts`) for rapid testing of XP and level progression with a 1-second timer and adjustable XP rewards.

### Feature Specifications
- **Pomodoro Timer**: Customizable durations, start/pause/resume/reset, visual progress, haptic feedback, tree growth visualization.
- **XP & Level System**: 10 XP per minute of focus, 100 XP per level, level-up celebrations with resource and unlock displays.
- **Island Progression**: Isometric grid for building placement, resource economy (wood, stone, coins from focus), 7 unlockable buildings tied to levels, companion unlocks (Dog, Horse placeholders), state persisted via AsyncStorage.
- **Theme System**: 4 themes (Forest Dawn, Ocean Breeze, Golden Sunset, Midnight Sky) unlocking at various levels, premium tier for all themes.
- **Streak Tracking**: Daily and best streak counters with auto-reset logic.
- **Premium Structure**: Differentiated features for free vs. premium users (e.g., more themes, all levels).

### System Design Choices
- **Offline-First**: Core features function without internet, Supabase is an optional enhancement for cloud sync.
- **File-Based Routing**: Simplifies navigation and provides type safety.
- **Zustand**: Chosen for its simplicity and reduced boilerplate compared to Redux.
- **SVG for World Visualization**: Selected for scalability, performance, and animation ease in 2D.
- **AsyncStorage**: Standard React Native solution for cross-platform local persistence.
- **Hybrid Approach**: Initial 2D SVG implementation with a planned upgrade to 3D Babylon.js based on user retention data.

## External Dependencies
- **Backend**: Supabase (PostgreSQL for optional authentication, cloud sync, session history, leaderboards).
- **Local Storage**: AsyncStorage for offline data persistence.
- **Notifications**: Expo Notifications (basic setup for future reminders).
- **UI Libraries**: React Native SVG, Expo Linear Gradient, Expo Haptics.

## Recent Changes
- **Oct 22, 2025**: **Bug Fixes + UX Enhancements** 🎯
  - ✅ **Fixed Celebration Auto-Navigation Bug**: Celebration modal now dismisses without auto-switching to Oasis tab, stays on current tab
  - ✅ **Timer Duration Selector on Home Screen**: Added quick-select buttons (15/25/45/60 min) to Timer tab, only shown when timer is idle
  - ✅ **Landscape Orientation Support**: App now supports horizontal/landscape mode for Apple StandBy-style usage
  - ✅ **Partial Session Rewards**: Stopping or resetting timer now awards XP and resources for actual time studied (minimum 1 minute)
    - Resources scale proportionally to 25-min baseline (e.g., 10 min = 40% of base rewards)
    - XP awards 10 per minute studied (linear scaling)
    - Prevents farming exploits via floor rounding (very short sessions yield minimal resources)
  - ✅ **Celebration UX Polish**: Updated hint text to "Tap to continue", fixed "FocusScape" → "Oasis" in Focus Mode