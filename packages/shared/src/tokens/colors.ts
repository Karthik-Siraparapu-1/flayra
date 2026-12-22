/**
 * FLAYRA DESIGN SYSTEM — COLOR TOKENS
 * Verified Global Student Ecosystem
 */

export const colors = {
  // Brand Base Palette
  brand: {
    primary: '#6366F1',       // Indigo Flame
    primaryHover: '#4F46E5',
    primaryLight: '#818CF8',
    primaryDark: '#3730A3',
    secondary: '#EC4899',     // Aura Pink
    secondaryHover: '#DB2777',
    secondaryLight: '#F472B6',
    secondaryDark: '#9D174D',
    accent: '#8B5CF6',        // Violet Pulse
    accentLight: '#A78BFA',
  },

  // Feature Scoped Domain Colors
  domain: {
    aura: '#F43F5E',          // Aura / Match
    spark: '#F59E0B',         // Spark Hangouts
    community: '#10B981',     // Communities & Clubs
    journey: '#3B82F6',       : // Journey Journal & Career
    creator: '#8B5CF6',       // Creator Ecosystem
    alumni: '#D97706',        // Alumni Network
  },

  // Dark Theme Surface Tokens
  dark: {
    background: '#090D16',         // Obsidian Void
    surface: '#111827',            // Deep Slate
    surfaceElevated: '#1F2937',    // Card / Floating Surface
    surfaceGlass: 'rgba(17, 24, 39, 0.75)',
    border: '#374151',
    borderSubtle: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#F9FAFB',
    textSecondary: '#9CA3AF',
    textMuted: '#6B7280',
  },

  // Light Theme Surface Tokens
  light: {
    background: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceElevated: '#F3F4F6',
    surfaceGlass: 'rgba(255, 255, 255, 0.85)',
    border: '#E5E7EB',
    borderSubtle: 'rgba(0, 0, 0, 0.06)',
    textPrimary: '#111827',
    textSecondary: '#4B5563',
    textMuted: '#9CA3AF',
  },

  // Status & Feedback Tokens
  feedback: {
    success: '#10B981',
    successBg: 'rgba(16, 185, 129, 0.12)',
    warning: '#F59E0B',
    warningBg: 'rgba(245, 158, 11, 0.12)',
    danger: '#EF4444',
    dangerBg: 'rgba(239, 68, 68, 0.12)',
    info: '#3B82F6',
    infoBg: 'rgba(59, 130, 246, 0.12)',
  },

  // Gradients
  gradients: {
    flayraFlame: 'linear-gradient(135deg, #6366F1 0%, #EC4899 100%)',
    auraPulse: 'linear-gradient(135deg, #F43F5E 0%, #8B5CF6 100%)',
    sparkGlow: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)',
    glassDark: 'linear-gradient(180deg, rgba(31, 41, 55, 0.7) 0%, rgba(17, 24, 39, 0.85) 100%)',
    glassLight: 'linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(243, 244, 246, 0.75) 100%)',
  }
} as const;

export type Colors = typeof colors;
