const lightColors = {
  bg: '#F5F5F0',
  bgAccent: '#E8F0E8',
  primary: '#5FD3D3',
  secondary: '#C4E8E1',
  accent: '#F0C8C8',
  text: '#2C3E50',
  dark: '#1A1F2E',
  sage: '#C4E8E1',
  dustyRose: '#F0C8C8',
  lavender: '#E6D9F0',
  white: '#FFFFFF',
  
  gradient: {
    background: ['#F5F5F0', '#E8F0E8'],
    timer: ['#5FD3D3', '#C4E8E1'],
    levelBar: ['#5FD3D3', '#C4E8E1'],
  },
};

const darkColors = {
  bg: '#1A1F2E',
  bgAccent: '#16213E',
  primary: '#5FD3D3',
  secondary: '#C4E8E1',
  accent: '#F0C8C8',
  text: '#FFFFFF',
  dark: '#0D1117',
  sage: '#C4E8E1',
  dustyRose: '#F0C8C8',
  lavender: '#B99EDB',
  white: '#FFFFFF',
  
  gradient: {
    background: ['#1A1F2E', '#16213E'],
    timer: ['#5FD3D3', '#B99EDB'],
    levelBar: ['#5FD3D3', '#B99EDB'],
  },
};

export const colors = lightColors;

export const getColors = (isDark: boolean) => isDark ? darkColors : lightColors;

export const typography = {
  display: {
    fontFamily: 'System',
    fontSize: 48,
    fontWeight: '700' as const,
  },
  title: {
    fontFamily: 'System',
    fontSize: 32,
    fontWeight: '700' as const,
  },
  headline: {
    fontFamily: 'System',
    fontSize: 24,
    fontWeight: '600' as const,
  },
  body: {
    fontFamily: 'System',
    fontSize: 16,
    fontWeight: '400' as const,
  },
  caption: {
    fontFamily: 'System',
    fontSize: 12,
    fontWeight: '400' as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  full: 9999,
};

export const animations = {
  duration: {
    quick: 150,
    normal: 300,
    slow: 600,
    celebration: 10000,
  },
  
  spring: {
    button: {
      damping: 15,
      stiffness: 400,
    },
    celebration: {
      damping: 10,
      stiffness: 100,
    },
    bounce: {
      damping: 8,
      stiffness: 200,
    },
  },
  
  timing: {
    easeOut: 'ease-out' as const,
    easeInOut: 'ease-in-out' as const,
    spring: 'spring' as const,
  },
};

export const sizes = {
  timerRing: {
    diameter: 300,
    strokeWidth: 10,
  },
  
  button: {
    height: 60,
    borderRadius: borderRadius.lg,
  },
  
  tree: {
    maxHeight: 200,
    stages: 5,
  },
};

export const particles = {
  confetti: {
    count: 80,
    colors: ['#5FD3D3', '#F0C8C8', '#C4E8E1'],
    duration: 1500,
  },
  
  leaves: {
    count: 3,
    interval: 300000,
    duration: 2000,
    color: '#5FD3D3',
  },
};
