/**
 * FLAYRA DESIGN SYSTEM — TYPOGRAPHY, SPACING, RADIUS, MOTION, SHADOW TOKENS
 */

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

export const radius = {
  none: 0,
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const typography = {
  fontFamily: {
    sans: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    display: 'Plus Jakarta Sans, Inter, sans-serif',
    mono: 'JetBrains Mono, monospace',
  },
  fontSize: {
    micro: { size: 10, lineHeight: 14 },
    caption: { size: 12, lineHeight: 16 },
    small: { size: 14, lineHeight: 20 },
    body: { size: 16, lineHeight: 24 },
    subtitle: { size: 18, lineHeight: 28 },
    title: { size: 20, lineHeight: 28 },
    h3: { size: 24, lineHeight: 32 },
    h2: { size: 30, lineHeight: 38 },
    h1: { size: 36, lineHeight: 44 },
    display: { size: 48, lineHeight: 56 },
  },
  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

export const motion = {
  duration: {
    fast: 150,
    normal: 250,
    slow: 400,
    spring: 500,
  },
  easing: {
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    springBoost: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
} as const;

export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  glowPrimary: '0 0 20px rgba(99, 102, 241, 0.35)',
  glowAura: '0 0 20px rgba(244, 63, 94, 0.35)',
  glowSpark: '0 0 20px rgba(245, 158, 11, 0.35)',
} as const;
