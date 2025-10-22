import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Rect, Circle, Path, Polygon } from 'react-native-svg';
import { getThemeById } from '../utils/themes';

const { width, height } = Dimensions.get('window');

interface WorldProps {
  level: number;
  themeId: string;
}

export default function World({ level, themeId }: WorldProps) {
  const theme = getThemeById(themeId);

  const renderTrees = () => {
    const trees = [];
    const treeCount = Math.min(Math.floor(level / 2), 10);
    
    for (let i = 0; i < treeCount; i++) {
      const x = 50 + (i * (width - 100) / treeCount);
      const y = height * 0.6 + (Math.sin(i) * 20);
      const size = 0.8 + (Math.random() * 0.4);
      
      trees.push(
        <View key={`tree-${i}`} style={{ position: 'absolute', left: x, top: y }}>
          <Svg width={30 * size} height={50 * size}>
            <Rect x="12" y="30" width="6" height="20" fill="#8B4513" />
            <Polygon points="15,5 5,30 25,30" fill={theme.colors.accent} />
            <Polygon points="15,15 7,32 23,32" fill={theme.colors.primary} opacity={0.8} />
          </Svg>
        </View>
      );
    }
    
    return trees;
  };

  const renderBuildings = () => {
    if (level < 5) return null;
    
    const buildings = [];
    const buildingCount = Math.min(Math.floor((level - 5) / 3), 5);
    
    for (let i = 0; i < buildingCount; i++) {
      const x = 100 + (i * (width - 200) / buildingCount);
      const buildingHeight = 60 + (Math.random() * 40);
      
      buildings.push(
        <View key={`building-${i}`} style={{ position: 'absolute', left: x, bottom: 100 }}>
          <Svg width={50} height={buildingHeight}>
            <Rect x="0" y="0" width="50" height={buildingHeight} fill={theme.colors.secondary} opacity={0.7} />
            <Rect x="5" y="5" width="10" height="10" fill={theme.colors.background} />
            <Rect x="20" y="5" width="10" height="10" fill={theme.colors.background} />
            <Rect x="35" y="5" width="10" height="10" fill={theme.colors.background} />
          </Svg>
        </View>
      );
    }
    
    return buildings;
  };

  const renderMountains = () => {
    return (
      <Svg width={width} height={200} style={styles.mountains}>
        <Polygon 
          points={`0,200 ${width * 0.3},100 ${width * 0.5},200`} 
          fill={theme.colors.secondary} 
          opacity={0.3} 
        />
        <Polygon 
          points={`${width * 0.4},200 ${width * 0.7},80 ${width},200`} 
          fill={theme.colors.primary} 
          opacity={0.2} 
        />
      </Svg>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {renderMountains()}
      {renderBuildings()}
      {renderTrees()}
      
      <Svg width={width} height={40} style={styles.ground}>
        <Rect x="0" y="0" width={width} height="40" fill={theme.colors.accent} opacity={0.2} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: 0,
    left: 0,
  },
  mountains: {
    position: 'absolute',
    bottom: 150,
    left: 0,
  },
  ground: {
    position: 'absolute',
    bottom: 60,
    left: 0,
  },
});
