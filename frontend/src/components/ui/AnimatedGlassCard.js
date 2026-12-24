import React from 'react';
import { StyleSheet, Platform, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { MotiView } from 'moti';
import { SHADOWS, SIZES, ANIMATION } from '../../theme/designSystem';
import { useAppTheme } from '../../store/themeStore';

export default function AnimatedGlassCard({ 
  children, 
  style, 
  intensity = 50, 
  delay = 0,
  glow = false,
  variant = 'default',
}) {
  const isWeb = Platform.OS === 'web';
  const { isDark, colors } = useAppTheme();
  
  const getGlowShadow = () => {
    if (!isDark) {
      return {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 24,
        elevation: 6,
      };
    }
    if (!glow) return SHADOWS.soft;
    if (glow === 'gold' || variant === 'gold') return SHADOWS.glowGold;
    if (glow === 'rose') return SHADOWS.glowRose;
    return SHADOWS.glowPrimary;
  };

  const getVariantStyle = () => {
    switch (variant) {
      case 'gold':
        return {
          borderColor: colors.goldBorder,
          backgroundColor: colors.glassGold,
        };
      case 'royal':
        return {
          borderColor: isDark ? 'rgba(212, 175, 55, 0.22)' : 'rgba(184, 146, 40, 0.28)',
          backgroundColor: isDark ? 'rgba(20, 18, 22, 0.85)' : 'rgba(255, 255, 255, 0.92)',
        };
      default:
        return {
          borderColor: colors.glassBorder,
          backgroundColor: isDark ? colors.glass : 'rgba(255, 255, 255, 0.9)',
        };
    }
  };
  
  const variantStyle = getVariantStyle();

  const cardContent = isWeb ? (
    <View style={[styles.container, styles.webGlass, variantStyle, getGlowShadow(), style]}>
      {children}
    </View>
  ) : (
    <BlurView
      intensity={intensity}
      tint={isDark ? 'dark' : 'light'}
      style={[styles.container, variantStyle, getGlowShadow(), style]}
    >
      {children}
    </BlurView>
  );

  return (
    <MotiView
      from={{ opacity: 0, translateY: 20, scale: 0.985 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      transition={{ ...ANIMATION.spring.royal, delay }}
      style={{ width: '100%' }}
    >
      {cardContent}
    </MotiView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: SIZES.radiusLarge,
    padding: 24,
    overflow: 'hidden',
    borderWidth: 1,
  },
  webGlass: {
    backdropFilter: 'blur(24px)',
  },
});
