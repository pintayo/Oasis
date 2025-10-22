import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, typography, spacing } from '../utils/designSystem';

const { width, height } = Dimensions.get('window');

interface Particle {
  id: number;
  x: Animated.Value;
  y: Animated.Value;
  rotation: Animated.Value;
  scale: Animated.Value;
  color: string;
  emoji: string;
}

interface SimpleCelebrationProps {
  visible: boolean;
  xpEarned: number;
  currentLevel: number;
  leveledUp: boolean;
  resourcesEarned?: { wood: number; stone: number; coins: number };
  newlyUnlockedBuildings?: string[];
  onDismiss: () => void;
}

const CONFETTI_EMOJIS = ['🌿', '🍃', '⭐', '💧', '🌸', '✨'];
const CONFETTI_COLORS = ['#C4E8E1', '#F4DED4', '#E8D5F2', '#FFE5B4', '#D4F4DD'];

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
  const resourceBounce = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      const newParticles: Particle[] = Array.from({ length: 60 }, (_, i) => ({
        id: i,
        x: new Animated.Value(width / 2),
        y: new Animated.Value(height / 2),
        rotation: new Animated.Value(0),
        scale: new Animated.Value(1),
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        emoji: CONFETTI_EMOJIS[Math.floor(Math.random() * CONFETTI_EMOJIS.length)],
      }));
      setParticles(newParticles);

      Animated.sequence([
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
        ]),
        Animated.delay(300),
        Animated.spring(resourceBounce, {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();

      if (leveledUp) {
        Animated.sequence([
          Animated.timing(flashAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(flashAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
      }

      newParticles.forEach((particle) => {
        const angle = Math.random() * Math.PI * 2;
        const velocity = 100 + Math.random() * 200;
        const targetX = width / 2 + Math.cos(angle) * velocity;
        const targetY = height / 2 + Math.sin(angle) * velocity - 100;

        Animated.parallel([
          Animated.timing(particle.x, {
            toValue: targetX,
            duration: 1000 + Math.random() * 500,
            useNativeDriver: true,
          }),
          Animated.timing(particle.y, {
            toValue: targetY + Math.random() * 200,
            duration: 1000 + Math.random() * 500,
            useNativeDriver: true,
          }),
          Animated.timing(particle.rotation, {
            toValue: Math.random() * 720 - 360,
            duration: 1000 + Math.random() * 500,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(800),
            Animated.timing(particle.scale, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }),
          ]),
        ]).start();
      });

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
        ]).start(() => {
          onDismiss();
          setParticles([]);
        });
      }, 4000);

      return () => {
        clearTimeout(timer);
        setParticles([]);
      };
    } else {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.5);
      resourceBounce.setValue(0);
      flashAnim.setValue(0);
    }
  }, [visible]);

  const handleTapToDismiss = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.8,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDismiss();
      setParticles([]);
    });
  };

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <TouchableOpacity
        style={styles.touchableOverlay}
        activeOpacity={1}
        onPress={handleTapToDismiss}
      >
        <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
          {particles.map((particle) => (
            <Animated.View
              key={particle.id}
              style={[
                styles.particle,
                {
                  left: 0,
                  top: 0,
                  transform: [
                    { translateX: particle.x },
                    { translateY: particle.y },
                    { rotate: particle.rotation.interpolate({
                        inputRange: [-360, 360],
                        outputRange: ['-360deg', '360deg'],
                      })
                    },
                    { scale: particle.scale },
                  ],
                },
              ]}
            >
              <Text style={[styles.particleEmoji, { color: particle.color }]}>
                {particle.emoji}
              </Text>
            </Animated.View>
          ))}

          {leveledUp && (
            <Animated.View
              style={[
                styles.flashOverlay,
                {
                  opacity: flashAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 0.3],
                  }),
                },
              ]}
            />
          )}

          <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
            <LinearGradient
              colors={leveledUp ? ['#FFD700', '#FFA500', '#FF8C00'] : ['#FFFFFF', '#F5F5F0']}
              style={styles.card}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.emoji}>{leveledUp ? '🎊' : '🎉'}</Text>
              <Text style={[styles.title, leveledUp && styles.levelUpTitle]}>
                {leveledUp ? `LEVEL ${currentLevel}!` : 'Session Complete!'}
              </Text>
              <Text style={[styles.xpText, leveledUp && styles.levelUpXP]}>+{xpEarned} XP</Text>
              
              {resourcesEarned && (
                <Animated.View
                  style={[
                    styles.resourcesContainer,
                    {
                      transform: [{ scale: resourceBounce }],
                      opacity: resourceBounce,
                    },
                  ]}
                >
                  <Text style={styles.resourceText}>🪵 +{resourcesEarned.wood}</Text>
                  <Text style={styles.resourceText}>🪨 +{resourcesEarned.stone}</Text>
                  <Text style={styles.resourceText}>🪙 +{resourcesEarned.coins}</Text>
                </Animated.View>
              )}
              
              {newlyUnlockedBuildings.length > 0 && (
                <Animated.View
                  style={[
                    styles.unlockBadge,
                    {
                      transform: [{ scale: resourceBounce }],
                      opacity: resourceBounce,
                    },
                  ]}
                >
                  <Text style={styles.unlockText}>
                    🎁 New Building Unlocked!
                  </Text>
                </Animated.View>
              )}
              
              {leveledUp && <Text style={styles.levelUpSubtitle}>Amazing progress! 🌱</Text>}
              
              <Text style={styles.tapHint}>Tap to continue</Text>
            </LinearGradient>
          </Animated.View>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  touchableOverlay: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width - spacing.xl * 4,
    maxWidth: 320,
    zIndex: 10,
  },
  card: {
    padding: spacing.xxl,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  emoji: {
    fontSize: 72,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  levelUpTitle: {
    fontSize: 32,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  xpText: {
    ...typography.headline,
    color: colors.primary,
    fontWeight: '700',
    fontSize: 24,
  },
  levelUpXP: {
    color: '#FFFFFF',
    fontSize: 28,
  },
  subtitle: {
    ...typography.body,
    color: colors.text,
    marginTop: spacing.sm,
    opacity: 0.8,
  },
  levelUpSubtitle: {
    ...typography.body,
    color: '#FFFFFF',
    marginTop: spacing.md,
    fontWeight: '600',
  },
  resourcesContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
    padding: spacing.sm,
    backgroundColor: 'rgba(196, 232, 225, 0.2)',
    borderRadius: 12,
  },
  resourceText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '700',
    fontSize: 16,
  },
  unlockBadge: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(196, 232, 225, 0.3)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  unlockText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '700',
  },
  tapHint: {
    ...typography.caption,
    color: colors.text,
    opacity: 0.5,
    marginTop: spacing.md,
    fontSize: 12,
  },
  particle: {
    position: 'absolute',
    zIndex: 1,
  },
  particleEmoji: {
    fontSize: 20,
  },
  flashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFD700',
    zIndex: 5,
  },
});
