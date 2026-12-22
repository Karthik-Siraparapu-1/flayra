import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme/designSystem';

export default function RoyalBadge({
  title,
  icon = 'shield-checkmark',
  variant = 'gold', // 'gold', 'crown', 'rose', 'obsidian', 'emerald'
  size = 'medium',   // 'small', 'medium', 'large'
  style,
  textStyle,
}) {
  const getBadgeConfig = () => {
    switch (variant) {
      case 'crown':
        return {
          gradient: [COLORS.goldLight, COLORS.gold, COLORS.goldDark],
          textColor: '#070709',
          iconColor: '#070709',
          borderColor: 'rgba(255, 255, 255, 0.45)',
          shadow: SHADOWS.glowGold,
        };
      case 'gold':
        return {
          gradient: ['rgba(212, 175, 55, 0.25)', 'rgba(212, 175, 55, 0.08)'],
          textColor: COLORS.textGold,
          iconColor: COLORS.gold,
          borderColor: COLORS.goldBorder,
          shadow: {},
        };
      case 'rose':
        return {
          gradient: ['rgba(255, 42, 94, 0.25)', 'rgba(255, 42, 94, 0.08)'],
          textColor: '#FFA0B4',
          iconColor: COLORS.rose,
          borderColor: COLORS.roseBorder,
          shadow: {},
        };
      case 'emerald':
        return {
          gradient: ['rgba(16, 185, 129, 0.25)', 'rgba(16, 185, 129, 0.08)'],
          textColor: '#A7F3D0',
          iconColor: COLORS.accentEmerald,
          borderColor: 'rgba(16, 185, 129, 0.3)',
          shadow: {},
        };
      case 'obsidian':
      default:
        return {
          gradient: ['rgba(255, 255, 255, 0.08)', 'rgba(255, 255, 255, 0.02)'],
          textColor: COLORS.textSecondary,
          iconColor: COLORS.textSecondary,
          borderColor: COLORS.glassBorder,
          shadow: {},
        };
    }
  };

  const config = getBadgeConfig();
  const isSmall = size === 'small';
  const isLarge = size === 'large';

  const iconSize = isSmall ? 12 : isLarge ? 18 : 14;
  const paddingV = isSmall ? 4 : isLarge ? 8 : 6;
  const paddingH = isSmall ? 8 : isLarge ? 16 : 12;

  return (
    <View style={[styles.container, config.shadow, { paddingVertical: paddingV, paddingHorizontal: paddingH }, style]}>
      <LinearGradient
        colors={config.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFillObject, { borderRadius: SIZES.radiusMedium }]}
      />
      <View style={[StyleSheet.absoluteFillObject, styles.borderOverlay, { borderColor: config.borderColor }]} />
      {icon && (
        <Icon
          name={icon}
          size={iconSize}
          color={config.iconColor}
          style={styles.icon}
        />
      )}
      <Text style={[
        styles.text, 
        isSmall && styles.textSmall, 
        isLarge && styles.textLarge,
        { color: config.textColor },
        textStyle
      ]}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: SIZES.radiusMedium,
    overflow: 'hidden',
    alignSelf: 'flex-start',
    position: 'relative',
  },
  borderOverlay: {
    borderRadius: SIZES.radiusMedium,
    borderWidth: 1,
  },
  icon: {
    marginRight: 6,
  },
  text: {
    ...TYPOGRAPHY.label,
    fontSize: 12,
    letterSpacing: 1,
  },
  textSmall: {
    fontSize: 10,
    letterSpacing: 0.8,
  },
  textLarge: {
    fontSize: 14,
    letterSpacing: 1.5,
  },
});
