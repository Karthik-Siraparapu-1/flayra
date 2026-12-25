import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../config/api';
import { useAppTheme } from '../../store/themeStore';
import { getSafePhotoUri } from '../../config/profileOptions';
import { COLORS } from '../../theme/designSystem';

const webClass = (cls) => (Platform.OS === 'web' ? { className: cls } : {});

const TYPE_LABELS = {
  wall_mention: 'mentioned you on Echo Wall',
  wall_comment_mention: 'mentioned you in an Echo Wall reply',
  post_mention: 'mentioned you in a Vibe',
  message_mention: 'mentioned you in Whispers',
  follow: 'started following you',
};

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'wall', label: 'Echo Wall' },
  { id: 'post', label: 'Vibes' },
  { id: 'message', label: 'Whispers' },
  { id: 'follow', label: 'Follows' },
];

const timeAgo = (dateStr) => {
  if (!dateStr) return 'now';
  const diff = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
};

export default function NotificationsModal({ visible, onClose, onUnreadChange }) {
  const { colors, isDark } = useAppTheme();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 860;

  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/notifications');
      const list = Array.isArray(res.data?.notifications) ? res.data.notifications : [];
      setItems(list);
      if (onUnreadChange) onUnreadChange(res.data?.unreadCount || 0);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [onUnreadChange]);

  useEffect(() => {
    if (visible) load();
  }, [visible, load]);

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      if (onUnreadChange) onUnreadChange(0);
    } catch {
      // Ignore
    }
  };

  const handleDismiss = async (id) => {
    setItems((prev) => prev.filter((n) => n._id !== id));
    try {
      await api.delete(`/notifications/${id}`);
    } catch {
      // Ignore
    }
  };

  const filtered = items.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'wall') return n.type?.startsWith('wall');
    if (filter === 'post') return n.type === 'post_mention';
    if (filter === 'message') return n.type === 'message_mention';
    if (filter === 'follow') return n.type === 'follow';
    return true;
  });

  const goldText = isDark ? COLORS.goldLight : '#7A5C12';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, isDesktop && styles.desktopBackdrop]}>
        {isDesktop && (
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        )}
        <View
          {...webClass('flayra-fade-in')}
          style={[
            isDesktop ? styles.drawerPanel : styles.card,
            {
              backgroundColor: isDark ? '#121116' : '#FFFFFF',
              borderColor: colors.goldBorder,
            },
          ]}
        >
          <View style={[styles.header, { borderBottomColor: colors.glassBorder }]}>
            <View>
              <Text style={[styles.eyebrow, { color: goldText }]}>MENTIONS & ALERTS</Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Notifications</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {items.some((i) => !i.isRead) && (
                <TouchableOpacity onPress={handleMarkAllRead}>
                  <Text style={{ color: goldText, fontSize: 12, fontWeight: '800' }}>Mark read</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
                <Icon name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterStrip}
            contentContainerStyle={{ paddingHorizontal: 14, gap: 8, alignItems: 'center' }}
          >
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => setFilter(f.id)}
                  {...webClass('flayra-btn-hover')}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active
                        ? COLORS.gold
                        : isDark
                          ? 'rgba(255,255,255,0.06)'
                          : '#F5F2E8',
                      borderColor: active ? COLORS.gold : colors.glassBorder,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? '#09090B' : colors.textSecondary,
                      fontSize: 12,
                      fontWeight: '800',
                    }}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {loading ? (
            <ActivityIndicator color={COLORS.gold} size="large" style={{ marginVertical: 44 }} />
          ) : filtered.length === 0 ? (
            <View style={styles.empty}>
              <View style={[styles.emptyIcon, { borderColor: colors.goldBorder }]}>
                <Icon name="notifications-off-outline" size={30} color={goldText} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>All caught up</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 4, lineHeight: 19 }}>
                When someone @mentions you on Echo Wall, Vibes, or Whispers, you&apos;ll see it here.
              </Text>
            </View>
          ) : (
            <ScrollView style={{ flex: 1, maxHeight: isDesktop ? undefined : 420 }} showsVerticalScrollIndicator={false}>
              {filtered.map((n) => {
                const pic = n.isAnonymous ? null : getSafePhotoUri([n.senderPhoto]);
                return (
                  <View
                    key={n._id}
                    {...webClass('flayra-nav-item')}
                    style={[
                      styles.row,
                      {
                        borderBottomColor: colors.glassBorder,
                        backgroundColor: !n.isRead
                          ? isDark
                            ? 'rgba(212,175,55,0.09)'
                            : '#FDF8E7'
                          : 'transparent',
                      },
                    ]}
                  >
                    {pic ? (
                      <Image source={{ uri: pic }} style={styles.avatar} />
                    ) : (
                      <View
                        style={[
                          styles.avatar,
                          {
                            backgroundColor: n.isAnonymous ? '#27272A' : COLORS.gold,
                            alignItems: 'center',
                            justifyContent: 'center',
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: n.isAnonymous ? COLORS.goldLight : '#09090B',
                            fontWeight: '900',
                            fontSize: 15,
                          }}
                        >
                          {n.isAnonymous ? '?' : (n.senderName?.charAt(0) || 'S').toUpperCase()}
                        </Text>
                      </View>
                    )}
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={{ color: colors.textPrimary, fontSize: 13, lineHeight: 18 }}>
                        <Text style={{ fontWeight: '800' }}>{n.senderName}</Text>{' '}
                        <Text style={{ color: colors.textSecondary }}>
                          {TYPE_LABELS[n.type] || 'mentioned you'}
                        </Text>
                      </Text>
                      {n.preview ? (
                        <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }} numberOfLines={2}>
                          &ldquo;{n.preview}&rdquo;
                        </Text>
                      ) : null}
                      <Text style={{ color: goldText, fontSize: 10, fontWeight: '700', marginTop: 4 }}>
                        {timeAgo(n.createdAt)}
                        {n.isAnonymous
                          ? ' • Anonymous'
                          : n.senderHandle
                            ? ` • ✦ ${String(n.senderHandle).replace(/^@+/, '').replace(/@+/g, '.')}`
                            : ''}
                      </Text>
                    </View>
                    {!n.isRead && <View style={styles.unreadDot} />}
                    <TouchableOpacity onPress={() => handleDismiss(n._id)} style={{ padding: 6 }}>
                      <Icon name="trash-outline" size={16} color={colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  desktopBackdrop: {
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    padding: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  drawerPanel: {
    position: 'fixed',
    top: 0,
    bottom: 0,
    left: 74,
    width: 390,
    maxWidth: '88vw',
    borderRightWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 12, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 32,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.6 },
  title: { fontSize: 22, fontWeight: '900' },
  filterStrip: { maxHeight: 52, flexGrow: 0, paddingVertical: 10 },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  empty: { padding: 36, alignItems: 'center' },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', marginTop: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.gold,
    marginTop: 8,
    marginRight: 4,
  },
  avatar: { width: 38, height: 38, borderRadius: 19 },
});
