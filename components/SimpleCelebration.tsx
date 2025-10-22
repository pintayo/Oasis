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
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { getColors, typography, spacing } from '../utils/designSystem';
import { useDarkMode } from '../utils/useDarkMode';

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
const CONFETTI_COLORS = ['#5FD3D3', '#F0C8C8', '#C4E8E1'];

export default function SimpleCelebration({
  visible,
  xpEarned,
  currentLevel,
  leveledUp,
  resourcesEarned,
  newlyUnlockedBuildings = [],
  onDismiss,
}: SimpleCelebrationProps) {
  const router = useRouter();
  const isDark = useDarkMode();
  const colors = getColors(isDark);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const resourceBounce = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const buildingBounce = useRef(new Animated.Value(0)).current;
  const oasisGlow = useRef(new Animated.Value(0)).current;
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      const newParticles: Particle[] = Array.from({ length: 80 }, (_, i) => ({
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
        Animated.delay(200),
        Animated.spring(resourceBounce, {
          toValue: 1,
          friction: 4,
          tension: 60,
          useNativeDriver: true,
        }),
      ]).start();

      if (leveledUp) {
        setTimeout(() => {
          Animated.sequence([
            Animated.timing(flashAnim, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(flashAnim, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
          ]).start();
        }, 1000);
      }

      if (newlyUnlockedBuildings.length > 0) {
        setTimeout(() => {
          Animated.spring(buildingBounce, {
            toValue: 1,
            friction: 5,
            tension: 50,
            useNativeDriver: true,
          }).start();
        }, 1500);
      }

      setTimeout(() => {
        Animated.sequence([
          Animated.timing(oasisGlow, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(oasisGlow, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]).start();
      }, 3000);

      newParticles.forEach((particle) => {
        const angle = Math.random() * Math.PI * 2;
        const velocity = 120 + Math.random() * 250;
        const targetX = width / 2 + Math.cos(angle) * velocity;
        const targetY = height / 2 + Math.sin(angle) * velocity - 120;

        Animated.parallel([
          Animated.timing(particle.x, {
            toValue: targetX,
            duration: 1200 + Math.random() * 500,
            useNativeDriver: true,
          }),
          Animated.timing(particle.y, {
            toValue: targetY + Math.random() * 250 + 100,
            duration: 1200 + Math.random() * 500,
            useNativeDriver: true,
          }),
          Animated.timing(particle.rotation, {
            toValue: Math.random() * 720 - 360,
            duration: 1200 + Math.random() * 500,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(1000),
            Animated.timing(particle.scale, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }),
          ]),
        ]).start();
      });

      const autoTransitionTimer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.8,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => {
          onDismiss();
          setParticles([]);
          router.push('/(tabs)/island');
        });
      }, 5000);

      return () => {
        clearTimeout(autoTransitionTimer);
        setParticles([]);
      };
    } else {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.5);
      resourceBounce.setValue(0);
      flashAnim.setValue(0);
      buildingBounce.setValue(0);
      oasisGlow.setValue(0);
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
      router.push('/(tabs)/island');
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
                    outputRange: [0, 0.4],
                  }),
                },
              ]}
            />
          )}

          <Animated.View
            style={[
              styles.oasisGlowOverlay,
              {
                opacity: oasisGlow.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.15],
                }),
              },
            ]}
          />

          <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
            <LinearGradient
              colors={leveledUp ? ['#FFD700', '#FFA500', '#FF8C00'] : (isDark ? [colors.bgAccent, colors.bg] : ['#FFFFFF', '#F5F5F0'])}
              style={styles.card}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.emoji}>{leveledUp ? '🎊' : '🎉'}</Text>
              <Text style={[styles.title, leveledUp && styles.levelUpTitle, !leveledUp && { color: colors.text }]}>
                {leveledUp ? `LEVEL ${currentLevel}!` : 'Session Complete!'}
              </Text>
              <Text style={[styles.xpText, leveledUp && styles.levelUpXP, !leveledUp && { color: colors.primary }]}>+{xpEarned} XP</Text>
              
              {resourcesEarned && (
                <Animated.View
                  style={[
                    styles.resourcesContainer,
                    {
                      transform: [{ scale: resourceBounce.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1.2],
                      }) }],
                      opacity: resourceBounce,
                    },
                  ]}
                >
                  <Text style={[styles.resourceTextLarge, { color: colors.primary }]}>
                    🪵 +{resourcesEarned.wood}
                  </Text>
                  <Text style={[styles.resourceTextLarge, { color: colors.primary }]}>
                    🪨 +{resourcesEarned.stone}
                  </Text>
                  <Text style={[styles.resourceTextLarge, { color: colors.primary }]}>
                    🪙 +{resourcesEarned.coins}
                  </Text>
                </Animated.View>
              )}
              
              {newlyUnlockedBuildings.length > 0 && (
                <Animated.View
                  style={[
                    styles.unlockBadge,
                    {
                      transform: [{ scale: buildingBounce }],
                      opacity: buildingBounce,
                      backgroundColor: isDark ? 'rgba(95, 211, 211, 0.2)' : 'rgba(95, 211, 211, 0.15)',
                      borderColor: colors.primary,
                    },
                  ]}
                >
                  <Text style={[styles.unlockText, { color: leveledUp ? '#FFFFFF' : colors.primary }]}>
                    🏗️ New Building Unlocked!
                  </Text>
                </Animated.View>
              )}
              
              {leveledUp && <Text style={styles.levelUpSubtitle}>Amazing progress! 🌱</Text>}
              
              <Text style={[styles.tapHint, { color: leveledUp ? 'rgba(255, 255, 255, 0.6)' : isDark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }]}>
                Tap to continue or wait 5s
              </Text>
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
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width - spacing.xl * 4,
    maxWidth: 340,
    zIndex: 10,
  },
  card: {
    padding: spacing.xxl,
    borderRadius: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 15,
  },
  emoji: {
    fontSize: 80,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    fontWeight: '800',
    marginBottom: spacing.sm,
    fontSize: 28,
  },
  levelUpTitle: {
    fontSize: 36,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  xpText: {
    ...typography.headline,
    fontWeight: '800',
    fontSize: 26,
  },
  levelUpXP: {
    color: '#FFFFFF',
    fontSize: 30,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  levelUpSubtitle: {
    ...typography.body,
    color: '#FFFFFF',
    marginTop: spacing.md,
    fontWeight: '700',
    fontSize: 16,
  },
  resourcesContainer: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
  },
  resourceTextLarge: {
    ...typography.headline,
    fontWeight: '900',
    fontSize: 32,
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  unlockBadge: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 20,
    borderWidth: 3,
  },
  unlockText: {
    ...typography.body,
    fontWeight: '800',
    fontSize: 16,
  },
  tapHint: {
    ...typography.caption,
    marginTop: spacing.lg,
    fontSize: 13,
    fontStyle: 'italic',
  },
  particle: {
    position: 'absolute',
    zIndex: 1,
  },
  particleEmoji: {
    fontSize: 22,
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
  oasisGlowOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    zIndex: 4,
  },
});
