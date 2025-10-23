import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useKeepAwake, activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useStore } from '../../store/useStore';
import SimpleTimerRing from '../../components/SimpleTimerRing';
import SimpleTree from '../../components/SimpleTree';
import SimpleButton from '../../components/SimpleButton';
import SimpleCelebration from '../../components/SimpleCelebration';
import { getColors, typography, spacing } from '../../utils/designSystem';
import { useDarkMode } from '../../utils/useDarkMode';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function TimerScreen() {
  const router = useRouter();
  const isDark = useDarkMode();
  const colors = getColors(isDark);
  const {
    progress,
    timerState,
    updateTimerState,
    decrementTimer,
    completeSession,
    resetTimer,
    loadLocalData,
  } = useStore();

  const [showCelebration, setShowCelebration] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [celebrationData, setCelebrationData] = useState({
    xpEarned: 0,
    leveledUp: false,
    newLevel: 1,
    resourcesEarned: { wood: 0, stone: 0, coins: 0 },
    newlyUnlockedBuildings: [] as string[],
  });
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    loadLocalData();
  }, []);

  useEffect(() => {
    if (focusMode && timerState.isRunning && !timerState.isPaused) {
      activateKeepAwakeAsync();
    } else {
      deactivateKeepAwake();
    }

    return () => {
      deactivateKeepAwake();
    };
  }, [focusMode, timerState.isRunning, timerState.isPaused]);

  useEffect(() => {
    if (timerState.isRunning && !timerState.isPaused) {
      intervalRef.current = setInterval(() => {
        decrementTimer();
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState.isRunning, timerState.isPaused]);

  useEffect(() => {
    if (timerState.timeRemaining === 0 && timerState.isRunning && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      handleTimerComplete();
    } else if (timerState.timeRemaining > 0 || !timerState.isRunning) {
      hasCompletedRef.current = false;
    }
  }, [timerState.timeRemaining, timerState.isRunning]);

  const handleTimerComplete = async () => {
    const durationMinutes = Math.floor(timerState.duration / 60);
    const result = await completeSession(durationMinutes);
    
    updateTimerState({ isRunning: false, isPaused: false });
    
    setCelebrationData({
      xpEarned: result.xpEarned,
      leveledUp: result.leveledUp,
      newLevel: result.newLevel,
      resourcesEarned: result.resourcesEarned,
      newlyUnlockedBuildings: result.newlyUnlockedBuildings,
    });
    setShowCelebration(true);
  };

  const handleStartPause = () => {
    if (!timerState.isRunning) {
      updateTimerState({ isRunning: true, isPaused: false });
    } else {
      updateTimerState({ isPaused: !timerState.isPaused });
    }
  };

  const handleReset = async () => {
    const timeElapsed = timerState.duration - timerState.timeRemaining;
    const minutesStudied = Math.floor(timeElapsed / 60);
    
    if (minutesStudied > 0) {
      const result = await completeSession(minutesStudied);
      
      setCelebrationData({
        xpEarned: result.xpEarned,
        leveledUp: result.leveledUp,
        newLevel: result.newLevel,
        resourcesEarned: result.resourcesEarned,
        newlyUnlockedBuildings: result.newlyUnlockedBuildings,
      });
      setShowCelebration(true);
    }
    
    resetTimer();
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const timerProgress = 1 - (timerState.timeRemaining / timerState.duration);
  const treeStage = Math.min(4, Math.floor(timerProgress * 5));
  const isPulsing = timerState.timeRemaining <= 60 && timerState.isRunning && !timerState.isPaused;

  const currentXPInLevel = (progress?.totalXP || 0) % 100;
  const currentLevel = progress?.currentLevel || 1;

  const durationMinutes = Math.floor(timerState.duration / 60);
  const estimatedResources = {
    wood: Math.floor((durationMinutes / 25) * 20),
    stone: Math.floor((durationMinutes / 25) * 10),
    coins: Math.floor((durationMinutes / 25) * 5),
  };

  if (focusMode) {
    return (
      <LinearGradient
        colors={['#1A1F2E', '#16213E']}
        style={styles.focusModeContainer}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <SafeAreaView style={styles.focusModeSafeArea} edges={['top', 'bottom']}>
          <View style={styles.focusModeHeader}>
            <Text style={styles.focusBrandText}>Level {currentLevel} | 🌱 Oasis</Text>
            <TouchableOpacity
              onPress={() => {
                setFocusMode(false);
                router.push('/(tabs)/island');
              }}
            >
              <Ionicons name="contract-outline" size={24} color="rgba(255, 255, 255, 0.8)" />
            </TouchableOpacity>
          </View>

          <View style={styles.focusModeCenter}>
            <SimpleTimerRing
              progress={timerProgress}
              size={320}
              strokeWidth={16}
              isPulsing={isPulsing}
            />
            <View style={styles.focusModeTimerContainer}>
              <Text style={styles.focusModeTimer}>{formatTime(timerState.timeRemaining)}</Text>
              <Text style={styles.focusModeLabel}>
                {timerState.isRunning && !timerState.isPaused ? 'Deep Focus' : 'Ready to Begin'}
              </Text>
            </View>
          </View>

          <View style={styles.focusModeControls}>
            {timerState.isRunning && !timerState.isPaused && (
              <View style={styles.resourcePreview}>
                <Text style={styles.resourcePreviewText}>
                  +{estimatedResources.wood}🪵 +{estimatedResources.stone}🪨 +{estimatedResources.coins}🪙
                </Text>
              </View>
            )}
            
            <TouchableOpacity
              style={styles.focusPauseButton}
              onPress={handleStartPause}
            >
              <Text style={styles.focusPauseText}>
                {timerState.isRunning && !timerState.isPaused ? 'PAUSE' : 'START'}
              </Text>
            </TouchableOpacity>

            {timerState.isRunning && (
              <TouchableOpacity
                style={styles.focusResetButton}
                onPress={handleReset}
              >
                <Text style={styles.focusResetText}>Reset</Text>
              </TouchableOpacity>
            )}
          </View>
        </SafeAreaView>

        <SimpleCelebration
          visible={showCelebration}
          xpEarned={celebrationData.xpEarned}
          currentLevel={celebrationData.newLevel}
          leveledUp={celebrationData.leveledUp}
          resourcesEarned={celebrationData.resourcesEarned}
          newlyUnlockedBuildings={celebrationData.newlyUnlockedBuildings}
          onDismiss={() => setShowCelebration(false)}
        />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={colors.gradient.background}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.text }]}>Focus Time 🌱</Text>
            <Text style={[styles.levelBadge, { color: colors.text }]}>Level {currentLevel}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => setFocusMode(true)}
              style={[styles.focusModeToggle, { backgroundColor: isDark ? colors.bgAccent : 'rgba(255, 255, 255, 0.8)' }]}
            >
              <Ionicons name="expand-outline" size={20} color={colors.text} />
              <Text style={[styles.focusModeToggleText, { color: colors.text }]}>Focus</Text>
            </TouchableOpacity>
          </View>
        </View>

        {!timerState.isRunning && (
          <View style={styles.durationSelector}>
            <Text style={[styles.durationLabel, { color: colors.text, opacity: 0.7 }]}>Duration</Text>
            <View style={styles.durationButtons}>
              {[15, 25, 45, 60].map((minutes) => (
                <TouchableOpacity
                  key={minutes}
                  style={[
                    styles.durationButton,
                    { 
                      backgroundColor: timerState.duration === minutes * 60 ? colors.primary : (isDark ? colors.bgAccent : 'rgba(255, 255, 255, 0.6)'),
                      borderColor: colors.primary,
                    }
                  ]}
                  onPress={() => {
                    updateTimerState({
                      duration: minutes * 60,
                      timeRemaining: minutes * 60,
                    });
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={[
                    styles.durationButtonText,
                    { color: timerState.duration === minutes * 60 ? '#FFFFFF' : colors.text }
                  ]}>
                    {minutes}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.timerSection}>
          <View style={styles.ringContainer}>
            <SimpleTimerRing
              progress={timerProgress}
              size={280}
              strokeWidth={12}
              isPulsing={isPulsing}
            />
            <View style={styles.timerTextContainer}>
              <Text style={[styles.timerText, { color: colors.text }]}>{formatTime(timerState.timeRemaining)}</Text>
              <Text style={[styles.timerLabel, { color: colors.text }]}>
                {timerState.isRunning && !timerState.isPaused ? 'Focusing...' : 'Ready'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.treeSection}>
          <SimpleTree
            stage={treeStage}
            size={200}
          />
        </View>

        <View style={styles.controlsSection}>
          <SimpleButton
            onPress={handleStartPause}
            title={timerState.isRunning && !timerState.isPaused ? 'Pause' : 'Start'}
            variant="primary"
            style={styles.mainButton}
          />
          
          {timerState.isRunning && (
            <SimpleButton
              onPress={handleReset}
              title="Reset"
              variant="secondary"
              style={styles.secondaryButton}
            />
          )}
        </View>

        <View style={styles.xpBar}>
          <View style={styles.xpBarHeader}>
            <Text style={[styles.xpText, { color: colors.text }]}>{currentXPInLevel} / 100 XP</Text>
          </View>
          <View style={[styles.xpBarBg, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : colors.bg }]}>
            <LinearGradient
              colors={colors.gradient.levelBar}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.xpBarFill, { width: `${currentXPInLevel}%` }]}
            />
          </View>
        </View>

        <SimpleCelebration
          visible={showCelebration}
          xpEarned={celebrationData.xpEarned}
          currentLevel={celebrationData.newLevel}
          leveledUp={celebrationData.leveledUp}
          resourcesEarned={celebrationData.resourcesEarned}
          newlyUnlockedBuildings={celebrationData.newlyUnlockedBuildings}
          onDismiss={() => setShowCelebration(false)}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  greeting: {
    ...typography.headline,
    fontWeight: '600',
  },
  levelBadge: {
    ...typography.body,
    marginTop: 2,
  },
  timerSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xl,
  },
  ringContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerTextContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: {
    ...typography.display,
    fontSize: 52,
    fontWeight: '700',
  },
  timerLabel: {
    ...typography.body,
    marginTop: spacing.sm,
  },
  treeSection: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 220,
    marginBottom: spacing.lg,
  },
  controlsSection: {
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  mainButton: {
    width: width - spacing.xl * 2,
  },
  secondaryButton: {
    width: width - spacing.xl * 4,
  },
  xpBar: {
    marginTop: spacing.lg,
  },
  xpBarHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  xpText: {
    ...typography.body,
    fontWeight: '600',
  },
  xpBarBg: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  xpBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  focusModeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    backgroundColor: 'rgba(196, 232, 225, 0.2)',
    borderRadius: 12,
  },
  focusModeToggleText: {
    ...typography.caption,
    fontWeight: '600',
  },
  focusModeContainer: {
    flex: 1,
  },
  focusModeSafeArea: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  focusModeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  focusBrandText: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  focusModeCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -60,
  },
  focusModeTimerContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusModeTimer: {
    fontSize: 72,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 4,
  },
  focusModeLabel: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: spacing.sm,
    fontSize: 16,
  },
  focusModeControls: {
    alignItems: 'center',
    paddingBottom: spacing.xl,
  },
  resourcePreview: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(196, 232, 225, 0.15)',
    borderRadius: 16,
    marginBottom: spacing.lg,
  },
  resourcePreviewText: {
    ...typography.body,
    color: '#5FD3D3',
    fontWeight: '700',
    fontSize: 16,
  },
  focusPauseButton: {
    width: width - spacing.xl * 2,
    paddingVertical: spacing.lg,
    backgroundColor: 'rgba(95, 211, 211, 0.2)',
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#5FD3D3',
  },
  focusPauseText: {
    ...typography.headline,
    color: '#5FD3D3',
    fontWeight: '700',
    fontSize: 18,
    letterSpacing: 2,
  },
  focusResetButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
  },
  focusResetText: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
  },
  durationSelector: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  durationLabel: {
    ...typography.caption,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  durationButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  durationButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    minWidth: 60,
    alignItems: 'center',
    borderWidth: 2,
  },
  durationButtonText: {
    ...typography.body,
    fontWeight: '700',
    fontSize: 16,
  },
});
