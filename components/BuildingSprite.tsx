import React from 'react';
import Svg, { Path, Rect, Circle, Polygon, G } from 'react-native-svg';

interface BuildingSpriteProps {
  buildingType: string;
  x: number;
  y: number;
  size?: number;
}

export default function BuildingSprite({
  buildingType,
  x,
  y,
  size = 40,
}: BuildingSpriteProps) {
  
  const renderCampfire = () => (
    <G>
      <Circle cx={x} cy={y + 5} r={15} fill="#FF6B35" opacity={0.3} />
      <Polygon
        points={`${x},${y - 10} ${x - 8},${y + 5} ${x + 8},${y + 5}`}
        fill="#FF9500"
      />
      <Polygon
        points={`${x},${y - 5} ${x - 5},${y + 5} ${x + 5},${y + 5}`}
        fill="#FFD700"
      />
      <Rect x={x - 12} y={y + 5} width={4} height={12} fill="#8B4513" transform={`rotate(-20 ${x - 10} ${y + 11})`} />
      <Rect x={x + 8} y={y + 5} width={4} height={12} fill="#8B4513" transform={`rotate(20 ${x + 10} ${y + 11})`} />
    </G>
  );

  const renderTent = () => (
    <G>
      <Polygon
        points={`${x},${y - 20} ${x - 20},${y + 10} ${x + 20},${y + 10}`}
        fill="#E8E8D0"
        stroke="#A0A090"
        strokeWidth="1.5"
      />
      <Polygon
        points={`${x},${y - 20} ${x},${y + 10} ${x + 20},${y + 10}`}
        fill="#D0D0B8"
      />
      <Path
        d={`M ${x - 10} ${y} L ${x + 10} ${y}`}
        stroke="#A0A090"
        strokeWidth="1"
      />
    </G>
  );

  const renderHouse = () => (
    <G>
      <Rect x={x - 20} y={y - 10} width={40} height={30} fill="#E8D4B8" stroke="#A89070" strokeWidth="2" />
      <Rect x={x - 20} y={y - 10} width={20} height={30} fill="#D0C0A8" />
      <Polygon
        points={`${x - 25},${y - 10} ${x},${y - 30} ${x + 25},${y - 10}`}
        fill="#C74040"
      />
      <Rect x={x - 8} y={y + 5} width={10} height={15} fill="#8B6040" />
      <Rect x={x + 5} y={y - 2} width={8} height={8} fill="#87CEEB" />
    </G>
  );

  const renderFarm = () => (
    <G>
      <Rect x={x - 25} y={y} width={50} height={20} fill="#D4C4A0" stroke="#A89070" strokeWidth="2" />
      <Path
        d={`M ${x - 5} ${y - 2} L ${x} ${y - 10} L ${x} ${y + 10}`}
        stroke="#FFD700"
        strokeWidth="3"
      />
      <Path
        d={`M ${x + 5} ${y - 2} L ${x + 10} ${y - 10} L ${x + 10} ${y + 10}`}
        stroke="#FFD700"
        strokeWidth="3"
      />
      <Circle cx={x - 5} cy={y - 8} r={3} fill="#FFD700" />
      <Circle cx={x + 5} cy={y - 8} r={3} fill="#FFD700" />
    </G>
  );

  const renderBridge = () => (
    <G>
      <Rect x={x - 30} y={y} width={60} height={8} fill="#A0826D" stroke="#80654D" strokeWidth="2" />
      <Rect x={x - 28} y={y - 10} width={4} height={20} fill="#80654D" />
      <Rect x={x - 8} y={y - 10} width={4} height={20} fill="#80654D" />
      <Rect x={x + 12} y={y - 10} width={4} height={20} fill="#80654D" />
      <Path
        d={`M ${x - 30} ${y - 5} Q ${x} ${y - 12} ${x + 30} ${y - 5}`}
        stroke="#80654D"
        strokeWidth="2"
        fill="none"
      />
    </G>
  );

  const renderWell = () => (
    <G>
      <Circle cx={x} cy={y} r={12} fill="#A0A0A0" stroke="#707070" strokeWidth="2" />
      <Circle cx={x} cy={y} r={8} fill="#4A90E2" opacity={0.6} />
      <Rect x={x - 15} y={y - 20} width={4} height={25} fill="#8B6040" />
      <Rect x={x + 11} y={y - 20} width={4} height={25} fill="#8B6040" />
      <Rect x={x - 15} y={y - 20} width={30} height={4} fill="#8B6040" />
      <Circle cx={x} cy={y - 18} r={3} fill="#606060" />
    </G>
  );

  const renderLighthouse = () => (
    <G>
      <Rect x={x - 10} y={y - 40} width={20} height={50} fill="#F5F5F0" stroke="#D0D0D0" strokeWidth="2" />
      <Rect x={x - 12} y={y - 42} width={24} height={8} fill="#C74040" />
      <Path
        d={`M ${x - 12} ${y - 42} L ${x - 14} ${y - 48} L ${x + 14} ${y - 48} L ${x + 12} ${y - 42} Z`}
        fill="#A03030"
      />
      <Circle cx={x} cy={y - 38} r={6} fill="#FFD700" opacity={0.8} />
      <Rect x={x - 8} y={y + 5} width={10} height={5} fill="#8B6040" />
    </G>
  );

  switch (buildingType) {
    case 'campfire':
      return renderCampfire();
    case 'tent':
      return renderTent();
    case 'house':
      return renderHouse();
    case 'farm':
      return renderFarm();
    case 'bridge':
      return renderBridge();
    case 'well':
      return renderWell();
    case 'lighthouse':
      return renderLighthouse();
    default:
      return null;
  }
}
