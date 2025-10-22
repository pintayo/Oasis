import { Resources } from '../types';

export interface BuildingConfig {
  id: string;
  name: string;
  emoji: string;
  unlockLevel: number;
  cost: Resources;
  description: string;
  gridSize: { width: number; height: number };
}

export const BUILDINGS: Record<string, BuildingConfig> = {
  campfire: {
    id: 'campfire',
    name: 'Campfire',
    emoji: '🔥',
    unlockLevel: 5,
    cost: { wood: 30, stone: 10, coins: 5 },
    description: 'A cozy campfire for warmth',
    gridSize: { width: 1, height: 1 },
  },
  tent: {
    id: 'tent',
    name: 'Tent',
    emoji: '⛺',
    unlockLevel: 10,
    cost: { wood: 60, stone: 20, coins: 10 },
    description: 'Simple shelter for rest',
    gridSize: { width: 2, height: 2 },
  },
  house: {
    id: 'house',
    name: 'House',
    emoji: '🏠',
    unlockLevel: 15,
    cost: { wood: 100, stone: 50, coins: 20 },
    description: 'A proper home',
    gridSize: { width: 2, height: 2 },
  },
  farm: {
    id: 'farm',
    name: 'Farm',
    emoji: '🌾',
    unlockLevel: 20,
    cost: { wood: 80, stone: 30, coins: 25 },
    description: 'Grow your own food',
    gridSize: { width: 3, height: 2 },
  },
  bridge: {
    id: 'bridge',
    name: 'Bridge',
    emoji: '🌉',
    unlockLevel: 30,
    cost: { wood: 150, stone: 100, coins: 50 },
    description: 'Connect to new island',
    gridSize: { width: 3, height: 1 },
  },
  well: {
    id: 'well',
    name: 'Well',
    emoji: '💧',
    unlockLevel: 35,
    cost: { wood: 50, stone: 80, coins: 30 },
    description: 'Fresh water source',
    gridSize: { width: 1, height: 1 },
  },
  lighthouse: {
    id: 'lighthouse',
    name: 'Lighthouse',
    emoji: '🗼',
    unlockLevel: 50,
    cost: { wood: 200, stone: 150, coins: 100 },
    description: 'Legendary beacon of focus',
    gridSize: { width: 2, height: 3 },
  },
};

export const RESOURCE_REWARDS_PER_SESSION = {
  wood: 20,
  stone: 10,
  coins: 5,
};

export function canAffordBuilding(resources: Resources, buildingId: string): boolean {
  const building = BUILDINGS[buildingId];
  if (!building) return false;
  
  return (
    resources.wood >= building.cost.wood &&
    resources.stone >= building.cost.stone &&
    resources.coins >= building.cost.coins
  );
}

export function subtractCost(resources: Resources, buildingId: string): Resources {
  const building = BUILDINGS[buildingId];
  if (!building) return resources;
  
  return {
    wood: resources.wood - building.cost.wood,
    stone: resources.stone - building.cost.stone,
    coins: resources.coins - building.cost.coins,
  };
}

export function getBuildingsUnlockedAtLevel(level: number): string[] {
  return Object.values(BUILDINGS)
    .filter(b => b.unlockLevel === level)
    .map(b => b.id);
}
