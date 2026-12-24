import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../config/api';
import { useAppTheme } from '../../store/themeStore';
import { COLORS } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import RoyalBadge from '../../components/ui/RoyalBadge';

const QUESTIONS = [
  { key: 'thoughts', label: 'What are your thoughts on deep conversations?', placeholder: 'Late-night talks, big ideas, or comfortable silence...' },
  { key: 'styles', label: 'Describe your personal style.', placeholder: 'Minimalist, streetwear, classic, cozy...' },
  { key: 'thinking', label: 'How would you describe your way of thinking?', placeholder: 'Analytical, creative, spontaneous, empathetic...' },
  { key: 'behaviour', label: 'How do you usually behave in social settings?', placeholder: 'Quiet observer or life of the room?' },
  { key: 'ideas', label: 'What kind of ideas fascinate you?', placeholder: 'Startups, psychology, cinema, music, space...' },
  { key: 'fantasies', label: 'Any dreams or bucket-list moments?', placeholder: 'Road trips, stargazing, world travel...' },
];

const MULTI_SELECT_FIELDS = [
  { key: 'interests', label: 'Interests', options: ['Tech', 'Art', 'Music', 'Sports', 'Travel', 'Reading', 'Coding', 'Gaming'] },
  { key: 'likes', label: 'Likes', options: ['Night walks', 'Coffee', 'Movies', 'Dancing', 'Nature', 'Photography'] },
  { key: 'dislikes', label: 'Dislikes', options: ['Small talk', 'Crowded places', 'Dishonesty', 'Late replies'] },
  { key: 'favouriteLocations', label: 'Favourite Spots', options: ['Beach', 'Mountains', 'City', 'Quiet Cafes', 'Parks', 'Library'] },
  { key: 'favouriteFood', label: 'Favourite Food', options: ['Pizza', 'Sushi', 'Burgers', 'Indian', 'Italian', 'Healthy'] },
  { key: 'cultures', label: 'Vibe & Culture', options: ['Modern', 'Traditional', 'Pop Culture', 'Indie', 'Minimalist'] },
];

const SCOPES = ['Local', 'National', 'Worldwide'];
const VENUE_TYPES = ['Cafe', 'Park', 'Library', 'Restaurant', 'Campus Spot', 'Mall'];

const STEP_LABELS = ['About You', 'Likes & Vibe', 'Match Setup'];

