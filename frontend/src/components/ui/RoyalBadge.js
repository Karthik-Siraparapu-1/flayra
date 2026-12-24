import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme/designSystem';
import { useAppTheme } from '../../store/themeStore';

export default function RoyalBadge({
  title,
  icon = 'shield-checkmark',
  variant = 'gold', // 'gold', 'crown', 'rose', 'obsidian', 'emerald'
  size = 'medium',   // 'small', 'medium', 'large'
  style,
  textStyle,
}) {
  const { isDark } = useAppTheme();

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
        return isDark
          ? {
              gradient: ['rgba(212, 175, 55, 0.24)', 'rgba(212, 175, 55, 0.10)'],
              textColor: '#F5E298',
              iconColor: '#D4AF37',
              borderColor: 'rgba(212, 175, 55, 0.38)',
              shadow: {},
            }
          : {
              gradient: ['rgba(184, 146, 40, 0.18)', 'rgba(184, 146, 40, 0.10)'],
              textColor: '#5E4609',
              iconColor: '#7A5C12',
              borderColor: 'rgba(150, 120, 30, 0.45)',
              shadow: {},
            };
      case 'rose':
        return isDark
          ? {
              gradient: ['rgba(255, 42, 94, 0.25)', 'rgba(255, 42, 94, 0.10)'],
              textColor: '#FFA0B4',
              iconColor: COLORS.rose,
              borderColor: COLORS.roseBorder,
              shadow: {},
            }
          : {
              gradient: ['rgba(225, 29, 72, 0.14)', 'rgba(225, 29, 72, 0.08)'],
              textColor: '#9F1239',
              iconColor: '#BE123C',
              borderColor: 'rgba(190, 18, 60, 0.32)',
              shadow: {},
            };
      case 'emerald':
        return isDark
          ? {
              gradient: ['rgba(16, 185, 129, 0.25)', 'rgba(16, 185, 129, 0.10)'],
              textColor: '#A7F3D0',
              iconColor: COLORS.accentEmerald,
              borderColor: 'rgba(16, 185, 129, 0.3)',
              shadow: {},
            }
          : {
              gradient: ['rgba(16, 185, 129, 0.14)', 'rgba(16, 185, 129, 0.08)'],
              textColor: '#065F46',
              iconColor: '#047857',
              borderColor: 'rgba(4, 120, 87, 0.3)',
              shadow: {},
            };
      case 'obsidian':
      default:
        return isDark
          ? {
              gradient: ['rgba(255, 255, 255, 0.10)', 'rgba(255, 255, 255, 0.04)'],
              textColor: COLORS.textSecondary,
              iconColor: COLORS.textSecondary,
              borderColor: COLORS.glassBorder,
              shadow: {},
            }
          : {
              gradient: ['rgba(17, 17, 21, 0.08)', 'rgba(17, 17, 21, 0.04)'],
              textColor: '#18181B',
              iconColor: '#3F3F46',
              borderColor: 'rgba(17, 17, 21, 0.16)',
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
