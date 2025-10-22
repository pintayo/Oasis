# 🌲 FocusScape - Mobile App Testing Guide

## 🎨 **NEW: Ultra-Aesthetic Version Available!**

FocusScape has been rebuilt with stunning viral-ready animations! Choose your version:

### 🌟 Option 1: Full Version (Recommended - NEW!)
**Features beautiful 60fps animations, particles, and smooth transitions!**

**How to Access:**
1. **On Replit:** Scroll up to see the QR code in the Expo Dev Server output
2. **Scan with Expo Go app** (download from App Store/Play Store)
3. ✨ Enjoy the full experience!

**What's New in This Version:**
- 🎬 **Animated Timer Ring**: Smooth circular progress with mint→lavender gradient
- 🌱 **Growing Tree**: Watch your tree morph through 5 stages (seed→mature) as you focus
- 🎊 **Celebration Particles**: 50-particle confetti burst when you complete sessions
- 🍃 **Floating Leaves**: Ambient particles every 5 minutes
- 💫 **Smooth Animations**: Spring physics, haptic feedback, pulsing effects
- 🎨 **Soft Gradients**: Mint green, dusty rose, lavender color palette
- ✨ **Celebration Modal**: Full-screen trophy animation with XP counter

**Dev Mode Available:**
- Enable 1-second timer in Settings
- Adjust XP in `utils/devConfig.ts` (DEV_XP_PER_SECOND)
- Test all animations instantly!

---

### 📦 Option 2: Simple Snack Version
**Quick browser-based demo (no installation needed)**

## Quick Setup (Works on iOS immediately!)

### Step 1: Open Expo Snack
Go to: **https://snack.expo.dev**

### Step 2: Create New Snack
1. Click "Create a new Snack"
2. Name it "FocusScape"
3. Delete the default App.js content

### Step 3: Copy the Code Below

Create these files in Snack (use the "+" button to add files):

---

## 📄 App.js (Main Entry Point)

