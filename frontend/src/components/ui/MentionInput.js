import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import api from '../../config/api';
import { useAppTheme } from '../../store/themeStore';
import { getSafePhotoUri } from '../../config/profileOptions';
import { COLORS } from '../../theme/designSystem';

/**
 * Reusable TextInput with live @mention autocomplete dropdown.
 * Shows real matching student profiles when typing `@username`.
 */
export default function MentionInput({
  value,
  onChangeText,
  style,
  containerStyle,
  dropdownPosition = 'below', // 'below' | 'above'
  ...inputProps
}) {
  const { colors, isDark } = useAppTheme();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeToken, setActiveToken] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const str = String(value || '');
    const match = str.match(/(?:^|\s)(@[a-zA-Z0-9._@]{1,24})$/);
    const token = match ? match[1] : null;
    setActiveToken(token);

    if (timerRef.current) clearTimeout(timerRef.current);

    if (!token) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const q = token.slice(1);
    setLoading(true);
    timerRef.current = setTimeout(async () => {
      try {
        const res = await api.get(`/user/search?q=${encodeURIComponent(q)}`);
        setSuggestions(Array.isArray(res.data) ? res.data.slice(0, 5) : []);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [value]);

  const handleSelect = (user) => {
    const handle = String(user.nickname || user.firstName || 'student').replace(/^@+/, '');
    const str = String(value || '');
    const updated = str.replace(/(^|\s)(@[a-zA-Z0-9._@]{1,24})$/, `$1@${handle} `);
    onChangeText(updated);
    setSuggestions([]);
    setActiveToken(null);
  };

  const goldText = isDark ? COLORS.goldLight : '#7A5C12';

  const dropdown = activeToken && (loading || suggestions.length > 0) ? (
    <View
      style={[
        styles.dropdown,
        dropdownPosition === 'above' ? styles.dropdownAbove : styles.dropdownBelow,
        {
          backgroundColor: isDark ? '#141418' : '#FFFFFF',
          borderColor: colors.goldBorder,
        },
      ]}
    >
      {loading && suggestions.length === 0 ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={COLORS.gold} />
          <Text style={{ color: colors.textMuted, fontSize: 12, marginLeft: 8 }}>
            Searching students...
          </Text>
        </View>
      ) : (
        suggestions.map((u, idx) => {
          const avatar = getSafePhotoUri(u.profilePhotos);
          return (
            <TouchableOpacity
              key={u._id}
              activeOpacity={0.75}
              onPress={() => handleSelect(u)}
              style={[
                styles.row,
                idx > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.glassBorder,
                },
              ]}
            >
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.avatarText}>
                    {(u.firstName?.charAt(0) || 'S').toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
                  {u.firstName} {u.lastName}
                </Text>
                <Text style={[styles.meta, { color: goldText }]} numberOfLines={1}>
                  @{u.nickname} • {u.university}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })
      )}
    </View>
  ) : null;

  return (
    <View style={[styles.wrap, containerStyle]}>
      {dropdownPosition === 'above' ? dropdown : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={style}
        {...inputProps}
      />
      {dropdownPosition === 'below' ? dropdown : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', zIndex: 40 },
  dropdown: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
    zIndex: 100,
  },
  dropdownBelow: { marginTop: 6 },
  dropdownAbove: { marginBottom: 6 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10 },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  avatarFallback: {
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#09090B', fontWeight: '900', fontSize: 13 },
  name: { fontSize: 13, fontWeight: '800' },
  meta: { fontSize: 11, fontWeight: '600', marginTop: 1 },
});
