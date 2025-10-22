import React, { useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors, typography, animations } from '../utils/designSystem';

interface XPCounterAnimationProps {
  xp: number;
  isVisible: boolean;
}

export default function XPCounterAnimation({
  xp,
  isVisible,
}: XPCounterAnimationProps) {
  const scale = useSharedValue(0);
  const translateY = useSharedValue(50);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (isVisible && xp > 0) {
      scale.value = withSequence(
        withSpring(1.2, animations.spring.bounce),
        withSpring(1, animations.spring.celebration)
      );

      translateY.value = withSpring(0, animations.spring.celebration);

      opacity.value = withSequence(
        withTiming(1, { duration: 300 }),
        withTiming(1, { duration: 1500 }),
        withTiming(0, { duration: 500 })
      );
    } else {
      scale.value = 0;
      translateY.value = 50;
      opacity.value = 0;
    }
  }, [isVisible, xp]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateY: translateY.value },
    ],
    opacity: opacity.value,
  }));

  if (!isVisible || xp === 0) return null;

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Text style={styles.xpText}>+{xp} XP</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: colors.primary,
    borderRadius: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  xpText: {
    ...typography.headline,
    color: colors.white,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
});
