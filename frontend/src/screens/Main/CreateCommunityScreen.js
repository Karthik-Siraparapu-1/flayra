import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../config/api';
import { useAppTheme } from '../../store/themeStore';
import { COLORS } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';

export default function CreateCommunityScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('Interest');
  const [isPrivate, setIsPrivate] = useState(false);
  const [canStartVoice, setCanStartVoice] = useState('Anyone');
  const [voiceMode, setVoiceMode] = useState('GroupCall');
  const [isRecordable, setIsRecordable] = useState(true);
  const [loading, setLoading] = useState(false);

  const borderSubtle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(17,17,21,0.12)';
  const goldText = isDark ? COLORS.goldLight : '#6E520B';

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Please give your community a name.');
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.post('/community', {
        name: name.trim(),
        description: description.trim(),
        type,
        isPrivate,
        voiceCfg: {
          canStart: canStartVoice,
          mode: voiceMode,
          isRecordable,
        },
      });
      navigation.replace('CommunityDetail', { community: data });
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.error || 'Could not create community.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.backBtn,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF', borderColor: borderSubtle },
            ]}
          >
            <Icon name="close" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ marginLeft: 12 }}>
            <Text style={[styles.eyebrow, { color: goldText }]}>NEW CIRCLE</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Create Community</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <AnimatedGlassCard variant="royal" style={styles.card}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>COMMUNITY NAME</Text>
            <TextInput
              placeholder="e.g., Design Enthusiasts, CS 2026..."
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              style={[
                styles.input,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F7F6F2', borderColor: borderSubtle, color: colors.textPrimary },
              ]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>DESCRIPTION</Text>
            <TextInput
              placeholder="What is this circle all about?"
              placeholderTextColor={colors.textMuted}
              value={description}
              onChangeText={setDescription}
              multiline
              style={[
                styles.input,
                styles.textArea,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F7F6F2', borderColor: borderSubtle, color: colors.textPrimary },
              ]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>VIBE TYPE</Text>
            <View style={styles.chipRow}>
              {['Interest', 'College', 'Personal', 'Public'].map((t) => {
                const active = type === t;
                return (
                  <TouchableOpacity
                    key={t}
                    onPress={() => setType(t)}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? colors.gold : borderSubtle,
                        backgroundColor: active ? colors.gold : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? '#09090B' : colors.textSecondary }]}>
                      {t}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={[styles.toggleRow, { borderTopColor: borderSubtle }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.toggleTitle, { color: colors.textPrimary }]}>Private Group</Text>
                <Text style={[styles.toggleSub, { color: colors.textMuted }]}>Only members can view discussions</Text>
              </View>
              <Switch value={isPrivate} onValueChange={setIsPrivate} trackColor={{ false: '#52525B', true: COLORS.gold }} thumbColor="#FFFFFF" />
            </View>

            <Text style={[styles.sectionHead, { color: goldText }]}>VOICE DISCUSSIONS</Text>
            <Text style={[styles.label, { color: colors.textSecondary }]}>WHO CAN START?</Text>
            <View style={styles.chipRow}>
              {['Anyone', 'Admin'].map((v) => {
                const active = canStartVoice === v;
                return (
                  <TouchableOpacity
                    key={v}
                    onPress={() => setCanStartVoice(v)}
                    style={[styles.chip, { borderColor: active ? colors.gold : borderSubtle, backgroundColor: active ? 'rgba(212,175,55,0.18)' : 'transparent' }]}
                  >
                    <Text style={[styles.chipText, { color: active ? goldText : colors.textSecondary }]}>{v}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>DISCUSSION MODE</Text>
            <View style={styles.chipRow}>
              {[
                { id: 'GroupCall', label: 'Free Group Call' },
                { id: 'Stage', label: 'Moderated Stage' },
              ].map((m) => {
                const active = voiceMode === m.id;
                return (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => setVoiceMode(m.id)}
                    style={[styles.chip, { borderColor: active ? colors.gold : borderSubtle, backgroundColor: active ? 'rgba(212,175,55,0.18)' : 'transparent' }]}
                  >
                    <Text style={[styles.chipText, { color: active ? goldText : colors.textSecondary }]}>{m.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={[styles.toggleRow, { borderTopColor: borderSubtle }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.toggleTitle, { color: colors.textPrimary }]}>Record Stage</Text>
                <Text style={[styles.toggleSub, { color: colors.textMuted }]}>Save voice sessions to Recording Library</Text>
              </View>
              <Switch value={isRecordable} onValueChange={setIsRecordable} trackColor={{ false: '#52525B', true: COLORS.gold }} thumbColor="#FFFFFF" />
            </View>
          </AnimatedGlassCard>

          <TouchableOpacity disabled={loading} onPress={handleCreate} style={styles.ctaWrap}>
            <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.ctaBtn}>
              {loading ? (
                <ActivityIndicator color="#09090B" />
              ) : (
                <>
                  <Icon name="flash" size={16} color="#09090B" />
                  <Text style={styles.ctaText}>Launch Community</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  innerWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({ web: { maxWidth: 680, alignSelf: 'center' } }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 54 : 24,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  title: { fontSize: 24, fontWeight: '900' },
  content: { paddingHorizontal: 20, paddingBottom: 120 },
  card: { padding: 22, borderRadius: 22, marginBottom: 18 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 16,
    ...Platform.select({ web: { outlineStyle: 'none', outlineWidth: 0 } }),
  },
  textArea: { minHeight: 92, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  chipText: { fontSize: 13, fontWeight: '700' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  toggleTitle: { fontSize: 15, fontWeight: '700' },
  toggleSub: { fontSize: 12, marginTop: 2 },
  sectionHead: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5, marginTop: 10, marginBottom: 12 },
  ctaWrap: { borderRadius: 14, overflow: 'hidden' },
  ctaBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  ctaText: { color: '#09090B', fontWeight: '900', fontSize: 15 },
});
