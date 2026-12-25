import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// ----------------------------------------------------------------------------
// FLAYRA DESIGN SYSTEM — ELECTRIC VIOLET & ROSE MIST (#8B5CF6 + #F43F5E)
// ----------------------------------------------------------------------------

export const COLORS = {
  // Brand / Electric Violet & Rose Mist
  primary: '#F43F5E',          // Rose Mist
  primaryDark: '#BE123C',      // Deep Rose
  primaryLight: '#FDA4AF',     // Soft Rose Mist
  rose: '#F43F5E',
  roseDark: '#9F1239',
  roseGlow: 'rgba(244, 63, 94, 0.38)',
  accentPink: '#EC4899',
  
  // Primary Accent (Electric Violet — mapped onto gold tokens for app-wide harmony)
  gold: '#8B5CF6',             // Electric Violet
  goldLight: '#C4B5FD',        // Soft Lavender highlight
  goldDark: '#6D28D9',         // Deep Violet
  goldMuted: 'rgba(139, 92, 246, 0.65)',
  goldGlow: 'rgba(139, 92, 246, 0.42)',
  
  // Base / Deep Velvet Night Surfaces (#0D0B14)
  background: '#0D0B14',
  surface: '#151221',
  surfaceElevated: '#1D1830',
  surfaceCard: '#171326',
  secondary: '#151221',
  gray: '#8A83A6',
  lightGray: '#B4AFCC',
  text: '#FFFFFF',
  
  // Accents
  accent: '#38BDF8',           // Sky Cyan
  accentPurple: '#8B5CF6',     // Electric Violet
  accentEmerald: '#10B981',    // Emerald
  
  // Glassmorphism
  glass: 'rgba(139, 92, 246, 0.06)',
  glassDiamond: 'rgba(255, 255, 255, 0.08)',
  glassGold: 'rgba(139, 92, 246, 0.12)',
  glassDark: 'rgba(13, 11, 20, 0.84)',
  glassBorder: 'rgba(196, 181, 253, 0.14)',
  goldBorder: 'rgba(139, 92, 246, 0.34)',
  roseBorder: 'rgba(244, 63, 94, 0.34)',
  
  // Typography
  textPrimary: '#F8F7FC',
  textSecondary: '#C8C3DA',
  textMuted: '#8D86A8',
  textGold: '#C4B5FD',

  // Standard Status
  white: '#FFFFFF',
  black: '#000000',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
};

// Crisp Light Theme — Soft Lavender Mist (#FAF9FE)
export const LIGHT_COLORS = {
  ...COLORS,
  background: '#FAF9FE',
  surface: '#FFFFFF',
  surfaceElevated: '#F2EFFB',
  surfaceCard: '#FFFFFF',
  secondary: '#1B1430',
  text: '#1B1430',
  gray: '#6E6687',
  lightGray: '#9D95B5',

  glass: 'rgba(139, 92, 246, 0.05)',
  glassDiamond: 'rgba(139, 92, 246, 0.08)',
  glassGold: 'rgba(139, 92, 246, 0.10)',
  glassDark: 'rgba(255, 255, 255, 0.92)',
  glassBorder: 'rgba(109, 40, 217, 0.12)',
  goldBorder: 'rgba(124, 58, 237, 0.28)',
  roseBorder: 'rgba(244, 63, 94, 0.25)',

  textPrimary: '#1B1430',
  textSecondary: '#473E63',
  textMuted: '#6E6687',
  textGold: '#6D28D9',
  goldLight: '#6D28D9',
};

export const DARK_COLORS = COLORS;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const SIZES = {
  width,
  height,
  radiusSmall: 8,
  radiusMedium: 16,
  radiusLarge: 28,      // Soft squircle
  radiusExtraLarge: 40,
  radiusMax: 9999,      // Pill shape
};

export const SHADOWS = {
  // Premium subtle drop shadows
  soft: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  light: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  medium: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  royalCard: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.65,
    shadowRadius: 30,
    elevation: 20,
  },
  heavy: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.65,
    shadowRadius: 30,
    elevation: 20,
  },
  // Refined Modern Shadows (Crisp depth, no harsh neon rectangles)
  glowPrimary: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 14,
  },
  glowGold: {
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 10,
  },
  glowRose: {
    shadowColor: COLORS.rose,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.20,
    shadowRadius: 24,
    elevation: 10,
  },
  glowAccent: {
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  glowPurple: {
    shadowColor: COLORS.accentPurple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 30,
    elevation: 20,
  }
};

export const TYPOGRAPHY = {
  h1: { fontSize: 36, fontWeight: '900', letterSpacing: -0.5, color: COLORS.textPrimary },
  h2: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3, color: COLORS.textPrimary },
  h3: { fontSize: 20, fontWeight: '700', letterSpacing: 0, color: COLORS.textPrimary },
  h4: { fontSize: 18, fontWeight: '700', letterSpacing: 0, color: COLORS.textPrimary },
  subtitle: { fontSize: 16, fontWeight: '600', color: COLORS.textSecondary },
  caption: { fontSize: 12, fontWeight: '500', color: COLORS.textMuted },
  royalTitle: { fontSize: 30, fontWeight: '900', letterSpacing: 1.5, color: COLORS.white, textTransform: 'uppercase' },
  body: { fontSize: 16, fontWeight: '500', color: COLORS.textSecondary, lineHeight: 24 },
  bodySmall: { fontSize: 14, fontWeight: '500', color: COLORS.textMuted },
  label: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.5, color: COLORS.textSecondary },
  royalLabel: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 2, color: COLORS.gold },
};

// Moti / Reanimated Animation Configurations
export const ANIMATION = {
  spring: {
    stiff: { type: 'spring', stiffness: 300, damping: 20 },
    bouncy: { type: 'spring', stiffness: 200, damping: 10 },
    fluid: { type: 'spring', stiffness: 150, damping: 20, mass: 0.5 },
    royal: { type: 'spring', stiffness: 120, damping: 18, mass: 0.8 },
  },
  timing: {
    fast: { type: 'timing', duration: 150 },
    medium: { type: 'timing', duration: 300 },
    slow: { type: 'timing', duration: 600 },
    ambient: { type: 'timing', duration: 4000 },
  }
};
