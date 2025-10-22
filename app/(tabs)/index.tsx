import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Timer from '../../components/Timer';
import World from '../../components/World';
import LevelUpModal from '../../components/LevelUpModal';
import XPGainAnimation from '../../components/XPGainAnimation';
import { useStore } from '../../store/useStore';

export default function TimerScreen() {
  const { progress, selectedTheme, timerState, completeSession, loadLocalData } = useStore();
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showXPGain, setShowXPGain] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [newLevel, setNewLevel] = useState(1);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    loadLocalData();
  }, []);

  useEffect(() => {
    if (timerState.timeRemaining === 0 && !timerState.isRunning && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      handleTimerComplete();
    } else if (timerState.timeRemaining > 0 || timerState.isRunning) {
      hasCompletedRef.current = false;
    }
  }, [timerState.timeRemaining, timerState.isRunning]);

  const handleTimerComplete = async () => {
    const durationMinutes = Math.floor(timerState.duration / 60);
    const result = await completeSession(durationMinutes);
    
    setXpEarned(result.xpEarned);
    setShowXPGain(true);
    
    setTimeout(() => {
      setShowXPGain(false);
      
      if (result.leveledUp) {
        setNewLevel(result.newLevel);
        setShowLevelUp(true);
      }
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <World level={progress?.currentLevel || 1} themeId={selectedTheme} />
      <View style={styles.content}>
        <Timer />
      </View>
      
      {showXPGain && <XPGainAnimation xp={xpEarned} />}
      {showLevelUp && (
        <LevelUpModal
          level={newLevel}
          onClose={() => setShowLevelUp(false)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    zIndex: 10,
  },
});
