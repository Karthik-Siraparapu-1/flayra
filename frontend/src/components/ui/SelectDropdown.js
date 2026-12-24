import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
  StyleSheet,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../../store/themeStore';

export default function SelectDropdown({
  label,
  icon,
  placeholder = 'Select an option',
  options = [],
  value,
  onSelect,
  multiple = false,
  searchable = true,
  allowCustom = false,
  maxSelect = 8,
}) {
  const { colors, isDark } = useAppTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selectedArray = useMemo(() => {
    if (multiple) return Array.isArray(value) ? value : [];
    return value ? [value] : [];
  }, [value, multiple]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  const showCustomAdd =
    allowCustom &&
    query.trim().length > 1 &&
    !options.some((o) => o.toLowerCase() === query.trim().toLowerCase());

  const handleChoose = (item) => {
    if (multiple) {
      const exists = selectedArray.includes(item);
      if (exists) {
        onSelect(selectedArray.filter((v) => v !== item));
      } else if (selectedArray.length < maxSelect) {
        onSelect([...selectedArray, item]);
      }
    } else {
      onSelect(item);
      setOpen(false);
      setQuery('');
    }
  };

  const displayText = multiple
    ? selectedArray.length > 0
      ? selectedArray.join(', ')
      : placeholder
    : value || placeholder;

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      )}

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setOpen(true)}
        style={[
          styles.trigger,
          {
            borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(17,17,21,0.14)',
            backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.9)',
          },
        ]}
      >
        {icon && (
          <Icon name={icon} size={18} color={colors.gold} style={styles.icon} />
        )}
        <Text
          numberOfLines={1}
          style={[
            styles.valueText,
            {
              color: selectedArray.length > 0 ? colors.textPrimary : (isDark ? '#6B7280' : '#9CA3AF'),
            },
          ]}
        >
          {displayText}
        </Text>
        <Icon name="chevron-down" size={18} color={colors.textMuted} />
      </TouchableOpacity>

      {multiple && selectedArray.length > 0 && (
        <View style={styles.chipRow}>
          {selectedArray.map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => handleChoose(item)}
              style={[
                styles.chip,
                {
                  backgroundColor: isDark ? 'rgba(212,175,55,0.14)' : 'rgba(184,146,40,0.14)',
                  borderColor: colors.goldBorder,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: colors.goldLight }]}>{item}</Text>
              <Icon name="close" size={12} color={colors.goldLight} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setOpen(false)}
          style={styles.backdrop}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.goldBorder,
              },
            ]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                {label || 'Select'}
                {multiple ? ` (${selectedArray.length}/${maxSelect})` : ''}
              </Text>
              <TouchableOpacity onPress={() => setOpen(false)} style={styles.closeBtn}>
                <Icon name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {searchable && (
              <View
                style={[
                  styles.searchBox,
                  {
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F4F6',
                    borderColor: colors.glassBorder,
                  },
                ]}
              >
                <Icon name="search-outline" size={16} color={colors.textMuted} style={{ marginRight: 8 }} />
                <TextInput
                  placeholder={allowCustom ? 'Search or type custom...' : 'Search...'}
                  placeholderTextColor={colors.textMuted}
                  value={query}
                  onChangeText={setQuery}
                  style={[styles.searchInput, { color: colors.textPrimary }]}
                />
              </View>
            )}

            {showCustomAdd && (
              <TouchableOpacity
                onPress={() => {
                  handleChoose(query.trim());
                  setQuery('');
                }}
                style={[styles.optionRow, { borderBottomColor: colors.glassBorder }]}
              >
                <Icon name="add-circle-outline" size={18} color={colors.gold} style={{ marginRight: 10 }} />
                <Text style={[styles.optionText, { color: colors.goldLight }]}>
                  Add &ldquo;{query.trim()}&rdquo;
                </Text>
              </TouchableOpacity>
            )}

            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => item}
              style={{ maxHeight: 320 }}
              renderItem={({ item }) => {
                const isSelected = selectedArray.includes(item);
                return (
                  <TouchableOpacity
                    onPress={() => handleChoose(item)}
                    style={[
                      styles.optionRow,
                      { borderBottomColor: colors.glassBorder },
                      isSelected && {
                        backgroundColor: isDark ? 'rgba(212,175,55,0.12)' : 'rgba(184,146,40,0.12)',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        { color: isSelected ? colors.goldLight : colors.textPrimary },
                      ]}
                    >
                      {item}
                    </Text>
                    {isSelected && <Icon name="checkmark-circle" size={18} color={colors.gold} />}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>No matches found</Text>
              }
            />

            {multiple && (
              <TouchableOpacity
                onPress={() => {
                  setOpen(false);
                  setQuery('');
                }}
                style={[styles.doneBtn, { backgroundColor: colors.gold }]}
              >
                <Text style={styles.doneBtnText}>Done</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16, width: '100%' },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 8,
    paddingLeft: 2,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1,
  },
  icon: { marginRight: 10 },
  valueText: { flex: 1, fontSize: 15, fontWeight: '500' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    overflow: 'hidden',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 18, fontWeight: '800' },
  closeBtn: { padding: 4 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    ...Platform.select({
      web: { outlineStyle: 'none', outlineWidth: 0 },
    }),
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionText: { fontSize: 15, fontWeight: '600', flex: 1 },
  emptyText: { textAlign: 'center', paddingVertical: 24, fontSize: 14 },
  doneBtn: {
    marginTop: 14,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  doneBtnText: { color: '#09090B', fontWeight: '800', fontSize: 14, letterSpacing: 0.5 },
});
