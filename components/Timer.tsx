import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store/useStore';
import { getThemeById } from '../utils/themes';
import * as Haptics from 'expo-haptics';

export default function Timer() {
  const { timerState, updateTimerState, selectedTheme, resetTimer, decrementTimer } = useStore();
  const theme = getThemeById(selectedTheme);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (timerState.isRunning && !timerState.isPaused) {
      intervalRef.current = setInterval(() => {
        decrementTimer();
      }, 1000);

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      pulseAnim.setValue(1);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState.isRunning, timerState.isPaused]);

  useEffect(() => {
    if (timerState.timeRemaining === 0 && timerState.isRunning) {
      handleComplete();
    }
  }, [timerState.timeRemaining]);

  const handleComplete = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateTimerState({ isRunning: false, isPaused: false });
  };

  const handleStartPause = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (!timerState.isRunning) {
      updateTimerState({ isRunning: true, isPaused: false });
    } else {
      updateTimerState({ isPaused: !timerState.isPaused });
    }
  };

  const handleReset = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    resetTimer();
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = 1 - (timerState.timeRemaining / timerState.duration);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.circleContainer}>
        <View style={[styles.progressRing, { borderColor: theme.colors.secondary }]}>
          <View 
            style={[
              styles.progressFill,
              { 
                borderColor: theme.colors.primary,
                borderTopWidth: progress * 360 >= 90 ? 8 : 0,
                borderRightWidth: progress * 360 >= 180 ? 8 : 0,
                borderBottomWidth: progress * 360 >= 270 ? 8 : 0,
                borderLeftWidth: progress * 360 >= 360 ? 8 : 0,
              }
            ]} 
          />
        </View>
        <Animated.View style={[styles.timerCircle, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={[styles.timerText, { color: theme.colors.accent }]}>
            {formatTime(timerState.timeRemaining)}
          </Text>
          <Text style={[styles.timerLabel, { color: theme.colors.primary }]}>
            {timerState.isRunning && !timerState.isPaused ? 'Focusing...' : 'Ready'}
          </Text>
        </Animated.View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, styles.resetButton, { borderColor: theme.colors.secondary }]}
          onPress={handleReset}
        >
          <Ionicons name="refresh" size={24} color={theme.colors.accent} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleStartPause}
        >
          <Ionicons 
            name={timerState.isRunning && !timerState.isPaused ? 'pause' : 'play'} 
            size={40} 
            color="#fff" 
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, styles.resetButton, { borderColor: theme.colors.secondary }]}
          onPress={() => {}}
        >
          <Ionicons name="settings-outline" size={24} color={theme.colors.accent} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  circleContainer: {
    position: 'relative',
    marginBottom: 60,
  },
  progressRing: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressFill: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  timerCircle: {
    position: 'absolute',
    width: 280,
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerText: {
    fontSize: 56,
    fontWeight: '700',
  },
  timerLabel: {
    fontSize: 18,
    marginTop: 8,
    fontWeight: '500',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetButton: {
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  mainButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});
