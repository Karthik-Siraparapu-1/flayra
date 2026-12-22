import React from 'react';
import { StyleSheet, Platform, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { MotiView } from 'moti';
import { COLORS, SHADOWS, SIZES, ANIMATION } from '../../theme/designSystem';

export default function AnimatedGlassCard({ 
  children, 
  style, 
  intensity = 50, 
  tint = 'dark',
  delay = 0,
  glow = false,
  variant = 'default', // 'royal', 'gold', 'default'
}) {
  const isWeb = Platform.OS === 'web';
  
  const getGlowShadow = () => {
    if (!glow) return SHADOWS.soft;
    if (glow === 'gold' || variant === 'gold') return SHADOWS.glowGold;
    if (glow === 'rose') return SHADOWS.glowRose;
    return SHADOWS.glowPrimary;
  };

  const getVariantStyle = () => {
    switch (variant) {
      case 'gold':
        return {
          borderColor: COLORS.goldBorder,
          backgroundColor: COLORS.glassGold,
        };
      case 'royal':
        return {
          borderColor: 'rgba(212, 175, 55, 0.22)',
          backgroundColor: 'rgba(20, 16, 26, 0.65)',
        };
      default:
        return {
          borderColor: COLORS.glassBorder,
          backgroundColor: COLORS.glass,
        };
    }
  };
  
  const variantStyle = getVariantStyle();

  const cardContent = isWeb ? (
    <View style={[styles.container, styles.webGlass, variantStyle, style]}>
      {children}
    </View>
  ) : (
    <BlurView intensity={intensity} tint={tint} style={[styles.container, variantStyle, style]}>
      {children}
    </BlurView>
  );

  return (
    <MotiView
      from={{ opacity: 0, translateY: 24, scale: 0.98 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      transition={{ ...ANIMATION.spring.royal, delay }}
      style={getGlowShadow()}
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
    borderColor: COLORS.glassBorder,
    backgroundColor: COLORS.glass,
  },
  webGlass: {
    backgroundColor: COLORS.glassDark,
    backdropFilter: 'blur(24px)',
  },
});
