import React, { useEffect } from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../utils/designSystem';

const { width, height } = Dimensions.get('window');

interface FloatingLeafProps {
  delay?: number;
  onComplete?: () => void;
}

export default function FloatingLeaf({ delay = 0, onComplete }: FloatingLeafProps) {
  const translateX = useSharedValue(-50);
  const translateY = useSharedValue(-50);
  const opacity = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    const startX = Math.random() * width;
    const endX = startX + (Math.random() - 0.5) * 200;

    translateX.value = startX;
    translateY.value = -50;

    opacity.value = withDelay(delay, withTiming(0.8, { duration: 300 }));

    translateX.value = withDelay(
      delay,
      withTiming(endX, {
        duration: 2000,
        easing: Easing.inOut(Easing.ease),
      })
    );

    translateY.value = withDelay(
      delay,
      withTiming(height + 50, {
        duration: 2000,
        easing: Easing.in(Easing.quad),
      })
    );

    rotation.value = withDelay(
      delay,
      withTiming(360, {
        duration: 2000,
        easing: Easing.linear,
      })
    );

    opacity.value = withDelay(
      delay + 1500,
      withTiming(0, {
        duration: 500,
        easing: Easing.out(Easing.ease),
      })
    );

    if (onComplete) {
      const timer = setTimeout(onComplete, delay + 2500);
      return () => clearTimeout(timer);
    }
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Svg width={24} height={24} viewBox="0 0 24 24">
        <Path
          d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22L6.66 19.7C7.14 19.87 7.64 20 8 20C19 20 22 3 22 3C21 5 14 5.25 9 6.25C4 7.25 2 11.5 2 13.5C2 15.5 3.75 17.25 3.75 17.25C7 8 17 8 17 8Z"
          fill={colors.primary}
          opacity={0.8}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 100,
  },
});
