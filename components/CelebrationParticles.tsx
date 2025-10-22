import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { colors, particles } from '../utils/designSystem';

const { width, height } = Dimensions.get('window');

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  delay: number;
  rotation: number;
}

interface CelebrationParticlesProps {
  isVisible: boolean;
  onComplete?: () => void;
}

const ParticleItem = ({ particle }: { particle: Particle }) => {
  const translateY = useSharedValue(-50);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(
      particle.delay,
      withTiming(1, { duration: 100 })
    );
    
    scale.value = withDelay(
      particle.delay,
      withSpring(1, { damping: 10, stiffness: 100 })
    );

    translateY.value = withDelay(
      particle.delay,
      withTiming(height + 100, {
        duration: 2000 + Math.random() * 1000,
        easing: Easing.out(Easing.quad),
      })
    );

    translateX.value = withDelay(
      particle.delay,
      withTiming((Math.random() - 0.5) * 200, {
        duration: 2000,
        easing: Easing.inOut(Easing.ease),
      })
    );

    rotation.value = withDelay(
      particle.delay,
      withTiming(particle.rotation, {
        duration: 2000,
        easing: Easing.linear,
      })
    );

    opacity.value = withDelay(
      particle.delay + 1500,
      withTiming(0, { duration: 500 })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotation.value}deg` },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: particle.x,
          top: particle.y,
          backgroundColor: particle.color,
        },
        animatedStyle,
      ]}
    />
  );
};

export default function CelebrationParticles({
  isVisible,
  onComplete,
}: CelebrationParticlesProps) {
  const [particleList, setParticleList] = React.useState<Particle[]>([]);

  useEffect(() => {
    if (isVisible) {
      const newParticles: Particle[] = [];
      
      for (let i = 0; i < particles.confetti.count; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * width,
          y: -50,
          color: particles.confetti.colors[Math.floor(Math.random() * particles.confetti.colors.length)],
          delay: Math.random() * 500,
          rotation: Math.random() * 720 - 360,
        });
      }
      
      setParticleList(newParticles);

      if (onComplete) {
        const timer = setTimeout(onComplete, particles.confetti.duration + 500);
        return () => clearTimeout(timer);
      }
    } else {
      setParticleList([]);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {particleList.map((particle) => (
        <ParticleItem key={particle.id} particle={particle} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  particle: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
