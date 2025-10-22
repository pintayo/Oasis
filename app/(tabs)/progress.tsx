import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useStore } from '../../store/useStore';
import { getThemeById } from '../../utils/themes';
import { getXPProgressInCurrentLevel } from '../../utils/xpSystem';
import { useDarkMode } from '../../utils/useDarkMode';
import { getColors } from '../../utils/designSystem';

export default function ProgressScreen() {
  const { user, progress, selectedTheme, loadLocalData } = useStore();
  const isDark = useDarkMode();
  const colors = getColors(isDark);
  const theme = getThemeById(selectedTheme);

  useEffect(() => {
    loadLocalData();
  }, []);

  if (!progress || !user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.bg : theme.colors.background }]}>
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading...</Text>
      </SafeAreaView>
    );
  }

  const xpProgress = getXPProgressInCurrentLevel(progress.totalXP);

  return (
    <LinearGradient
      colors={colors.gradient.background}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={[styles.title, { color: colors.text }]}>Your Progress</Text>

          <View style={[styles.card, { backgroundColor: isDark ? colors.bgAccent : '#fff' }]}>
          <View style={styles.levelHeader}>
            <Ionicons name="trophy" size={40} color={colors.primary} />
            <View style={styles.levelInfo}>
              <Text style={[styles.levelLabel, { color: colors.text }]}>Current Level</Text>
              <Text style={[styles.levelNumber, { color: colors.primary }]}>
                {progress.currentLevel}
              </Text>
            </View>
          </View>

          <View style={styles.xpContainer}>
            <View style={styles.xpHeader}>
              <Text style={[styles.xpLabel, { color: colors.text }]}>XP Progress</Text>
              <Text style={[styles.xpText, { color: colors.primary }]}>
                {xpProgress.currentLevelXP} / {xpProgress.nextLevelXP}
              </Text>
            </View>
            <View style={[styles.xpBarContainer, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : theme.colors.background }]}>
              <View 
                style={[
                  styles.xpBar, 
                  { 
                    width: `${xpProgress.progress * 100}%`,
                    backgroundColor: colors.primary,
                  }
                ]} 
              />
            </View>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: isDark ? colors.bgAccent : '#fff' }]}>
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <Ionicons name="flame" size={32} color="#FF6B6B" />
              <Text style={[styles.statValue, { color: colors.text }]}>{user.currentStreak}</Text>
              <Text style={[styles.statLabel, { color: colors.text, opacity: 0.6 }]}>Day Streak</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0' }]} />
            <View style={styles.statItem}>
              <Ionicons name="ribbon" size={32} color="#FFD93D" />
              <Text style={[styles.statValue, { color: colors.text }]}>{user.longestStreak}</Text>
              <Text style={[styles.statLabel, { color: colors.text, opacity: 0.6 }]}>Best Streak</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0' }]} />
            <View style={styles.statItem}>
              <Ionicons name="star" size={32} color={colors.primary} />
              <Text style={[styles.statValue, { color: colors.text }]}>{progress.totalXP}</Text>
              <Text style={[styles.statLabel, { color: colors.text, opacity: 0.6 }]}>Total XP</Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: isDark ? colors.bgAccent : '#fff' }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Unlocked Themes</Text>
          <View style={styles.themesGrid}>
            {progress.unlockedThemes.map((themeId) => (
              <View key={themeId} style={[styles.themeItem, { 
                borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : theme.colors.secondary,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              }]}>
                <Ionicons name="color-palette" size={24} color={colors.primary} />
                <Text style={[styles.themeName, { color: colors.text }]}>
                  {themeId}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {!progress.isPremium && (
          <View style={styles.premiumCard}>
            <LinearGradient
              colors={isDark ? [colors.primary, colors.lavender] : [theme.colors.primary, theme.colors.accent]}
              style={styles.premiumGradient}
            >
              <Ionicons name="diamond" size={32} color="#fff" />
              <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
              <Text style={styles.premiumText}>
                Unlock all themes, levels, and AI encouragement messages
              </Text>
            </LinearGradient>
          </View>
        )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 24,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  levelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  levelInfo: {
    marginLeft: 16,
  },
  levelLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  levelNumber: {
    fontSize: 40,
    fontWeight: '700',
  },
  xpContainer: {
    marginTop: 8,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  xpLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  xpText: {
    fontSize: 14,
    fontWeight: '600',
  },
  xpBarContainer: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  xpBar: {
    height: '100%',
    borderRadius: 6,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  divider: {
    width: 1,
    backgroundColor: '#e0e0e0',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8,
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  themesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  themeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    gap: 8,
  },
  themeName: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  premiumCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  premiumGradient: {
    padding: 24,
    alignItems: 'center',
  },
  premiumTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 12,
  },
  premiumText: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.9,
  },
});
