import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useStore } from '../../store/useStore';
import SimpleTimerRing from '../../components/SimpleTimerRing';
import SimpleTree from '../../components/SimpleTree';
import SimpleButton from '../../components/SimpleButton';
import SimpleCelebration from '../../components/SimpleCelebration';
import { colors, typography, spacing } from '../../utils/designSystem';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function TimerScreen() {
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

  const handleReset = () => {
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
            <Text style={styles.greeting}>Focus Time 🌱</Text>
            <Text style={styles.levelBadge}>Level {currentLevel}</Text>
          </View>
          <Ionicons name="settings-outline" size={28} color={colors.text} />
        </View>

        <View style={styles.timerSection}>
          <View style={styles.ringContainer}>
            <SimpleTimerRing
              progress={timerProgress}
              size={280}
              strokeWidth={12}
              isPulsing={isPulsing}
            />
            <View style={styles.timerTextContainer}>
              <Text style={styles.timerText}>{formatTime(timerState.timeRemaining)}</Text>
              <Text style={styles.timerLabel}>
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
            <Text style={styles.xpText}>{currentXPInLevel} / 100 XP</Text>
          </View>
          <View style={styles.xpBarBg}>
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
    color: colors.text,
    fontWeight: '600',
  },
  levelBadge: {
    ...typography.body,
    color: colors.text,
    opacity: 0.7,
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
    color: colors.text,
    fontWeight: '700',
  },
  timerLabel: {
    ...typography.body,
    color: colors.text,
    opacity: 0.6,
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
    color: colors.text,
    fontWeight: '600',
  },
  xpBarBg: {
    height: 10,
    backgroundColor: colors.bg,
    borderRadius: 5,
    overflow: 'hidden',
  },
  xpBarFill: {
    height: '100%',
    borderRadius: 5,
  },
});
