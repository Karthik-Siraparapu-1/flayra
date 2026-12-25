import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../../store/themeStore';

const OPTIONS = [
  { id: 'dark', label: 'Dark', icon: 'moon-outline' },
  { id: 'system', label: 'System', icon: 'laptop-outline' },
  { id: 'light', label: 'Light', icon: 'sunny-outline' },
];

export default function ThemeToggle({ compact = false, style }) {
  const { mode, setMode, isDark, colors } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(17,17,21,0.14)',
        },
        style,
      ]}
    >
      {OPTIONS.map((opt) => {
        const active = mode === opt.id;
        return (
          <TouchableOpacity
            key={opt.id}
            activeOpacity={0.8}
            onPress={() => setMode(opt.id)}
            style={[
              styles.option,
              compact && styles.optionCompact,
              active && {
                backgroundColor: colors.gold,
              },
            ]}
          >
            <Icon
              name={opt.icon}
              size={compact ? 14 : 15}
              color={active ? '#FFFFFF' : colors.textSecondary}
            />
            {!compact && (
              <Text
                style={[
                  styles.label,
                  { color: active ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {opt.label}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    padding: 3,
    gap: 2,
    alignSelf: 'center',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  optionCompact: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});
