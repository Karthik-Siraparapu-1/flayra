import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { getSafePhotoUri } from '../../config/profileOptions';
import { COLORS } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import PageTransition from '../../components/ui/PageTransition';

const TABS = [
  { id: 'campus', label: 'My Campus', icon: 'school-outline' },
  { id: 'class', label: 'My Class', icon: 'book-outline' },
  { id: 'gang', label: 'My Gang', icon: 'people-outline' },
  { id: 'directory', label: 'All Colleges', icon: 'grid-outline' },
];

export default function CampusCatalogScreen({ navigation }) {
  const { updateUser } = useAuthStore();
  const { colors, isDark } = useAppTheme();
  const goldText = isDark ? COLORS.goldLight : '#7A5C12';

  const [tab, setTab] = useState('campus');
  const [selectedCampus, setSelectedCampus] = useState('');
  const [catalog, setCatalog] = useState({
    profile: {},
    myCampus: [],
    myClass: [],
    myGang: [],
    campuses: [],
  });
  const [loading, setLoading] = useState(true);
  const [enrollmentId, setEnrollmentId] = useState('');
  const [gangName, setGangName] = useState('');
  const [saving, setSaving] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const loadCatalog = useCallback(async (campusFilter = '') => {
    try {
      setLoading(true);
      const url = campusFilter
        ? `/user/catalog?campus=${encodeURIComponent(campusFilter)}`
        : '/user/catalog';
      const res = await api.get(url);
      if (res.data) {
        setCatalog(res.data);
        setEnrollmentId(res.data.profile?.enrollmentId || '');
        setGangName(res.data.profile?.gangName || '');
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog(selectedCampus);
  }, [loadCatalog, selectedCampus]);

  const handleSaveDetails = async () => {
    setSaving(true);
    try {
      const res = await api.put('/user/update', {
        enrollmentId: enrollmentId.trim(),
        gangName: gangName.trim(),
      });
      if (res.data && updateUser) updateUser(res.data);
      setEditOpen(false);
      loadCatalog(selectedCampus);
      Alert.alert('Catalog Updated', 'Your enrollment ID and gang group are now saved!');
    } catch {
      Alert.alert('Error', 'Could not save details right now.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFollow = async (targetId) => {
    try {
      const res = await api.post(`/user/${targetId}/follow`);
      const patch = (list) =>
        list.map((u) =>
          u._id === targetId ? { ...u, isFollowing: res.data.isFollowing } : u
        );
      setCatalog((prev) => ({
        ...prev,
        myCampus: patch(prev.myCampus),
        myClass: patch(prev.myClass),
        myGang: patch(prev.myGang),
      }));
    } catch {
      // Ignore
    }
  };

  const renderPeople = (list, emptyMsg) => {
    if (!list.length) {
      return (
        <AnimatedGlassCard variant="royal" style={styles.emptyCard}>
          <Icon name="people-outline" size={38} color={COLORS.gold} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No students yet</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>{emptyMsg}</Text>
        </AnimatedGlassCard>
      );
    }

    return list.map((u) => {
      const avatar = getSafePhotoUri(u.profilePhotos);
      const handle = String(u.nickname || '').replace(/^@+/, '').replace(/@+/g, '.');
      return (
        <View
          key={u._id}
          style={[
            styles.personCard,
            {
              backgroundColor: isDark ? 'rgba(22,20,28,0.9)' : '#FFFFFF',
              borderColor: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(17,17,21,0.09)',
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
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.personName, { color: colors.textPrimary }]} numberOfLines={1}>
              {u.firstName} {u.lastName}
            </Text>
            <Text style={[styles.personMeta, { color: goldText }]} numberOfLines={1}>
              ✦ {handle}
              {u.branch ? ` • ${u.branch}` : ''}
              {u.className ? ` • ${u.className}` : ''}
            </Text>
            {u.gangName ? (
              <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 2 }}>
                Gang: {u.gangName}
              </Text>
            ) : null}
          </View>
          {u.isMe ? (
            <View style={styles.youBadge}>
              <Text style={{ color: goldText, fontSize: 10, fontWeight: '900' }}>YOU</Text>
            </View>
          ) : (
            <Pressable
              onPress={() => handleToggleFollow(u._id)}
              style={({ hovered }) => [
                styles.followBtn,
                {
                  backgroundColor: u.isFollowing
                    ? hovered
                      ? 'rgba(212,175,55,0.16)'
                      : 'transparent'
                    : COLORS.gold,
                  borderColor: COLORS.gold,
                },
              ]}
            >
              <Text
                style={{
                  color: u.isFollowing ? goldText : '#09090B',
                  fontSize: 12,
                  fontWeight: '800',
                }}
              >
                {u.isFollowing ? 'Following' : 'Follow'}
              </Text>
            </Pressable>
          )}
        </View>
      );
    });
  };

  return (
    <FluidBackground variant="royal">
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.innerWrap}>
          {/* Header */}
          <PageTransition distance={10} duration={200} style={styles.header}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ hovered }) => [
                styles.backBtn,
                {
                  backgroundColor: hovered
                    ? 'rgba(212,175,55,0.16)'
                    : isDark
                      ? 'rgba(255,255,255,0.08)'
                      : '#FFFFFF',
                  borderColor: hovered ? COLORS.gold : colors.glassBorder,
                },
              ]}
            >
              <Icon name="chevron-back" size={22} color={colors.textPrimary} />
            </Pressable>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.eyebrow, { color: goldText }]}>PERSONALIZED DIRECTORY</Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Campus Catalog</Text>
            </View>
            <Pressable
              onPress={() => setEditOpen((v) => !v)}
              style={({ hovered }) => [
                styles.editBtn,
                {
                  borderColor: colors.goldBorder,
                  backgroundColor: hovered ? 'rgba(212,175,55,0.22)' : 'rgba(212,175,55,0.12)',
                },
              ]}
            >
              <Icon name="id-card-outline" size={15} color={goldText} />
              <Text style={{ color: goldText, fontSize: 12, fontWeight: '800' }}>
                {catalog.profile?.enrollmentId ? 'Edit ID / Gang' : 'Add ID / Gang'}
              </Text>
            </Pressable>
          </PageTransition>

          {/* Optional Enrollment ID & Gang Setup Card */}
          {editOpen && (
            <AnimatedGlassCard variant="royal" style={styles.idCard}>
              <Text style={[styles.idTitle, { color: colors.textPrimary }]}>
                Personalize Your Catalog
              </Text>
              <Text style={[styles.idSub, { color: colors.textSecondary }]}>
                Optional: add your Enrollment / Student ID and Gang / Squad name to group with classmates automatically.
              </Text>
              <View style={styles.idInputsRow}>
                <TextInput
                  value={enrollmentId}
                  onChangeText={setEnrollmentId}
                  placeholder="Enrollment / ID (e.g. 22CS045)"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.idInput,
                    {
                      color: colors.textPrimary,
                      borderColor: colors.glassBorder,
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F8F5EC',
                    },
                  ]}
                />
                <TextInput
                  value={gangName}
                  onChangeText={setGangName}
                  placeholder="Gang / Squad (e.g. Midnight Crew)"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.idInput,
                    {
                      color: colors.textPrimary,
                      borderColor: colors.glassBorder,
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F8F5EC',
                    },
                  ]}
                />
              </View>
              <Pressable onPress={handleSaveDetails} disabled={saving}>
                <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.saveBtn}>
                  <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 13 }}>
                    {saving ? 'Saving...' : 'Save to My Catalog'}
                  </Text>
                </LinearGradient>
              </Pressable>
            </AnimatedGlassCard>
          )}

          {/* Tabs */}
          <View style={styles.tabsRow}>
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => {
                    setTab(t.id);
                    if (t.id !== 'campus') setSelectedCampus('');
                  }}
                  style={({ hovered }) => [
                    styles.tabBtn,
                    {
                      backgroundColor: active
                        ? COLORS.gold
                        : hovered
                          ? isDark
                            ? 'rgba(212,175,55,0.14)'
                            : '#FDF8E7'
                          : isDark
                            ? 'rgba(255,255,255,0.06)'
                            : '#FFFFFF',
                      borderColor: active ? COLORS.gold : colors.glassBorder,
                    },
                  ]}
                >
                  <Icon
                    name={t.icon}
                    size={14}
                    color={active ? '#09090B' : colors.textSecondary}
                  />
                  <Text
                    style={{
                      color: active ? '#09090B' : colors.textPrimary,
                      fontSize: 12,
                      fontWeight: '800',
                    }}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {selectedCampus && tab === 'campus' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                Viewing: <Text style={{ color: goldText, fontWeight: '800' }}>{selectedCampus}</Text>
              </Text>
              <Pressable onPress={() => setSelectedCampus('')}>
                <Text style={{ color: COLORS.rose, fontSize: 12, fontWeight: '800' }}>Reset</Text>
              </Pressable>
            </View>
          ) : null}

          {loading ? (
            <ActivityIndicator color={COLORS.gold} size="large" style={{ marginTop: 40 }} />
          ) : tab === 'campus' ? (
            renderPeople(catalog.myCampus, 'No other students from this college yet.')
          ) : tab === 'class' ? (
            renderPeople(
              catalog.myClass,
              'Add your Branch or Class in Profile Settings to see your classmates here.'
            )
          ) : tab === 'gang' ? (
            renderPeople(
              catalog.myGang,
              'Tap "Add ID / Gang" above to create or join a gang with your friends!'
            )
          ) : (
            <View style={styles.dirGrid}>
              {catalog.campuses.map((c) => (
                <Pressable
                  key={c.name}
                  onPress={() => {
                    setSelectedCampus(c.name);
                    setTab('campus');
                  }}
                  style={({ hovered }) => [
                    styles.dirCard,
                    {
                      backgroundColor: hovered
                        ? isDark
                          ? 'rgba(212,175,55,0.12)'
                          : '#FDF8E7'
                        : isDark
                          ? 'rgba(22,20,28,0.9)'
                          : '#FFFFFF',
                      borderColor: hovered ? COLORS.gold : colors.goldBorder,
                    },
                  ]}
                >
                  <View style={styles.dirHeader}>
                    <View style={styles.dirIcon}>
                      <Icon name="school" size={18} color={goldText} />
                    </View>
                    <Text style={[styles.dirCount, { color: goldText }]}>
                      {c.studentCount} student{c.studentCount === 1 ? '' : 's'}
                    </Text>
                  </View>
                  <Text style={[styles.dirName, { color: colors.textPrimary }]} numberOfLines={2}>
                    {c.name}
                  </Text>
                  {c.branches.length > 0 && (
                    <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 6 }} numberOfLines={2}>
                      Branches: {c.branches.join(', ')}
                    </Text>
                  )}
                  {c.classes.length > 0 && (
                    <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 2 }} numberOfLines={1}>
                      Classes: {c.classes.join(', ')}
                    </Text>
                  )}
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 110,
    paddingTop: Platform.OS === 'ios' ? 54 : 26,
  },
  innerWrap: {
    width: '100%',
    maxWidth: 860,
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -0.3 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  idCard: { padding: 16, marginBottom: 16 },
  idTitle: { fontSize: 15, fontWeight: '800' },
  idSub: { fontSize: 12, marginTop: 3, marginBottom: 12, lineHeight: 17 },
  idInputsRow: { flexDirection: Platform.OS === 'web' ? 'row' : 'column', gap: 10, marginBottom: 12 },
  idInput: { flex: 1, height: 42, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 13 },
  saveBtn: { height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tabsRow: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  tabBtn: {
    flexGrow: 1,
    minWidth: 110,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  emptyCard: { alignItems: 'center', padding: 36 },
  emptyTitle: { fontSize: 17, fontWeight: '800', marginTop: 10 },
  emptySub: { fontSize: 13, textAlign: 'center', marginTop: 4, lineHeight: 19 },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  avatarFallback: { backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#09090B', fontWeight: '900', fontSize: 16 },
  personName: { fontSize: 14, fontWeight: '800' },
  personMeta: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  youBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(212,175,55,0.2)' },
  followBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  dirGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  dirCard: {
    flexGrow: 1,
    minWidth: 220,
    maxWidth: Platform.OS === 'web' ? '48%' : '100%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  dirHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  dirIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(212,175,55,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dirCount: { fontSize: 12, fontWeight: '800' },
  dirName: { fontSize: 16, fontWeight: '900' },
});
