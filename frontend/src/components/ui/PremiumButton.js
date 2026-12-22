import React, { useMemo } from 'react';
import { StyleSheet, Pressable, Text, View } from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS, ANIMATION } from '../../theme/designSystem';

export default function PremiumButton({
  title,
  onPress,
  variant = 'primary', // 'gold', 'royal', 'primary', 'secondary', 'ghost'
  style,
  icon,
  textStyle,
}) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (onPress) onPress();
  };

  const buttonConfig = useMemo(() => {
    switch (variant) {
      case 'gold':
        return {
          gradient: [COLORS.goldLight, COLORS.gold, COLORS.goldDark],
          shadow: SHADOWS.glowGold,
          textColor: '#070709',
          borderColor: 'rgba(255, 255, 255, 0.4)',
          isGradient: true,
        };
      case 'rose':
        return {
          gradient: ['#FF2A5E', '#FF5E8A', '#E0407B'],
          shadow: SHADOWS.glowRose,
          textColor: COLORS.white,
          borderColor: 'rgba(255, 255, 255, 0.3)',
          isGradient: true,
        };
      case 'royal':
        return {
          gradient: [COLORS.primaryLight, COLORS.primary, COLORS.primaryDark],
          shadow: SHADOWS.glowRose,
          textColor: COLORS.white,
          borderColor: COLORS.goldBorder,
          isGradient: true,
        };
      case 'primary':
        return {
          gradient: [COLORS.primary, COLORS.primaryDark],
          shadow: SHADOWS.glowPrimary,
          textColor: COLORS.white,
          borderColor: 'rgba(255, 255, 255, 0.2)',
          isGradient: true,
        };
      case 'secondary':
        return {
          backgroundColor: COLORS.surfaceElevated,
          shadow: SHADOWS.soft,
          textColor: COLORS.textPrimary,
          borderColor: COLORS.glassBorder,
          isGradient: false,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          shadow: {},
          textColor: COLORS.goldLight,
          borderColor: COLORS.goldBorder,
          isGradient: false,
        };
      default:
        return {
          gradient: [COLORS.goldLight, COLORS.gold],
          shadow: SHADOWS.glowGold,
          textColor: '#070709',
          borderColor: 'rgba(255, 255, 255, 0.4)',
          isGradient: true,
        };
    }
  }, [variant]);

  return (
    <MotiView
      from={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={ANIMATION.spring.royal}
      style={[styles.container, buttonConfig.shadow, style]}
    >
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.pressable,
          { borderColor: buttonConfig.borderColor },
          !buttonConfig.isGradient && { backgroundColor: buttonConfig.backgroundColor },
          pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] },
        ]}
      >
        {buttonConfig.isGradient && (
          <LinearGradient
            colors={buttonConfig.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFillObject}
          />
        )}
        <View style={styles.innerContent}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={[TYPOGRAPHY.label, { color: buttonConfig.textColor, letterSpacing: 1.5, fontWeight: '800' }, textStyle]}>
            {title}
          </Text>
        </View>
      </Pressable>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  pressable: {
    width: '100%',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: SIZES.radiusMax,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  innerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: 8,
  },
});
