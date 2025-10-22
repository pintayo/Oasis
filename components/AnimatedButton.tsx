import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors, typography, spacing, animations, borderRadius, sizes } from '../utils/designSystem';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface AnimatedButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  style?: ViewStyle;
}

export default function AnimatedButton({
  onPress,
  title,
  variant = 'primary',
  disabled = false,
  style,
}: AnimatedButtonProps) {
  const scale = useSharedValue(1);
  const brightness = useSharedValue(1);

  const handlePressIn = async () => {
    if (!disabled) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      scale.value = withSpring(0.95, animations.spring.button);
      brightness.value = withTiming(1.1, { duration: animations.duration.quick });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, animations.spring.button);
    brightness.value = withTiming(1, { duration: animations.duration.quick });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: disabled ? 0.5 : brightness.value,
  }));

  const backgroundColor = variant === 'primary' ? colors.primary : colors.accent;

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[
        styles.button,
        { backgroundColor },
        animatedStyle,
        style,
      ]}
      activeOpacity={1}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: sizes.button.height,
    paddingHorizontal: spacing.xl,
    borderRadius: sizes.button.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    ...typography.headline,
    color: colors.white,
    fontWeight: '700',
  },
});
