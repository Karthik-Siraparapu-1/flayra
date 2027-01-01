import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import FluidBackground from '../components/ui/FluidBackground';
import { useAppTheme } from '../store/themeStore';

const PRIVACY_SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'Flayra collects only the information you provide to verify your university identity and personalize your experience: campus email (.edu, .ac.in, .edu.in), name, username, branch, class, optional enrollment ID, gang name, profile photos, vibes, and preferences.',
  },
  {
    title: '2. Security & Encryption',
    body: 'All network traffic uses HTTPS/TLS. Passwords are encrypted using bcrypt hashing and never stored in plain text. Direct Whispers messages use encryption, and sensitive credentials are never exposed to other users or public repositories.',
  },
  {
    title: '3. Anonymous Echo Wall & Private Tags',
    body: 'Anonymous Echo Wall posts strip your identity from public API responses. Private relationship tags added during friend invites are stored strictly on your account and are never visible to the person who invited you.',
  },
  {
    title: '4. Location & Campus Radar Privacy',
    body: 'Orbit location pings are used strictly to calculate approximate proximity via spatial indexing. Exact GPS coordinates are never broadcast to other students.',
  },
  {
    title: '5. Your Controls & Deletion',
    body: 'You control who can see your profile and posts (Public or Followers & Friends) inside Settings. You can permanently delete your account and associated data at any time from Settings → Delete Account.',
  },
];

const TERMS_SECTIONS = [
  {
    title: '1. Campus Eligibility',
    body: 'Flayra is intended exclusively for verified university and college students aged 18+ using a valid institutional email address (.edu, .ac.in, or .edu.in).',
  },
  {
    title: '2. Respectful Community Conduct',
    body: 'Harassment, hate speech, doxxing, impersonation, spam, or explicit non-consensual content are strictly prohibited across Pulse, Echo Wall, Vibes, Flicks, Circles, and Whispers.',
  },
  {
    title: '3. Echo Wall Scoping',
    body: 'Students may only post on their own campus Echo Wall. Reactions and hype are supported across campuses to foster positive university culture.',
  },
  {
    title: '4. Trust, Safety & Moderation',
    body: 'Flayra uses automated safety filters and a Trust & Safety review process. Accounts that repeatedly violate guidelines may be temporarily suspended or permanently removed.',
  },
  {
    title: '5. Content Ownership & Updates',
    body: 'You retain ownership of the photos, videos, and posts you share. We may deliver silent background updates to improve performance, reliability, and security.',
  },
];

export default function LegalScreen({ navigation, route }) {
  const initialTab = route?.params?.tab === 'terms' ? 'terms' : 'privacy';
  const [tab, setTab] = useState(initialTab);
  const { isDark, colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 20 : Math.max(insets.top, 24) + 8;

  const cardBg = isDark ? 'rgba(22, 17, 36, 0.85)' : 'rgba(255, 255, 255, 0.94)';
  const cardBorder = isDark ? 'rgba(139, 92, 246, 0.24)' : 'rgba(109, 40, 217, 0.14)';
  const sections = tab === 'privacy' ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <FluidBackground variant="royal">
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.container, { paddingTop: topPad, paddingBottom: 48 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[styles.backBtn, { backgroundColor: cardBg, borderColor: cardBorder }]}
          >
            <Icon name="arrow-back" size={20} color={colors.textPrimary} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={[styles.eyebrow, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
              FLAYRA LEGAL
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {tab === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
            </Text>
          </View>
        </View>

        <View style={[styles.switchRow, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          {[
            { id: 'privacy', label: 'Privacy Policy' },
            { id: 'terms', label: 'Terms of Service' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setTab(item.id)}
                style={[
                  styles.switchBtn,
                  active && { backgroundColor: '#8B5CF6' },
                ]}
              >
                <Text style={[styles.switchText, { color: active ? '#FFFFFF' : colors.textSecondary }]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.updated, { color: colors.textMuted }]}>
          Last updated: January 2027 • Contact: flayra.support@gmail.com
        </Text>

        <View style={{ gap: 12 }}>
          {sections.map((sec) => (
            <View
              key={sec.title}
              style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}
            >
              <Text style={[styles.secTitle, { color: colors.textPrimary }]}>{sec.title}</Text>
              <Text style={[styles.secBody, { color: colors.textSecondary }]}>{sec.body}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 780,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
  },
  switchRow: {
    flexDirection: 'row',
    borderRadius: 999,
    borderWidth: 1,
    padding: 4,
    marginBottom: 14,
  },
  switchBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
  },
  switchText: {
    fontSize: 13,
    fontWeight: '800',
  },
  updated: {
    fontSize: 12,
    marginBottom: 16,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 6,
  },
  secTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  secBody: {
    fontSize: 14,
    lineHeight: 22,
  },
});
