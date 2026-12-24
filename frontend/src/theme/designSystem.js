import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// ----------------------------------------------------------------------------
// FLAYRA ROYAL LUXURY AESTHETIC DESIGN SYSTEM (ROYAL OBSIDIAN & CHAMPAGNE GOLD)
// ----------------------------------------------------------------------------

export const COLORS = {
  // Brand / Royal Flame & Velvet Rose
  primary: '#FF2A5E',          // Royal Velvet Flame
  primaryDark: '#B31238',      // Deep Royal Crimson
  primaryLight: '#FFA0B4',     // Rose Dust
  rose: '#FF2A5E',
  roseDark: '#9E0E31',
  roseGlow: 'rgba(255, 42, 94, 0.4)',
  accentPink: '#FF2A5E',       // Compatibility alias
  
  // Royal Champagne & Imperial Gold
  gold: '#D4AF37',             // Imperial Champagne Gold
  goldLight: '#F5E298',        // Gilded Highlights
  goldDark: '#96781E',         // Rich Antique Gold
  goldMuted: 'rgba(212, 175, 55, 0.65)',
  goldGlow: 'rgba(212, 175, 55, 0.45)',
  
  // Base / Clean Midnight Obsidian Surfaces
  background: '#09090B',       // Crisp Zinc-950 Obsidian
  surface: '#111115',          // Refined Slate Charcoal
  surfaceElevated: '#18181F',  // Elevated Card Surface
  surfaceCard: '#14141A',      // Card Surface
  secondary: '#111115',        // Compatibility fallback
  gray: '#71717A',             // Compatibility fallback
  lightGray: '#A1A1AA',        // Compatibility fallback
  text: '#FFFFFF',             // Compatibility fallback
  
  // Accents
  accent: '#00FFD1',           // Cyber Cyan Glow
  accentPurple: '#8B5CF6',     // Royal Amethyst Aura
  accentEmerald: '#10B981',    // Imperial Emerald
  
  // Luxury Glassmorphism
  glass: 'rgba(255, 255, 255, 0.04)',        // Diamond frost
  glassDiamond: 'rgba(255, 255, 255, 0.08)', // Frosted diamond glass
  glassGold: 'rgba(212, 175, 55, 0.08)',      // Subtle gilded frost
  glassDark: 'rgba(7, 7, 9, 0.78)',          // Heavy obsidian blur tint
  glassBorder: 'rgba(255, 255, 255, 0.08)',  // Precision hairline border
  goldBorder: 'rgba(212, 175, 55, 0.28)',    // Gilded metallic hairline
  roseBorder: 'rgba(255, 42, 94, 0.3)',      // Rose hairline border
  
  // Typography
  textPrimary: '#FFFFFF',
  textSecondary: '#D4D4D8',    // Soft platinum
  textMuted: '#71717A',        // Zinc 500
  textGold: '#F5E298',         // Royal text highlight

  // Standard Status
  white: '#FFFFFF',
  black: '#000000',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
};

// Elegant Warm Ivory & Champagne Gold Light Theme
export const LIGHT_COLORS = {
  ...COLORS,
  background: '#F7F6F2',
  surface: '#FFFFFF',
  surfaceElevated: '#F1EFE9',
  surfaceCard: '#FFFFFF',
  secondary: '#18181B',
  text: '#111115',
  gray: '#6B7280',
  lightGray: '#9CA3AF',

  glass: 'rgba(17, 17, 21, 0.04)',
  glassDiamond: 'rgba(17, 17, 21, 0.06)',
  glassGold: 'rgba(184, 146, 40, 0.10)',
  glassDark: 'rgba(255, 255, 255, 0.90)',
  glassBorder: 'rgba(17, 17, 21, 0.10)',
  goldBorder: 'rgba(184, 146, 40, 0.35)',
  roseBorder: 'rgba(225, 29, 72, 0.25)',

  textPrimary: '#111115',
  textSecondary: '#374151',
  textMuted: '#52525B',
  textGold: '#6E520B',
  goldLight: '#7A5C12',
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