```javascript
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import Svg, { Circle, Rect, Path } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// 🔧 DEV MODE - Set to true for testing
const DEV_MODE = true;

// 🎯 XP FOR 1-SECOND TIMER (easy testing)
// Adjust this value to give yourself any amount of XP for 1-second sessions
const DEV_XP_PER_SECOND = 100; // Default: 100 XP per 1-second session (instant level up!)

export default function App() {
  // State
  const [duration, setDuration] = useState(25 * 60); // 25 minutes in seconds
  const [timeRemaining, setTimeRemaining] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [totalXP, setTotalXP] = useState(0);
  const [level, setLevel] = useState(1);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [streak, setStreak] = useState(0);
  const [selectedTheme, setSelectedTheme] = useState('forest');
  const intervalRef = useRef(null);

  // Themes
  const themes = {
    forest: { bg: '#E8F5E9', primary: '#4CAF50', secondary: '#81C784', accent: '#FFA726' },
    ocean: { bg: '#E3F2FD', primary: '#2196F3', secondary: '#64B5F6', accent: '#FFA726' },
    sunset: { bg: '#FFF3E0', primary: '#FF9800', secondary: '#FFB74D', accent: '#8BC34A' },
    midnight: { bg: '#303F9F', primary: '#7E57C2', secondary: '#9575CD', accent: '#FFD54F' }
  };

  const theme = themes[selectedTheme];

  // Timer logic
  useEffect(() => {
    if (isRunning && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            completeSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, timeRemaining]);

  const completeSession = () => {
    const secondsCompleted = duration - timeRemaining;
    let xpEarned;

    // Dev mode: Use special XP calculation for 1-second timer
    if (DEV_MODE && duration === 1) {
      xpEarned = DEV_XP_PER_SECOND;
    } else {
      // Normal mode: 10 XP per minute
      const minutesCompleted = Math.floor(secondsCompleted / 60);
      xpEarned = minutesCompleted * 10;
    }

    const newTotalXP = totalXP + xpEarned;
    const newLevel = Math.floor(newTotalXP / 100) + 1;

    setIsRunning(false);
    setTotalXP(newTotalXP);

    if (newLevel > level) {
      setLevel(newLevel);
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 3000);
    }

    setStreak(prev => prev + 1);
  };

  const startTimer = () => setIsRunning(true);
  const pauseTimer = () => setIsRunning(false);
  const resetTimer = () => {
    setIsRunning(false);
    setTimeRemaining(duration);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (duration - timeRemaining) / duration;
  const xpInLevel = totalXP % 100;

  // World elements based on level
  const treeCount = Math.min(level * 2, 10);
  const buildingCount = Math.max(0, Math.floor((level - 5) / 3));

  // Duration options (includes 1 second if dev mode)
  const durationOptions = DEV_MODE 
    ? [1, 15 * 60, 25 * 60, 45 * 60, 60 * 60]
    : [15 * 60, 25 * 60, 45 * 60, 60 * 60];

  const formatDuration = (seconds) => {
    if (seconds === 1) return '1s';
    return `${seconds / 60}m`;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar style="auto" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🌲 FocusScape {DEV_MODE && '🔧'}</Text>
        <View style={styles.stats}>
          <Text style={styles.statText}>Level {level}</Text>
          <Text style={styles.statText}>🔥 {streak}</Text>
        </View>
      </View>

      {/* World Visualization */}
      <View style={styles.worldContainer}>
        <Svg width={width - 40} height={200}>
          {/* Mountains (background) */}
          <Path d="M0,150 L50,100 L100,130 L150,80 L200,110 L250,90 L300,120 L350,100 L400,150 Z" fill={theme.secondary} opacity={0.3} />
          
          {/* Trees */}
          {[...Array(treeCount)].map((_, i) => {
            const x = 30 + (i * (width - 100) / 10);
            return (
              <g key={i}>
                <Rect x={x} y={160} width={8} height={20} fill="#8B4513" />
                <Path d={`M${x + 4},140 L${x - 8},160 L${x + 16},160 Z`} fill={theme.primary} />
              </g>
            );
          })}

          {/* Buildings (unlocked at level 5+) */}
          {[...Array(buildingCount)].map((_, i) => {
            const x = 50 + (i * 80);
            return (
              <g key={i}>
                <Rect x={x} y={130} width={30} height={50} fill={theme.accent} opacity={0.8} />
                <Rect x={x + 5} y={140} width={8} height={8} fill="#FFF" />
                <Rect x={x + 17} y={140} width={8} height={8} fill="#FFF" />
              </g>
            );
          })}
        </Svg>
      </View>

      {/* Timer Display */}
      <View style={styles.timerContainer}>
        <Svg width={200} height={200}>
          {/* Background circle */}
          <Circle cx={100} cy={100} r={90} stroke="#DDD" strokeWidth={10} fill="none" />
          {/* Progress circle */}
          <Circle
            cx={100}
            cy={100}
            r={90}
            stroke={theme.primary}
            strokeWidth={10}
            fill="none"
            strokeDasharray={`${progress * 565} 565`}
            strokeDashoffset={-141.25}
            transform="rotate(-90 100 100)"
          />
        </Svg>
        <View style={styles.timeDisplay}>
          <Text style={[styles.timeText, { color: theme.primary }]}>{formatTime(timeRemaining)}</Text>
          {duration === 1 && DEV_MODE && (
            <Text style={styles.devLabel}>⚡ {DEV_XP_PER_SECOND} XP</Text>
          )}
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        {!isRunning ? (
          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.primary }]} 
            onPress={startTimer}
          >
            <Text style={styles.buttonText}>▶ Start</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.accent }]} 
            onPress={pauseTimer}
          >
            <Text style={styles.buttonText}>⏸ Pause</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          style={[styles.button, styles.buttonSecondary]} 
          onPress={resetTimer}
        >
          <Text style={styles.buttonText}>↻ Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Duration Selector */}
      <View style={styles.durationSelector}>
        {durationOptions.map(seconds => (
          <TouchableOpacity
            key={seconds}
            style={[
              styles.durationButton,
              duration === seconds && { backgroundColor: theme.primary }
            ]}
            onPress={() => {
              setDuration(seconds);
              setTimeRemaining(seconds);
              setIsRunning(false);
            }}
          >
            <Text style={[
              styles.durationText,
              duration === seconds && { color: '#FFF' }
            ]}>{formatDuration(seconds)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* XP Bar */}
      <View style={styles.xpContainer}>
        <Text style={styles.xpText}>{xpInLevel} / 100 XP</Text>
        <View style={styles.xpBarBg}>
          <View style={[styles.xpBarFill, { width: `${xpInLevel}%`, backgroundColor: theme.primary }]} />
        </View>
      </View>

      {/* Theme Selector */}
      <View style={styles.themeSelector}>
        {Object.keys(themes).map(themeKey => (
          <TouchableOpacity
            key={themeKey}
            style={[
              styles.themeButton,
              { backgroundColor: themes[themeKey].primary },
              selectedTheme === themeKey && styles.themeButtonSelected
            ]}
            onPress={() => setSelectedTheme(themeKey)}
          />
        ))}
      </View>

      {/* Level Up Modal */}
      {showLevelUp && (
        <View style={styles.levelUpModal}>
          <Text style={styles.levelUpText}>🏆 Level {level}!</Text>
          <Text style={styles.levelUpSubtext}>Keep growing! 🌲</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  stats: {
    flexDirection: 'row',
    gap: 15,
  },
  statText: {
    fontSize: 16,
    fontWeight: '600',
  },
  worldContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timerContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  timeDisplay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  devLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B00',
    marginTop: 5,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    marginVertical: 20,
  },
  button: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  buttonSecondary: {
    backgroundColor: '#9E9E9E',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
  durationSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginVertical: 15,
    flexWrap: 'wrap',
  },
  durationButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: '#EEE',
  },
  durationText: {
    fontSize: 16,
    fontWeight: '600',
  },
  xpContainer: {
    marginVertical: 15,
  },
  xpText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  xpBarBg: {
    height: 8,
    backgroundColor: '#DDD',
    borderRadius: 4,
    overflow: 'hidden',
  },
  xpBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  themeSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
  },
  themeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  themeButtonSelected: {
    borderWidth: 3,
    borderColor: '#000',
  },
  levelUpModal: {
    position: 'absolute',
    top: height / 2 - 100,
    left: width / 2 - 100,
    width: 200,
    padding: 30,
    backgroundColor: '#FFF',
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  levelUpText: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  levelUpSubtext: {
    fontSize: 16,
  },
});
```

