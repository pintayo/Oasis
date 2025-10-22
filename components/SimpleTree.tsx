import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from '../utils/designSystem';

interface SimpleTreeProps {
  stage: number;
  size?: number;
}

export default function SimpleTree({ stage, size = 200 }: SimpleTreeProps) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(opacity, {
        toValue: 0.7,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [stage]);

  const getTreePath = () => {
    switch (stage) {
      case 0:
        return <Rect x={size / 2 - 3} y={size - 30} width={6} height={10} fill={colors.primary} opacity={0.5} />;
      case 1:
        return (
          <>
            <Rect x={size / 2 - 4} y={size - 40} width={8} height={20} fill="#8B4513" />
            <Path d={`M${size / 2},${size - 50} L${size / 2 - 15},${size - 40} L${size / 2 + 15},${size - 40} Z`} fill={colors.primary} opacity={0.8} />
          </>
        );
      case 2:
        return (
          <>
            <Rect x={size / 2 - 5} y={size - 60} width={10} height={35} fill="#8B4513" />
            <Path d={`M${size / 2},${size - 75} L${size / 2 - 20},${size - 60} L${size / 2 + 20},${size - 60} Z`} fill={colors.primary} />
            <Path d={`M${size / 2},${size - 65} L${size / 2 - 18},${size - 50} L${size / 2 + 18},${size - 50} Z`} fill={colors.primary} opacity={0.9} />
          </>
        );
      case 3:
        return (
          <>
            <Rect x={size / 2 - 6} y={size - 80} width={12} height={50} fill="#8B4513" />
            <Path d={`M${size / 2},${size - 100} L${size / 2 - 30},${size - 80} L${size / 2 + 30},${size - 80} Z`} fill={colors.primary} />
            <Path d={`M${size / 2},${size - 85} L${size / 2 - 28},${size - 65} L${size / 2 + 28},${size - 65} Z`} fill={colors.primary} opacity={0.9} />
            <Path d={`M${size / 2},${size - 70} L${size / 2 - 25},${size - 50} L${size / 2 + 25},${size - 50} Z`} fill={colors.primary} opacity={0.8} />
          </>
        );
      case 4:
      default:
        return (
          <>
            <Rect x={size / 2 - 8} y={size - 100} width={16} height={70} fill="#8B4513" />
            <Path d={`M${size / 2},${size - 120} L${size / 2 - 40},${size - 100} L${size / 2 + 40},${size - 100} Z`} fill={colors.primary} />
            <Path d={`M${size / 2},${size - 100} L${size / 2 - 38},${size - 80} L${size / 2 + 38},${size - 80} Z`} fill={colors.primary} opacity={0.95} />
            <Path d={`M${size / 2},${size - 80} L${size / 2 - 35},${size - 60} L${size / 2 + 35},${size - 60} Z`} fill={colors.primary} opacity={0.9} />
            <Path d={`M${size / 2},${size - 60} L${size / 2 - 32},${size - 40} L${size / 2 + 32},${size - 40} Z`} fill={colors.primary} opacity={0.85} />
          </>
        );
    }
  };

  return (
    <Animated.View style={{ opacity }}>
      <Svg width={size} height={size}>
        {getTreePath()}
      </Svg>
    </Animated.View>
  );
}
