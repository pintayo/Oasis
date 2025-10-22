import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';
import { colors, sizes } from '../utils/designSystem';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface AnimatedTimerRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  isPulsing?: boolean;
}

export default function AnimatedTimerRing({
  progress,
  size = sizes.timerRing.diameter,
  strokeWidth = sizes.timerRing.strokeWidth,
  isPulsing = false,
}: AnimatedTimerRingProps) {
  const animatedProgress = useSharedValue(0);
  const pulseValue = useSharedValue(1);
  
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  useEffect(() => {
    animatedProgress.value = withTiming(progress, {
      duration: 500,
      easing: Easing.inOut(Easing.ease),
    });
  }, [progress]);

  useEffect(() => {
    if (isPulsing) {
      const pulse = () => {
        pulseValue.value = withTiming(1.05, {
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
        }, () => {
          pulseValue.value = withTiming(1, {
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
          });
        });
      };
      pulse();
      const interval = setInterval(pulse, 2000);
      return () => clearInterval(interval);
    } else {
      pulseValue.value = 1;
    }
  }, [isPulsing]);

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = circumference - (animatedProgress.value * circumference);
    
    return {
      strokeDashoffset,
      stroke: interpolateColor(
        animatedProgress.value,
        [0, 0.5, 1],
        [colors.primary, colors.lavender, colors.lavender]
      ),
    };
  });

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={colors.primary} />
            <Stop offset="50%" stopColor={colors.lavender} />
            <Stop offset="100%" stopColor={colors.accent} />
          </LinearGradient>
        </Defs>
        
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={colors.bg}
          strokeWidth={strokeWidth}
          fill="none"
          opacity={0.2}
        />
        
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeLinecap="round"
          animatedProps={animatedProps}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      
      {isPulsing && (
        <View style={[styles.glow, { width: size + 20, height: size + 20 }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    borderRadius: 9999,
    backgroundColor: colors.primary,
    opacity: 0.1,
  },
});
