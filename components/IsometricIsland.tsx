import React from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Svg, { Path, Polygon, Circle, G, Defs, LinearGradient, Stop } from 'react-native-svg';
import BuildingSprite from './BuildingSprite';
import { colors } from '../utils/designSystem';

const { width } = Dimensions.get('window');
const ISLAND_SIZE = width - 40;

const GRID_COLS = 8;
const GRID_ROWS = 8;
const TILE_WIDTH = 60;
const TILE_HEIGHT = 30;

function gridToIso(gridX: number, gridY: number): { x: number; y: number } {
  const x = (gridX - gridY) * (TILE_WIDTH / 2);
  const y = (gridX + gridY) * (TILE_HEIGHT / 2);
  return { x, y };
}

interface IsometricIslandProps {
  onGridTap?: (gridX: number, gridY: number) => void;
  placedBuildings?: Array<{
    id: string;
    buildingType: string;
    gridX: number;
    gridY: number;
  }>;
  level: number;
}

export default function IsometricIsland({
  onGridTap,
  placedBuildings = [],
  level,
}: IsometricIslandProps) {
  const centerX = ISLAND_SIZE / 2;
  const centerY = ISLAND_SIZE / 2 - 50;

  const handleTilePress = (gridX: number, gridY: number) => {
    if (onGridTap) {
      onGridTap(gridX, gridY);
    }
  };

  const renderIslandBase = () => {
    const tiles = [];
    
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const { x, y } = gridToIso(col, row);
        const adjustedX = centerX + x;
        const adjustedY = centerY + y;
        
        const tilePoints = `
          ${adjustedX},${adjustedY}
          ${adjustedX + TILE_WIDTH / 2},${adjustedY + TILE_HEIGHT / 2}
          ${adjustedX},${adjustedY + TILE_HEIGHT}
          ${adjustedX - TILE_WIDTH / 2},${adjustedY + TILE_HEIGHT / 2}
        `;
        
        tiles.push(
          <TouchableOpacity
            key={`tile-${row}-${col}`}
            style={[
              styles.tileButton,
              {
                position: 'absolute',
                left: adjustedX - TILE_WIDTH / 2,
                top: adjustedY,
                width: TILE_WIDTH,
                height: TILE_HEIGHT,
              },
            ]}
            onPress={() => handleTilePress(col, row)}
            activeOpacity={0.7}
          >
            <Svg width={TILE_WIDTH} height={TILE_HEIGHT} style={{ position: 'absolute' }}>
              <Polygon
                points={`
                  ${TILE_WIDTH / 2},0
                  ${TILE_WIDTH},${TILE_HEIGHT / 2}
                  ${TILE_WIDTH / 2},${TILE_HEIGHT}
                  0,${TILE_HEIGHT / 2}
                `}
                fill="url(#islandGradient)"
                stroke={colors.primary}
                strokeWidth="0.5"
                opacity={0.8}
              />
            </Svg>
          </TouchableOpacity>
        );
      }
    }

    return tiles;
  };

  const renderWater = () => {
    const waterPaths = [];
    const waveCount = 8;
    
    for (let i = 0; i < waveCount; i++) {
      const y = centerY + 180 + i * 15;
      const amplitude = 8;
      const frequency = 0.02;
      
      let pathData = `M 0 ${y}`;
      for (let x = 0; x <= ISLAND_SIZE; x += 5) {
        const waveY = y + Math.sin(x * frequency + i * 0.5) * amplitude;
        pathData += ` L ${x} ${waveY}`;
      }
      
      waterPaths.push(
        <Path
          key={`wave-${i}`}
          d={pathData}
          stroke="#A8D5E2"
          strokeWidth="1.5"
          fill="none"
          opacity={0.4 - i * 0.04}
        />
      );
    }
    
    return waterPaths;
  };

  const renderTrees = () => {
    const treeCount = Math.min(10, Math.floor(level / 2) * 2 + 2);
    const trees = [];
    
    const treePositions = [
      { gridX: 1, gridY: 1 },
      { gridX: 2, gridY: 1 },
      { gridX: 6, gridY: 2 },
      { gridX: 5, gridY: 3 },
      { gridX: 1, gridY: 4 },
      { gridX: 7, gridY: 4 },
      { gridX: 3, gridY: 5 },
      { gridX: 6, gridY: 6 },
      { gridX: 2, gridY: 7 },
      { gridX: 5, gridY: 7 },
    ];
    
    for (let i = 0; i < Math.min(treeCount, treePositions.length); i++) {
      const pos = treePositions[i];
      const { x, y } = gridToIso(pos.gridX, pos.gridY);
      const treeX = centerX + x;
      const treeY = centerY + y - 20;
      
      trees.push(
        <G key={`tree-${i}`}>
          <Path
            d={`M ${treeX} ${treeY} L ${treeX} ${treeY + 25}`}
            stroke="#8B4513"
            strokeWidth="3"
          />
          <Circle cx={treeX} cy={treeY - 10} r={12} fill={colors.primary} opacity={0.9} />
          <Circle cx={treeX - 6} cy={treeY - 5} r={10} fill={colors.primary} opacity={0.85} />
          <Circle cx={treeX + 6} cy={treeY - 5} r={10} fill={colors.primary} opacity={0.85} />
        </G>
      );
    }
    
    return trees;
  };

  const renderPlacedBuildings = () => {
    return placedBuildings.map((building) => {
      const { x, y } = gridToIso(building.gridX, building.gridY);
      const buildingX = centerX + x;
      const buildingY = centerY + y - 30;
      
      return (
        <View
          key={building.id}
          style={{
            position: 'absolute',
            left: buildingX - 20,
            top: buildingY - 20,
          }}
        >
          <Svg width={80} height={80}>
            <BuildingSprite
              buildingType={building.buildingType}
              x={40}
              y={40}
              size={40}
            />
          </Svg>
        </View>
      );
    });
  };

  return (
    <View style={styles.container}>
      <Svg width={ISLAND_SIZE} height={ISLAND_SIZE} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="islandGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#E8F0E8" />
            <Stop offset="100%" stopColor="#C4E8E1" />
          </LinearGradient>
        </Defs>
        
        {renderWater()}
      </Svg>
      
      <Svg width={ISLAND_SIZE} height={ISLAND_SIZE} style={{ position: 'absolute' }}>
        {renderTrees()}
      </Svg>
      
      {renderIslandBase()}
      {renderPlacedBuildings()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: ISLAND_SIZE,
    height: ISLAND_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tileButton: {
    zIndex: 1,
  },
});
