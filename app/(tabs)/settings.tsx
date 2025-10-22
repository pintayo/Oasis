import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../store/useStore';
import { getThemeById, getAvailableThemes, THEMES } from '../../utils/themes';
import { useDarkMode } from '../../utils/useDarkMode';
import { getColors } from '../../utils/designSystem';
import * as Haptics from 'expo-haptics';
import { DEV_MODE, DEV_XP_PER_SECOND } from '../../utils/devConfig';

export default function SettingsScreen() {
  const { progress, selectedTheme, setSelectedTheme, updateTimerState, timerState, loadLocalData, darkModePreference, setDarkModePreference } = useStore();
  const systemColorScheme = useColorScheme();
  const isDark = useDarkMode();
  const colors = getColors(isDark);
  const theme = getThemeById(selectedTheme);
  const [customDuration, setCustomDuration] = useState('25');

  useEffect(() => {
    loadLocalData();
  }, []);

  const availableThemes = getAvailableThemes(
    progress?.currentLevel || 1,
    progress?.isPremium || false
  );

  const handleThemeSelect = async (themeId: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTheme(themeId);
  };

  const handleDurationChange = (text: string) => {
    setCustomDuration(text);
    const minutes = parseInt(text) || 25;
    const seconds = minutes * 60;
    updateTimerState({ 
      duration: seconds,
      timeRemaining: seconds,
    });
  };

  const handleDarkModeChange = async (mode: 'system' | 'light' | 'dark') => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDarkModePreference(mode);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.bg : theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.title, { color: isDark ? colors.text : theme.colors.accent }]}>Settings</Text>

        <View style={[styles.card, { backgroundColor: isDark ? colors.bgAccent : '#fff' }]}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.text : theme.colors.accent }]}>
            Appearance
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#666' }]}>
            Choose your preferred theme
          </Text>
          {darkModePreference === 'system' && (
            <Text style={[styles.systemHint, { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#999' }]}>
              Following device: {systemColorScheme === 'dark' ? 'Dark' : 'Light'} mode
            </Text>
          )}
          
          <View style={styles.darkModeOptions}>
            {[
              { id: 'system', label: 'System', icon: 'phone-portrait-outline' },
              { id: 'light', label: 'Light', icon: 'sunny-outline' },
              { id: 'dark', label: 'Dark', icon: 'moon-outline' },
            ].map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.darkModeButton,
                  {
                    backgroundColor: darkModePreference === option.id
                      ? colors.primary
                      : isDark ? colors.bg : theme.colors.background,
                    borderColor: darkModePreference === option.id
                      ? colors.primary
                      : isDark ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0',
                  }
                ]}
                onPress={() => handleDarkModeChange(option.id as 'system' | 'light' | 'dark')}
              >
                <Ionicons
                  name={option.icon as any}
                  size={24}
                  color={darkModePreference === option.id
                    ? '#fff'
                    : isDark ? colors.text : theme.colors.accent}
                />
                <Text
                  style={[
                    styles.darkModeLabel,
                    {
                      color: darkModePreference === option.id
                        ? '#fff'
                        : isDark ? colors.text : theme.colors.accent,
                    }
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: isDark ? colors.bgAccent : '#fff' }]}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.text : theme.colors.accent }]}>
            Timer Duration {DEV_MODE && '🔧'}
          </Text>
          {DEV_MODE && (
            <Text style={[styles.devModeLabel, { color: '#FF6B00' }]}>
              Dev Mode Active - 1 second = {DEV_XP_PER_SECOND} XP
            </Text>
          )}
          <View style={styles.durationContainer}>
            <TextInput
              style={[styles.input, { 
                borderColor: isDark ? colors.primary : theme.colors.secondary, 
                color: isDark ? colors.text : theme.colors.accent,
                backgroundColor: isDark ? colors.bg : '#fff',
              }]}
              value={customDuration}
              onChangeText={handleDurationChange}
              keyboardType="numeric"
              placeholder="25"
              placeholderTextColor={isDark ? 'rgba(255, 255, 255, 0.4)' : '#999'}
            />
            <Text style={[styles.durationLabel, { color: isDark ? colors.text : theme.colors.accent }]}>minutes</Text>
          </View>
          
          <View style={styles.presetButtons}>
            {DEV_MODE && (
              <TouchableOpacity
                style={[
                  styles.presetButton,
                  styles.devButton,
                  { 
                    backgroundColor: timerState.duration === 1
                      ? '#FF6B00'
                      : isDark ? colors.bg : theme.colors.background 
                  }
                ]}
                onPress={() => {
                  setCustomDuration('0');
                  updateTimerState({ 
                    duration: 1,
                    timeRemaining: 1,
                  });
                }}
              >
                <Text
                  style={[
                    styles.presetText,
                    { 
                      color: timerState.duration === 1
                        ? '#fff' 
                        : isDark ? colors.text : theme.colors.accent 
                    }
                  ]}
                >
                  1s
                </Text>
              </TouchableOpacity>
            )}
            {[15, 25, 45, 60].map((duration) => (
              <TouchableOpacity
                key={duration}
                style={[
                  styles.presetButton,
                  { 
                    backgroundColor: parseInt(customDuration) === duration 
                      ? (isDark ? colors.primary : theme.colors.primary)
                      : (isDark ? colors.bg : theme.colors.background),
                    borderWidth: isDark ? 1 : 0,
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                  }
                ]}
                onPress={() => handleDurationChange(duration.toString())}
              >
                <Text
                  style={[
                    styles.presetText,
                    { 
                      color: parseInt(customDuration) === duration 
                        ? '#fff' 
                        : isDark ? colors.text : theme.colors.accent 
                    }
                  ]}
                >
                  {duration}m
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: isDark ? colors.bgAccent : '#fff' }]}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.text : theme.colors.accent }]}>Themes</Text>
          <Text style={[styles.subtitle, { color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#666' }]}>
            Unlock more themes as you level up
          </Text>
          
          <View style={styles.themesContainer}>
            {THEMES.map((t) => {
              const isAvailable = availableThemes.some(at => at.id === t.id);
              const isSelected = t.id === selectedTheme;
              
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[
                    styles.themeCard,
                    { 
                      backgroundColor: t.colors.background,
                      borderColor: isSelected ? t.colors.primary : 'transparent',
                      borderWidth: isSelected ? 3 : 1,
                      opacity: isAvailable ? 1 : 0.4,
                    }
                  ]}
                  onPress={() => isAvailable && handleThemeSelect(t.id)}
                  disabled={!isAvailable}
                >
                  <View style={styles.themeColors}>
                    <View style={[styles.colorDot, { backgroundColor: t.colors.primary }]} />
                    <View style={[styles.colorDot, { backgroundColor: t.colors.secondary }]} />
                    <View style={[styles.colorDot, { backgroundColor: t.colors.accent }]} />
                  </View>
                  <Text style={[styles.themeName, { color: t.colors.accent }]}>
                    {t.name}
                  </Text>
                  {!isAvailable && (
                    <View style={styles.lockedBadge}>
                      <Ionicons name="lock-closed" size={16} color="#666" />
                      <Text style={styles.unlockText}>Level {t.unlockLevel}</Text>
                    </View>
                  )}
                  {t.isPremium && !isAvailable && (
                    <View style={[styles.premiumBadge, { backgroundColor: theme.colors.primary }]}>
                      <Ionicons name="diamond" size={12} color="#fff" />
                      <Text style={styles.premiumBadgeText}>Premium</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: isDark ? colors.bgAccent : '#fff' }]}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.text : theme.colors.accent }]}>Account</Text>
          <TouchableOpacity style={styles.settingRow}>
            <Ionicons name="person-outline" size={24} color={isDark ? colors.text : theme.colors.accent} />
            <Text style={[styles.settingText, { color: isDark ? colors.text : theme.colors.accent }]}>
              {progress?.isPremium ? 'Premium Account' : 'Free Account'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingRow}>
            <Ionicons name="notifications-outline" size={24} color={isDark ? colors.text : theme.colors.accent} />
            <Text style={[styles.settingText, { color: isDark ? colors.text : theme.colors.accent }]}>Notifications</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.version, { color: isDark ? 'rgba(255, 255, 255, 0.4)' : '#999' }]}>FocusScape v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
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
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 16,
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  input: {
    flex: 1,
    height: 50,
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 18,
    fontWeight: '600',
  },
  durationLabel: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  presetButtons: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  presetButton: {
    flex: 1,
    minWidth: 60,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  devButton: {
    borderWidth: 2,
    borderColor: '#FF6B00',
  },
  devModeLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
  },
  presetText: {
    fontSize: 16,
    fontWeight: '600',
  },
  themesContainer: {
    gap: 12,
  },
  themeCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  themeColors: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  themeName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  unlockText: {
    fontSize: 12,
    color: '#666',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  premiumBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 16,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 20,
    marginBottom: 40,
  },
  darkModeOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  darkModeButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    gap: 8,
  },
  darkModeLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  systemHint: {
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
});