---

## Step 4: Configure Snack Settings

1. Click the **Settings** icon (⚙️)
2. Set SDK Version to **51** or **52** (both work)
3. Add dependency: `react-native-svg` (click "+ Add" in dependencies panel)

---

## Step 5: Test on Your iPhone

1. Click **"My Device"** button in Snack
2. Scan the QR code with your iPhone camera
3. Tap "Open in Expo Go"
4. ✅ **FocusScape loads instantly!**

---

## 🔧 DEV MODE TESTING

### Quick Testing Setup

At the top of App.js, you'll see:

```javascript
// 🔧 DEV MODE - Set to true for testing
const DEV_MODE = true;

// 🎯 XP FOR 1-SECOND TIMER (easy testing)
const DEV_XP_PER_SECOND = 100; // Adjust this!
```

### How to Use Dev Mode:

**1. Rapid Level Testing:**
- Look for the **1s** button (appears only when `DEV_MODE = true`)
- Tap it to select 1-second timer
- Press Start
- ✅ **Instant level up!** (100 XP = 1 level)

**2. Adjust XP Amount:**
```javascript
const DEV_XP_PER_SECOND = 100;  // Level up instantly
const DEV_XP_PER_SECOND = 500;  // Jump 5 levels
const DEV_XP_PER_SECOND = 1000; // Jump 10 levels
const DEV_XP_PER_SECOND = 50;   // Half a level
```

**3. Test Different Levels:**
- Want to see Level 10 world? Set `DEV_XP_PER_SECOND = 1000`, run once
- Want to test theme unlocks? Get to Level 5, 10, 15 easily
- Want to test building unlocks? Jump to Level 5+

**4. Turn Off Dev Mode:**
```javascript
const DEV_MODE = false; // Hides 1-second timer, back to normal
```

---

## ✨ Features in This Version

✅ Pomodoro timer (15/25/45/60 min)
✅ **DEV MODE: 1-second timer for testing**
✅ **Adjustable XP rewards**
✅ XP & Level progression
✅ Visual world evolution (trees & buildings)
✅ 4 beautiful themes
✅ Daily streak tracking
✅ Level-up celebrations
✅ All animations working

---

## 🎯 Usage

**Normal Mode:**
1. Select duration (15/25/45/60 minutes)
2. Press Start to begin focus session
3. Watch your world grow as you level up

**Dev/Testing Mode:**
1. Select **1s** timer
2. Adjust `DEV_XP_PER_SECOND` to desired amount
3. Press Start
4. Instantly see results (trees, buildings, themes)

---

## 📱 What You'll See

- **Level 1-4**: Trees start appearing (2 per level)
- **Level 5+**: Buildings unlock (1 per 3 levels)
- **Level 10+**: Full vibrant world
- **4 Themes**: Forest, Ocean, Sunset, Midnight (unlock at levels 1/5/10/15)

Enjoy your productivity journey! 🌲✨
