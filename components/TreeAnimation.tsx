import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors } from '../utils/designSystem';

interface TreeAnimationProps {
  stage: number;
  progress: number;
  size?: number;
}

export default function TreeAnimation({
  stage,
  progress,
  size = 200,
}: TreeAnimationProps) {
  const scaleValue = useSharedValue(0.8);
  const opacityValue = useSharedValue(0);

  useEffect(() => {
    scaleValue.value = withSpring(1, {
      damping: 12,
      stiffness: 100,
      overshootClamping: false,
    });
    
    opacityValue.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.ease),
    });
  }, [stage]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
    opacity: opacityValue.value,
  }));

  const renderTree = () => {
    const baseY = size - 20;
    const centerX = size / 2;

    switch (stage) {
      case 0:
        return (
          <Svg width={size} height={size}>
            <Circle cx={centerX} cy={baseY} r={4} fill={colors.text} opacity={0.3} />
            <Circle cx={centerX} cy={baseY - 2} r={2} fill={colors.primary} />
          </Svg>
        );

      case 1:
        return (
          <Svg width={size} height={size}>
            <Rect x={centerX - 2} y={baseY - 20} width={4} height={20} fill="#8B4513" />
            <Path
              d={`M${centerX} ${baseY - 20} L${centerX - 8} ${baseY - 15} L${centerX + 8} ${baseY - 15} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 25} L${centerX - 6} ${baseY - 20} L${centerX + 6} ${baseY - 20} Z`}
              fill={colors.primary}
            />
          </Svg>
        );

      case 2:
        return (
          <Svg width={size} height={size}>
            <Rect x={centerX - 3} y={baseY - 40} width={6} height={40} fill="#8B4513" />
            
            <Path
              d={`M${centerX} ${baseY - 40} L${centerX - 15} ${baseY - 30} L${centerX + 15} ${baseY - 30} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 48} L${centerX - 12} ${baseY - 38} L${centerX + 12} ${baseY - 38} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 55} L${centerX - 10} ${baseY - 45} L${centerX + 10} ${baseY - 45} Z`}
              fill={colors.primary}
            />
            
            <Circle cx={centerX - 15} cy={baseY - 25} r={3} fill={colors.accent} opacity={0.8} />
            <Circle cx={centerX + 15} cy={baseY - 28} r={3} fill={colors.accent} opacity={0.8} />
          </Svg>
        );

      case 3:
        return (
          <Svg width={size} height={size}>
            <Rect x={centerX - 4} y={baseY - 60} width={8} height={60} fill="#8B4513" />
            
            <Path
              d={`M${centerX} ${baseY - 60} L${centerX - 20} ${baseY - 45} L${centerX + 20} ${baseY - 45} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 70} L${centerX - 18} ${baseY - 55} L${centerX + 18} ${baseY - 55} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 80} L${centerX - 15} ${baseY - 65} L${centerX + 15} ${baseY - 65} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 90} L${centerX - 12} ${baseY - 75} L${centerX + 12} ${baseY - 75} Z`}
              fill={colors.primary}
            />
            
            <Circle cx={centerX - 20} cy={baseY - 40} r={4} fill={colors.accent} opacity={0.8} />
            <Circle cx={centerX + 18} cy={baseY - 45} r={4} fill={colors.accent} opacity={0.8} />
            <Circle cx={centerX - 10} cy={baseY - 70} r={3} fill={colors.accent} opacity={0.8} />
            <Circle cx={centerX + 12} cy={baseY - 68} r={3} fill={colors.accent} opacity={0.8} />
          </Svg>
        );

      case 4:
        return (
          <Svg width={size} height={size}>
            <Rect x={centerX - 5} y={baseY - 80} width={10} height={80} fill="#8B4513" />
            
            <Path
              d={`M${centerX} ${baseY - 80} L${centerX - 25} ${baseY - 60} L${centerX + 25} ${baseY - 60} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 95} L${centerX - 23} ${baseY - 75} L${centerX + 23} ${baseY - 75} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 110} L${centerX - 20} ${baseY - 90} L${centerX + 20} ${baseY - 90} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 125} L${centerX - 18} ${baseY - 105} L${centerX + 18} ${baseY - 105} Z`}
              fill={colors.primary}
            />
            <Path
              d={`M${centerX} ${baseY - 135} L${centerX - 15} ${baseY - 120} L${centerX + 15} ${baseY - 120} Z`}
              fill={colors.primary}
            />
            
            <Circle cx={centerX - 25} cy={baseY - 55} r={5} fill={colors.accent} opacity={0.9} />
            <Circle cx={centerX + 23} cy={baseY - 58} r={5} fill={colors.accent} opacity={0.9} />
            <Circle cx={centerX - 15} cy={baseY - 85} r={4} fill={colors.accent} opacity={0.9} />
            <Circle cx={centerX + 18} cy={baseY - 82} r={4} fill={colors.accent} opacity={0.9} />
            <Circle cx={centerX - 8} cy={baseY - 110} r={3} fill={colors.accent} opacity={0.9} />
            <Circle cx={centerX + 10} cy={baseY - 115} r={3} fill={colors.accent} opacity={0.9} />
            <Circle cx={centerX} cy={baseY - 130} r={4} fill={colors.accent} opacity={0.9} />
          </Svg>
        );

      default:
        return null;
    }
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      {renderTree()}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
