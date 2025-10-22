import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../utils/designSystem';

const { width } = Dimensions.get('window');

interface SimpleCelebrationProps {
  visible: boolean;
  xpEarned: number;
  currentLevel: number;
  leveledUp: boolean;
  resourcesEarned?: { wood: number; stone: number; coins: number };
  newlyUnlockedBuildings?: string[];
  onDismiss: () => void;
}

export default function SimpleCelebration({
  visible,
  xpEarned,
  currentLevel,
  leveledUp,
  resourcesEarned,
  newlyUnlockedBuildings = [],
  onDismiss,
}: SimpleCelebrationProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.8,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start(() => onDismiss());
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.5);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
          <LinearGradient
            colors={['#FFFFFF', '#F5F5F0']}
            style={styles.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.emoji}>🎉</Text>
            <Text style={styles.title}>
              {leveledUp ? `Level ${currentLevel}!` : 'Session Complete!'}
            </Text>
            <Text style={styles.xpText}>+{xpEarned} XP</Text>
            
            {resourcesEarned && (
              <View style={styles.resourcesContainer}>
                <Text style={styles.resourceText}>🪵 +{resourcesEarned.wood}</Text>
                <Text style={styles.resourceText}>🪨 +{resourcesEarned.stone}</Text>
                <Text style={styles.resourceText}>🪙 +{resourcesEarned.coins}</Text>
              </View>
            )}
            
            {newlyUnlockedBuildings.length > 0 && (
              <Text style={styles.unlockText}>
                🎁 New building unlocked!
              </Text>
            )}
            
            {leveledUp && <Text style={styles.subtitle}>Keep growing! 🌱</Text>}
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width - spacing.xl * 4,
    maxWidth: 320,
  },
  card: {
    padding: spacing.xxl,
    borderRadius: 20,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  xpText: {
    ...typography.headline,
    color: colors.primary,
    fontWeight: '600',
  },
  subtitle: {
    ...typography.body,
    color: colors.text,
    marginTop: spacing.sm,
    opacity: 0.8,
  },
  resourcesContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  resourceText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  unlockText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
});
