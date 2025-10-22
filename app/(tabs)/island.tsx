import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useStore } from '../../store/useStore';
import IsometricIsland from '../../components/IsometricIsland';
import BuildingSprite from '../../components/BuildingSprite';
import { BUILDINGS } from '../../utils/buildings';
import { getColors, typography, spacing } from '../../utils/designSystem';
import { useDarkMode } from '../../utils/useDarkMode';

export default function IslandScreen() {
  const isDark = useDarkMode();
  const colors = getColors(isDark);
  const { island, progress, placeBuilding } = useStore();
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);

  const currentLevel = progress?.currentLevel || 1;

  const availableBuildings = Object.values(BUILDINGS).filter(
    building => island.unlockedBuildings.includes(building.id)
  );

  const lockedBuildings = Object.values(BUILDINGS)
    .filter(building => !island.unlockedBuildings.includes(building.id))
    .sort((a, b) => a.unlockLevel - b.unlockLevel);

  const handleBuildingSelect = (buildingId: string) => {
    setSelectedBuilding(selectedBuilding === buildingId ? null : buildingId);
  };

  const handleGridTap = (gridX: number, gridY: number) => {
    if (selectedBuilding) {
      const success = placeBuilding(selectedBuilding, gridX, gridY);
      if (success) {
        setSelectedBuilding(null);
      }
    }
  };

  return (
    <LinearGradient
      colors={colors.gradient.background}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Your Island</Text>
          <Text style={[styles.subtitle, { color: colors.text, opacity: 0.7 }]}>Level {currentLevel}</Text>
        </View>

        <View style={[styles.resourcesCard, { backgroundColor: isDark ? colors.bgAccent : 'rgba(255, 255, 255, 0.9)' }]}>
          <View style={styles.resourceItem}>
            <Text style={styles.resourceEmoji}>🪵</Text>
            <Text style={[styles.resourceValue, { color: colors.text }]}>{island.resources.wood}</Text>
          </View>
          <View style={styles.resourceItem}>
            <Text style={styles.resourceEmoji}>🪨</Text>
            <Text style={[styles.resourceValue, { color: colors.text }]}>{island.resources.stone}</Text>
          </View>
          <View style={styles.resourceItem}>
            <Text style={styles.resourceEmoji}>🪙</Text>
            <Text style={[styles.resourceValue, { color: colors.text }]}>{island.resources.coins}</Text>
          </View>
        </View>

        <View style={styles.islandContainer}>
          <IsometricIsland
            onGridTap={handleGridTap}
            placedBuildings={island.placedBuildings}
            level={currentLevel}
          />
        </View>

        {availableBuildings.length > 0 && (
          <View style={styles.buildingsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Available Buildings</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.buildingsScroll}
              contentContainerStyle={styles.buildingsContent}
            >
              {availableBuildings.map((building) => {
                const canAfford = 
                  island.resources.wood >= building.cost.wood &&
                  island.resources.stone >= building.cost.stone &&
                  island.resources.coins >= building.cost.coins;

                return (
                  <TouchableOpacity
                    key={building.id}
                    style={[
                      styles.buildingCard,
                      { backgroundColor: isDark ? colors.bgAccent : '#fff' },
                      selectedBuilding === building.id && { borderColor: colors.primary, borderWidth: 3 },
                      !canAfford && styles.buildingCardDisabled,
                    ]}
                    onPress={() => canAfford && handleBuildingSelect(building.id)}
                    disabled={!canAfford}
                  >
                    <Text style={styles.buildingEmoji}>{building.emoji}</Text>
                    <Text style={[styles.buildingName, { color: colors.text }]}>{building.name}</Text>
                    <View style={styles.costContainer}>
                      <Text style={[styles.costText, { color: colors.text, opacity: 0.7 }]}>
                        🪵 {building.cost.wood} 🪨 {building.cost.stone} 🪙 {building.cost.coins}
                      </Text>
                    </View>
                    {selectedBuilding === building.id && (
                      <Text style={[styles.tapHint, { color: colors.primary }]}>Tap island to place</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {availableBuildings.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.text, opacity: 0.6 }]}>Complete focus sessions to unlock buildings! 🌱</Text>
          </View>
        )}

        {lockedBuildings.length > 0 && (
          <View style={styles.lockedSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Coming Soon 🔒</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.buildingsScroll}
              contentContainerStyle={styles.buildingsContent}
            >
              {lockedBuildings.map((building) => {
                const levelsToGo = building.unlockLevel - currentLevel;
                const progress = Math.min((currentLevel / building.unlockLevel) * 100, 100);

                return (
                  <View
                    key={building.id}
                    style={[styles.buildingCard, styles.lockedCard, { backgroundColor: isDark ? colors.bgAccent : 'rgba(255, 255, 255, 0.5)' }]}
                  >
                    <Text style={styles.lockedEmoji}>{building.emoji}</Text>
                    <Text style={[styles.buildingName, { color: colors.text }]}>{building.name}</Text>
                    
                    <View style={[styles.lockBadge, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }]}>
                      <Text style={styles.lockIcon}>🔒</Text>
                      <Text style={[styles.lockText, { color: colors.text, opacity: 0.6 }]}>Level {building.unlockLevel}</Text>
                    </View>

                    <View style={[styles.progressBarContainer, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }]}>
                      <View style={[styles.progressBar, { width: `${progress}%`, backgroundColor: colors.primary }]} />
                    </View>
                    <Text style={[styles.progressText, { color: colors.text, opacity: 0.7 }]}>
                      {levelsToGo > 0 ? `${levelsToGo} levels to go` : 'Ready to unlock!'}
                    </Text>

                    <View style={styles.costContainer}>
                      <Text style={[styles.costText, { color: colors.text, opacity: 0.5 }]}>
                        🪵 {building.cost.wood} 🪨 {building.cost.stone} 🪙 {building.cost.coins}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}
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
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  title: {
    ...typography.title,
    color: colors.text,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.body,
    color: colors.text,
    opacity: 0.7,
    marginTop: 4,
  },
  resourcesCard: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginHorizontal: spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    marginBottom: spacing.md,
  },
  resourceItem: {
    alignItems: 'center',
  },
  resourceEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  resourceValue: {
    ...typography.body,
    color: colors.text,
    fontWeight: '700',
  },
  islandContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buildingsSection: {
    paddingBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.headline,
    color: colors.text,
    fontWeight: '600',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  buildingsScroll: {
    maxHeight: 160,
  },
  buildingsContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  buildingCard: {
    width: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: spacing.md,
    alignItems: 'center',
    marginRight: spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  buildingCardSelected: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(196, 232, 225, 0.3)',
  },
  buildingCardDisabled: {
    opacity: 0.5,
  },
  buildingEmoji: {
    fontSize: 36,
    marginBottom: spacing.sm,
  },
  buildingName: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  costContainer: {
    marginTop: spacing.xs,
  },
  costText: {
    ...typography.caption,
    color: colors.text,
    textAlign: 'center',
  },
  tapHint: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.text,
    textAlign: 'center',
    opacity: 0.7,
  },
  lockedSection: {
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
  },
  lockedCard: {
    opacity: 0.7,
    backgroundColor: 'rgba(200, 200, 200, 0.5)',
  },
  lockedEmoji: {
    fontSize: 36,
    marginBottom: spacing.sm,
    opacity: 0.4,
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
    marginVertical: spacing.xs,
  },
  lockIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  lockText: {
    ...typography.caption,
    color: '#EF4444',
    fontWeight: '700',
  },
  progressBarContainer: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 3,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  progressText: {
    ...typography.caption,
    color: colors.text,
    marginTop: 4,
    fontSize: 10,
  },
  lockedCostText: {
    opacity: 0.6,
  },
});
