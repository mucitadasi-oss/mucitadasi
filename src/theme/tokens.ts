export const palette = {
  mint: '#7EE0C1',
  sunny: '#FFD36E',
  coral: '#FF8A8A',
  lavender: '#B8A7FF',
  sky: '#7EC8FF',
  cream: '#FFF8F0',
  ink: '#2E2A4A',
  white: '#FFFFFF',
  shadow: 'rgba(46, 42, 74, 0.18)',
  softShadow: 'rgba(46, 42, 74, 0.10)',
};

export const radius = {
  sm: 12,
  md: 20,
  lg: 28,
  xl: 36,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  xs: 14,
  sm: 18,
  md: 24,
  lg: 32,
  xl: 48,
  xxl: 64,
};

export const tap = {
  min: 88,
};

export const shadow = {
  soft: {
    shadowColor: '#2E2A4A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  lift: {
    shadowColor: '#2E2A4A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 10,
  },
};

export const moduleColors = {
  numbers: palette.coral,
  colors: palette.sunny,
  animals: palette.mint,
  directions: palette.lavender,
  flags: palette.sky,
};

export type Theme = {
  palette: typeof palette;
  radius: typeof radius;
  spacing: typeof spacing;
  typography: typeof typography;
  tap: typeof tap;
  shadow: typeof shadow;
  moduleColors: typeof moduleColors;
};

export const theme: Theme = {
  palette,
  radius,
  spacing,
  typography,
  tap,
  shadow,
  moduleColors,
};
