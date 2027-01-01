import React, { useEffect, useState, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../../store/themeStore';
import {
  PERMISSION_ITEMS,
  getAllPermissionStatuses,
  requestSinglePermission,
  openSystemSettings,
} from '../../services/PermissionService';
import SoundService from '../../services/SoundService';

const STATUS_META = {
  granted: { label: 'Allowed', color: '#10B981', bgDark: 'rgba(16,185,129,0.18)', bgLight: 'rgba(16,185,129,0.12)' },
  blocked: { label: 'Settings', color: '#F43F5E', bgDark: 'rgba(244,63,94,0.18)', bgLight: 'rgba(244,63,94,0.11)' },
  denied: { label: 'Allow', color: '#F59E0B', bgDark: 'rgba(245,158,11,0.18)', bgLight: 'rgba(245,158,11,0.12)' },
  undetermined: { label: 'Allow', color: '#8B5CF6', bgDark: 'rgba(139,92,246,0.2)', bgLight: 'rgba(139,92,246,0.11)' },
  unavailable: { label: 'N/A', color: '#64748B', bgDark: 'rgba(100,116,139,0.2)', bgLight: 'rgba(100,116,139,0.12)' },
  reduced_motion: { label: 'Reduced', color: '#A855F7', bgDark: 'rgba(168,85,247,0.2)', bgLight: 'rgba(168,85,247,0.12)' },
  standard: { label: 'Synced', color: '#10B981', bgDark: 'rgba(16,185,129,0.16)', bgLight: 'rgba(16,185,129,0.1)' },
};

export default function PermissionsModal({ visible, onClose, onStatusesUpdated }) {
  const { colors, isDark } = useAppTheme();
  const [statuses, setStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [busyAll, setBusyAll] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const map = await getAllPermissionStatuses();
    setStatuses(map);
    if (onStatusesUpdated) onStatusesUpdated(map);
    setLoading(false);
  }, [onStatusesUpdated]);

  useEffect(() => {
    if (visible) refresh();
  }, [visible, refresh]);

  const handleTapPermission = async (item) => {
    SoundService.playTap();
    const current = statuses[item.id];
    if (current === 'granted' || current === 'unavailable') return;
    if (current === 'blocked' && Platform.OS !== 'web') {
      await openSystemSettings();
      return;
    }
    setBusyId(item.id);
    const next = await requestSinglePermission(item.id);
    setStatuses((prev) => {
      const updated = { ...prev, [item.id]: next };
      if (onStatusesUpdated) onStatusesUpdated(updated);
      return updated;
    });
    setBusyId(null);
  };

  const handleAllowRecommended = async () => {
    SoundService.playTap();
    setBusyAll(true);
    const targets = ['notifications', 'camera', 'microphone', 'photos', 'location'];
    const updated = { ...statuses };
    for (const id of targets) {
      if (updated[id] !== 'granted' && updated[id] !== 'unavailable' && updated[id] !== 'blocked') {
        updated[id] = await requestSinglePermission(id);
      }
    }
    setStatuses(updated);
    if (onStatusesUpdated) onStatusesUpdated(updated);
    setBusyAll(false);
  };

  const grantedCount = ['notifications', 'camera', 'microphone', 'photos', 'location'].filter(
    (k) => statuses[k] === 'granted'
  ).length;

  const surfaceBg = isDark ? '#14111F' : '#FFFFFF';
  const rowBg = isDark ? 'rgba(255,255,255,0.04)' : '#F7F5FC';
  const borderCol = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(139,92,246,0.16)';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        <MotiView
          from={{ opacity: 0, scale: 0.95, translateY: 16 }}
          animate={{ opacity: 1, scale: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 220 }}
          style={[styles.sheet, { backgroundColor: surfaceBg, borderColor: borderCol }]}
        >
          {/* Header */}
          <View style={styles.header}>
            <LinearGradient colors={['#8B5CF6', '#F43F5E']} style={styles.shieldIcon}>
              <Icon name="shield-checkmark" size={22} color="#FFFFFF" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Privacy & Permissions
              </Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                {grantedCount}/5 active • Revocable anytime • Zero spying
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              accessibilityLabel="Close permissions"
              style={[styles.closeBtn, { backgroundColor: rowBg, borderColor: borderCol }]}
            >
              <Icon name="close" size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Security assurance strip */}
          <View
            style={[
              styles.securityBanner,
              {
                backgroundColor: isDark ? 'rgba(16,185,129,0.10)' : 'rgba(16,185,129,0.08)',
                borderColor: isDark ? 'rgba(16,185,129,0.32)' : 'rgba(5,150,105,0.28)',
              },
            ]}
          >
            <Icon name="lock-closed" size={14} color={isDark ? '#6EE7B7' : '#047857'} />
            <Text style={[styles.securityText, { color: isDark ? '#A7F3D0' : '#065F46' }]}>
              Every permission stays strictly on-device until you tap share, record, or locate.
            </Text>
          </View>

          {/* Permission rows */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {loading ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator color="#8B5CF6" />
              </View>
            ) : (
              PERMISSION_ITEMS.map((item) => {
                const st = statuses[item.id] || 'undetermined';
                const meta = STATUS_META[st] || STATUS_META.undetermined;
                const isBusy = busyId === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.82}
                    onPress={() => handleTapPermission(item)}
                    disabled={isBusy || busyAll}
                    style={[styles.rowCard, { backgroundColor: rowBg, borderColor: borderCol }]}
                  >
                    <View style={[styles.rowIconBox, { backgroundColor: `${item.accent}20` }]}>
                      <Icon name={item.icon} size={20} color={item.accent} />
                    </View>
                    <View style={styles.rowTextWrap}>
                      <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                      <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>{item.desc}</Text>
                      <Text style={[styles.rowSec, { color: colors.textMuted }]}>{item.security}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor: isDark ? meta.bgDark : meta.bgLight,
                          borderColor: `${meta.color}55`,
                        },
                      ]}
                    >
                      {isBusy ? (
                        <ActivityIndicator size="small" color={meta.color} />
                      ) : (
                        <Text style={[styles.statusPillText, { color: isDark ? meta.color : meta.color }]}>
                          {meta.label}
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          {/* Actions */}
          <View style={styles.footer}>
            {grantedCount < 5 && (
              <TouchableOpacity
                onPress={handleAllowRecommended}
                disabled={busyAll}
                activeOpacity={0.88}
                style={styles.allowAllWrap}
              >
                <LinearGradient
                  colors={['#8B5CF6', '#EC4899', '#F43F5E']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.allowAllGrad}
                >
                  {busyAll ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Icon name="checkmark-done-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.allowAllText}>Enable All Recommended</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={onClose}
              style={[styles.doneBtn, { borderColor: borderCol, backgroundColor: rowBg }]}
            >
              <Text style={[styles.doneText, { color: colors.textPrimary }]}>Done</Text>
            </TouchableOpacity>
          </View>
        </MotiView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 4, 12, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  sheet: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '86%',
    borderRadius: 26,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  shieldIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 19,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  securityText: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 16,
  },
  list: {
    gap: 10,
    paddingBottom: 6,
  },
  loadingWrap: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  rowIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextWrap: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  rowDesc: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  rowSec: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 1,
  },
  statusPill: {
    minWidth: 68,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  footer: {
    gap: 8,
  },
  allowAllWrap: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  allowAllGrad: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  allowAllText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  doneBtn: {
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
