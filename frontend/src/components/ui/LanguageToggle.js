import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useT } from '../../store/i18nStore';
import { useAppTheme } from '../../store/themeStore';

export default function LanguageToggle({ compact = false, style }) {
  const { lang, setLang, languages } = useT();
  const { isDark, colors } = useAppTheme();

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.9)',
          borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(109,40,217,0.16)',
        },
        style,
      ]}
    >
      {languages.map((item) => {
        const active = lang === item.code;
        return (
          <Pressable
            key={item.code}
            onPress={() => setLang(item.code)}
            accessibilityLabel={`Switch language to ${item.native}`}
            style={({ hovered }) => [
              styles.pill,
              compact && styles.pillCompact,
              active && { backgroundColor: '#8B5CF6' },
              !active && hovered && {
                backgroundColor: isDark ? 'rgba(139,92,246,0.18)' : 'rgba(109,40,217,0.10)',
              },
              Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 150ms ease' },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: active ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              {compact ? item.label : item.native}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    padding: 3,
    gap: 2,
    alignSelf: 'center',
  },
  pill: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  pillCompact: {
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
  },
});