export default function BlindDateOnboardingScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({});
  const [scope, setScope] = useState('Local');
  const [preferredLocationTypes, setPreferredLocationTypes] = useState(['Cafe']);
  const [slotText, setSlotText] = useState('Tomorrow 5:00 PM - 6:30 PM');
  const [submitting, setSubmitting] = useState(false);

  const goldText = isDark ? COLORS.goldLight : '#6E520B';
  const borderSubtle = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(17,17,21,0.12)';

  const handleTextChange = (key, val) => {
    setAnswers((prev) => ({ ...prev, [key]: val }));
  };

  const toggleMulti = (key, option) => {
    setAnswers((prev) => {
      const current = prev[key] || [];
      return {
        ...prev,
        [key]: current.includes(option)
          ? current.filter((o) => o !== option)
          : [...current, option],
      };
    });
  };

  const toggleVenue = (venue) => {
    setPreferredLocationTypes((prev) =>
      prev.includes(venue) ? prev.filter((v) => v !== venue) : [...prev, venue]
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const start = new Date(Date.now() + 24 * 3600 * 1000);
      const end = new Date(start.getTime() + 90 * 60 * 1000);
      await api.post('/blind-date/enroll', {
        scope,
        answers,
        availability: [{ start, end }],
        preferredLocationTypes: preferredLocationTypes.length > 0 ? preferredLocationTypes : ['Cafe'],
      });
      Alert.alert('You\'re Enrolled!', 'We\'re searching for your anonymous Blind Date match.');
      navigation.navigate('Discover');
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to enroll.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => (step > 1 ? setStep(step - 1) : navigation.goBack())}
            style={[
              styles.backBtn,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                borderColor: borderSubtle,
              },
            ]}
          >
            <Icon name="chevron-back" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={[styles.eyebrow, { color: goldText }]}>ANONYMOUS MATCH</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Blind Date</Text>
          </View>
          <RoyalBadge title={`${step}/3`} icon="heart" variant="gold" size="small" />
        </View>

        {/* Step Progress Bar */}
        <View style={styles.progressRow}>
          {STEP_LABELS.map((label, idx) => {
            const active = idx + 1 <= step;
            return (
              <TouchableOpacity key={label} onPress={() => setStep(idx + 1)} style={styles.progressItem}>
                <View
                  style={[
                    styles.progressBar,
                    { backgroundColor: active ? colors.gold : isDark ? 'rgba(255,255,255,0.12)' : 'rgba(17,17,21,0.12)' },
                  ]}
                />
                <Text
                  style={[
                    styles.progressLabel,
                    { color: active ? goldText : colors.textMuted },
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <AnimatedGlassCard variant="royal" style={styles.card}>
            {step === 1 && (
              <>
                <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>
                  Tell us how you think
                </Text>
                <Text style={[styles.stepSub, { color: colors.textSecondary }]}>
                  Your answers stay private and are used only to pair you with the best match.
                </Text>
                {QUESTIONS.map((q) => (
                  <View key={q.key} style={styles.inputGroup}>
                    <Text style={[styles.label, { color: colors.textPrimary }]}>{q.label}</Text>
                    <TextInput
                      style={[
                        styles.textInput,
                        {
                          backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F7F6F2',
                          borderColor: borderSubtle,
                          color: colors.textPrimary,
                        },
                      ]}
                      multiline
                      placeholder={q.placeholder}
                      placeholderTextColor={colors.textMuted}
                      value={answers[q.key] || ''}
                      onChangeText={(val) => handleTextChange(q.key, val)}
                    />
                  </View>
                ))}
              </>
            )}

            {step === 2 && (
              <>
                <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>
                  Likes, spots &amp; vibe
                </Text>
                <Text style={[styles.stepSub, { color: colors.textSecondary }]}>
                  Tap everything that feels like you.
                </Text>
                {MULTI_SELECT_FIELDS.map((field) => (
                  <View key={field.key} style={styles.inputGroup}>
                    <Text style={[styles.label, { color: colors.textPrimary }]}>{field.label}</Text>
                    <View style={styles.chipWrap}>
                      {field.options.map((opt) => {
                        const selected = (answers[field.key] || []).includes(opt);
                        return (
                          <TouchableOpacity
                            key={opt}
                            onPress={() => toggleMulti(field.key, opt)}
                            style={[
                              styles.chip,
                              {
                                borderColor: selected ? colors.gold : borderSubtle,
                                backgroundColor: selected
                                  ? 'rgba(212,175,55,0.18)'
                                  : isDark
                                    ? 'rgba(255,255,255,0.04)'
                                    : '#F5F4F0',
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.chipText,
                                { color: selected ? goldText : colors.textSecondary },
                              ]}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </>
            )}

            {step === 3 && (
              <>
                <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>
                  Where &amp; when to meet
                </Text>
                <Text style={[styles.stepSub, { color: colors.textSecondary }]}>
                  We&apos;ll suggest a safe public midpoint spot once you both confirm.
                </Text>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.textPrimary }]}>Matching Scope</Text>
                  <View style={styles.chipWrap}>
                    {SCOPES.map((s) => {
                      const active = scope === s;
                      return (
                        <TouchableOpacity
                          key={s}
                          onPress={() => setScope(s)}
                          style={[
                            styles.chip,
                            {
                              borderColor: active ? colors.gold : borderSubtle,
                              backgroundColor: active ? colors.gold : 'transparent',
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              { color: active ? '#09090B' : colors.textSecondary },
                            ]}
                          >
                            {s}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.textPrimary }]}>Preferred Meetup Spots</Text>
                  <View style={styles.chipWrap}>
                    {VENUE_TYPES.map((v) => {
                      const active = preferredLocationTypes.includes(v);
                      return (
                        <TouchableOpacity
                          key={v}
                          onPress={() => toggleVenue(v)}
                          style={[
                            styles.chip,
                            {
                              borderColor: active ? colors.gold : borderSubtle,
                              backgroundColor: active
                                ? 'rgba(212,175,55,0.18)'
                                : isDark
                                  ? 'rgba(255,255,255,0.04)'
                                  : '#F5F4F0',
                            },
                          ]}
                        >
                          <Text style={[styles.chipText, { color: active ? goldText : colors.textSecondary }]}>
                            {v}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.textPrimary }]}>Preferred Availability Note</Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      {
                        minHeight: 48,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F7F6F2',
                        borderColor: borderSubtle,
                        color: colors.textPrimary,
                      },
                    ]}
                    value={slotText}
                    onChangeText={setSlotText}
                    placeholder="e.g., Weekdays after 5 PM"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>
              </>
            )}
          </AnimatedGlassCard>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={submitting}
            onPress={() => (step < 3 ? setStep(step + 1) : handleSubmit())}
            style={styles.ctaWrap}
          >
            <LinearGradient
              colors={['#F5E298', '#D4AF37']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaInner}
            >
              <Text style={styles.ctaText}>
                {submitting
                  ? 'Enrolling...'
                  : step === 1
                    ? 'Next: Likes & Vibe'
                    : step === 2
                      ? 'Next: Match Setup'
                      : 'Enroll in Blind Date'}
              </Text>
              <Icon name={step < 3 ? 'arrow-forward' : 'heart'} size={18} color="#09090B" />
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
    justifyContent: 'space-between',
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
  title: { fontSize: 22, fontWeight: '900' },
  progressRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 16 },
  progressItem: { flex: 1 },
  progressBar: { height: 4, borderRadius: 2, marginBottom: 6 },
  progressLabel: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 48 },
  card: { padding: 22, borderRadius: 22, marginBottom: 18 },
  stepTitle: { fontSize: 22, fontWeight: '900', marginBottom: 4 },
  stepSub: { fontSize: 14, marginBottom: 20, lineHeight: 20 },
  inputGroup: { marginBottom: 18 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  textInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 74,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
    ...Platform.select({ web: { outlineStyle: 'none', outlineWidth: 0 } }),
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '700' },
  ctaWrap: { borderRadius: 14, overflow: 'hidden' },
  ctaInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  ctaText: { color: '#09090B', fontSize: 15, fontWeight: '900', letterSpacing: 0.4 },
});
