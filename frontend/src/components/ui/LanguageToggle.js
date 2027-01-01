import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useT } from '../../store/i18nStore';
import { useAppTheme } from '../../store/themeStore';

export default function LanguageToggle({ style }) {
  const { lang, setLang, languages } = useT();
  const { isDark, colors } = useAppTheme();
  const [open, setOpen] = useState(false);

  const current = languages.find((l) => l.code === lang) || languages[0];
  const cardBg = isDark ? 'rgba(20, 15, 34, 0.96)' : '#FFFFFF';
  const border = isDark ? 'rgba(139, 92, 246, 0.28)' : 'rgba(109, 40, 217, 0.18)';

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityLabel="Select language"
        style={({ hovered }) => [
          styles.trigger,
          {
            backgroundColor: hovered
              ? isDark ? 'rgba(139, 92, 246, 0.18)' : 'rgba(109, 40, 217, 0.08)'
              : isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.92)',
            borderColor: border,
          },
          Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 160ms ease' },
          style,
        ]}
      >
        <Icon name="globe-outline" size={14} color={isDark ? '#C4B5FD' : '#6D28D9'} />
        <Text style={[styles.triggerText, { color: colors.textSecondary }]}>
          {current.native}
        </Text>
        <Icon name="chevron-down" size={13} color={colors.textMuted} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setOpen(false)}
        >
          <Pressable
            onPress={(e) => e?.stopPropagation?.()}
            style={[styles.sheet, { backgroundColor: cardBg, borderColor: border }]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                Choose Language
              </Text>
              <Pressable onPress={() => setOpen(false)} style={{ padding: 4 }}>
                <Icon name="close" size={20} color={colors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator={false}>
              {languages.map((item) => {
                const active = item.code === lang;
                return (
                  <Pressable
                    key={item.code}
                    onPress={() => {
                      setLang(item.code);
                      setOpen(false);
                    }}
                    style={({ hovered }) => [
                      styles.option,
                      active && {
                        backgroundColor: isDark
                          ? 'rgba(139, 92, 246, 0.22)'
                          : 'rgba(109, 40, 217, 0.10)',
                      },
                      !active && hovered && {
                        backgroundColor: isDark
                          ? 'rgba(255, 255, 255, 0.05)'
                          : 'rgba(109, 40, 217, 0.05)',
                      },
                      Platform.OS === 'web' && { cursor: 'pointer' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: active ? (isDark ? '#DDD6FE' : '#5B21B6') : colors.textPrimary,
                          fontWeight: active ? '800' : '600',
                        },
                      ]}
                    >
                      {item.native}
                    </Text>
                    {active && (
                      <Icon name="checkmark-circle" size={18} color="#8B5CF6" />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'center',
  },
  triggerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 5, 14, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '900',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 2,
  },
  optionText: {
    fontSize: 14,
  },
});
