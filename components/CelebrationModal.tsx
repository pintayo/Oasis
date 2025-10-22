import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableWithoutFeedback, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import CelebrationParticles from './CelebrationParticles';
import XPCounterAnimation from './XPCounterAnimation';
import LevelBarAnimation from './LevelBarAnimation';
import TreeAnimation from './TreeAnimation';
import { colors, typography, spacing, animations } from '../utils/designSystem';

const { height } = Dimensions.get('window');

interface CelebrationModalProps {
  visible: boolean;
  xpEarned: number;
  currentLevel: number;
  currentXP: number;
  maxXP: number;
  treeStage: number;
  leveledUp?: boolean;
  onDismiss: () => void;
}

export default function CelebrationModal({
  visible,
  xpEarned,
  currentLevel,
  currentXP,
  maxXP,
  treeStage,
  leveledUp = false,
  onDismiss,
}: CelebrationModalProps) {
  const [showParticles, setShowParticles] = useState(false);
  const [showXP, setShowXP] = useState(false);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      setShowParticles(true);
      
      opacity.value = withTiming(1, { duration: 300 });
      scale.value = withSequence(
        withDelay(200, withSpring(1, animations.spring.celebration)),
      );

      setTimeout(() => setShowXP(true), 800);

      const autoDismissTimer = setTimeout(() => {
        onDismiss();
      }, 10000);

      return () => clearTimeout(autoDismissTimer);
    } else {
      scale.value = 0;
      opacity.value = 0;
      setShowParticles(false);
      setShowXP(false);
    }
  }, [visible]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const animatedContentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onDismiss}
    >
      <TouchableWithoutFeedback onPress={onDismiss}>
        <Animated.View style={[styles.overlay, animatedContainerStyle]}>
          <LinearGradient
            colors={colors.gradient.background}
            style={StyleSheet.absoluteFillObject}
          />

          <CelebrationParticles
            isVisible={showParticles}
            onComplete={() => setShowParticles(false)}
          />

          <TouchableWithoutFeedback>
            <Animated.View style={[styles.content, animatedContentStyle]}>
              {leveledUp && (
                <View style={styles.levelUpBadge}>
                  <Text style={styles.levelUpText}>🏆 LEVEL UP!</Text>
                </View>
              )}

              <View style={styles.treeContainer}>
                <TreeAnimation stage={treeStage} progress={1} size={250} />
              </View>

              <View style={styles.xpContainer}>
                <XPCounterAnimation xp={xpEarned} isVisible={showXP} />
              </View>

              <View style={styles.levelBarContainer}>
                <LevelBarAnimation
                  currentXP={currentXP}
                  maxXP={maxXP}
                  level={currentLevel}
                />
              </View>

              <Text style={styles.messageText}>Great work! 🌱</Text>
              <Text style={styles.subtitleText}>Tap anywhere to continue</Text>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    width: '100%',
  },
  levelUpBadge: {
    backgroundColor: colors.lavender,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 20,
    marginBottom: spacing.xl,
    shadowColor: colors.lavender,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  levelUpText: {
    ...typography.headline,
    color: colors.white,
    fontWeight: '700',
  },
  treeContainer: {
    marginBottom: spacing.xl,
  },
  xpContainer: {
    marginVertical: spacing.lg,
    minHeight: 60,
    justifyContent: 'center',
  },
  levelBarContainer: {
    width: '100%',
    marginVertical: spacing.lg,
  },
  messageText: {
    ...typography.headline,
    color: colors.text,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  subtitleText: {
    ...typography.body,
    color: colors.text,
    opacity: 0.6,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
