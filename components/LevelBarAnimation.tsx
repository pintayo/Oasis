import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../utils/designSystem';

interface LevelBarAnimationProps {
  currentXP: number;
  maxXP: number;
  level: number;
}

export default function LevelBarAnimation({
  currentXP,
  maxXP,
  level,
}: LevelBarAnimationProps) {
  const width = useSharedValue(0);
  const shimmer = useSharedValue(0);

  const progress = Math.min((currentXP / maxXP) * 100, 100);

  useEffect(() => {
    width.value = withTiming(progress, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });

    shimmer.value = withSequence(
      withTiming(1, { duration: 800 }),
      withTiming(0, { duration: 400 })
    );
  }, [progress]);

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  const animatedShimmerStyle = useAnimatedStyle(() => ({
    opacity: shimmer.value * 0.6,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.levelText}>Level {level}</Text>
        <Text style={styles.xpText}>
          {currentXP} / {maxXP} XP
        </Text>
      </View>

      <View style={styles.barBackground}>
        <Animated.View style={[styles.barContainer, animatedBarStyle]}>
          <LinearGradient
            colors={colors.gradient.levelBar}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.barGradient}
          />
          
          <Animated.View style={[styles.shimmer, animatedShimmerStyle]} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  levelText: {
    ...typography.headline,
    color: colors.text,
    fontWeight: '700',
  },
  xpText: {
    ...typography.body,
    color: colors.text,
    opacity: 0.7,
    fontWeight: '600',
  },
  barBackground: {
    height: 12,
    backgroundColor: colors.bg,
    borderRadius: 6,
    overflow: 'hidden',
  },
  barContainer: {
    height: '100%',
    borderRadius: 6,
    overflow: 'hidden',
  },
  barGradient: {
    flex: 1,
  },
  shimmer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.white,
  },
});
