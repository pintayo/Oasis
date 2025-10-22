# FocusScape - Gamified Productivity Timer

A React Native Expo mobile app that combines Pomodoro-style focus sessions with RPG-style progression, visual world evolution, and streak tracking.

## Features

### Core MVP Features
- **Pomodoro Timer**: Customizable focus sessions (default 25 minutes)
- **XP System**: Earn 10 XP per minute of focused time
- **Level Progression**: Level up every 100 XP with celebratory animations
- **Visual World Evolution**: Watch your world grow as you level up
  - Background changes based on theme
  - Trees appear and multiply as you progress
  - Buildings unlock at higher levels (Level 5+)
- **Daily Streak Tracking**: Build consecutive day streaks for motivation
- **Theme Unlocks**: Unlock new color themes at levels 5, 10, and 15
- **Offline Mode**: Timer works offline with local data persistence
- **Clean Tab Navigation**: Timer, Progress, and Settings screens

### Premium Features (Basic Structure)
- Free Tier: Levels 1-10, 2 basic themes
- Premium Tier: All levels, all themes, AI encouragement (coming soon)

## Tech Stack

- **Frontend**: React Native + Expo SDK 51
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand
- **Animations**: React Native Reanimated
- **Backend**: Supabase (PostgreSQL)
- **Local Storage**: AsyncStorage
- **Notifications**: Expo Notifications (basic setup)

## Getting Started

### Prerequisites
- Node.js 18+ or 20+
- Expo Go app on your iOS/Android device
- Supabase account (for backend sync - optional for offline mode)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Supabase (Optional):**
   
   Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
   
   Add your Supabase credentials:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Run on your device:**
   - Download **Expo Go** from the App Store (iOS) or Google Play (Android)
   - Scan the QR code shown in the terminal
   - The app will load on your device

## Supabase Database Setup

If you want to enable backend sync and authentication, set up these tables in your Supabase project:

### 1. Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_session_date TIMESTAMP WITH TIME ZONE
);
```

### 2. Sessions Table
```sql
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  duration_minutes INTEGER NOT NULL,
  xp_earned INTEGER NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_completed_at ON sessions(completed_at DESC);
```

### 3. User Progress Table
```sql
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  total_xp INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  unlocked_themes TEXT[] DEFAULT ARRAY['default'],
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);
```

### 4. Enable Row Level Security (RLS)

```sql
-- Users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own data" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own data" ON users FOR UPDATE USING (auth.uid() = id);

-- Sessions table
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own sessions" ON sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sessions" ON sessions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User progress table
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own progress" ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own progress" ON user_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own progress" ON user_progress FOR UPDATE USING (auth.uid() = user_id);
```

## Project Structure

```
focusscape/
├── app/                      # Expo Router screens
│   ├── (tabs)/              # Tab navigation
│   │   ├── index.tsx        # Timer screen
│   │   ├── progress.tsx     # Progress/stats screen
│   │   ├── settings.tsx     # Settings screen
│   │   └── _layout.tsx      # Tab layout
│   └── _layout.tsx          # Root layout
├── components/              # Reusable components
│   ├── Timer.tsx           # Main timer component
│   ├── World.tsx           # Visual world evolution
│   ├── LevelUpModal.tsx    # Level up celebration
│   └── XPGainAnimation.tsx # XP gain animation
├── store/                   # Zustand state management
│   └── useStore.ts         # Main app store
├── utils/                   # Utility functions
│   ├── xpSystem.ts         # XP and level calculations
│   ├── streakSystem.ts     # Streak tracking logic
│   ├── themes.ts           # Theme definitions
│   └── supabase.ts         # Supabase client
├── types/                   # TypeScript types
│   └── index.ts            # Type definitions
└── assets/                  # Images and icons

```

## How to Use

### Starting a Focus Session
1. Open the app and navigate to the **Timer** tab
2. Press the **Play** button to start a 25-minute focus session
3. Watch your world evolve in the background
4. Timer can be paused/resumed or reset as needed

### Earning XP and Leveling Up
- Complete focus sessions to earn **10 XP per minute**
- Every **100 XP** = 1 level up
- Enjoy celebratory animations when you level up
- Your visual world grows more complex as you progress

### Tracking Progress
1. Navigate to the **Progress** tab
2. View your current level and XP progress bar
3. Check your daily streak and longest streak
4. See unlocked themes and total XP earned

### Customizing Settings
1. Navigate to the **Settings** tab
2. Adjust timer duration (15, 25, 45, or 60 minutes)
3. Select unlocked themes to change the app's appearance
4. Unlock more themes by reaching higher levels

## Offline Mode

The app works completely offline! All progress is stored locally using AsyncStorage. When you connect to Supabase, your data syncs automatically.

## Future Enhancements

- RevenueCat integration for subscription management
- Expo push notifications for streak reminders
- AI-generated encouragement messages (premium)
- Social features (friend leaderboards)
- Advanced statistics and analytics dashboard
- Sound effects and enhanced haptic feedback
- More themes and world evolution stages

## Troubleshooting

### App won't load
- Make sure you're on the same WiFi network as your development machine
- Try closing and reopening Expo Go
- Restart the development server

### Timer not working
- The app requires permissions to run in the background
- Check that notifications are enabled for streak tracking

### Supabase errors
- Verify your `.env` file has correct credentials
- Check that RLS policies are properly configured
- The app works offline if Supabase is not configured

## License

MIT License - feel free to use this for your own productivity journey!

## Credits

Built with ❤️ using React Native and Expo
Inspired by Forest and Duolingo's gamification patterns
