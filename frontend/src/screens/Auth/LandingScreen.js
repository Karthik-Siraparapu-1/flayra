import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Platform,
  useWindowDimensions,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../../store/themeStore';
import ThemeToggle from '../../components/ui/ThemeToggle';
import FluidBackground from '../../components/ui/FluidBackground';
import PageTransition from '../../components/ui/PageTransition';

const FEATURES = [
  {
    icon: 'flame',
    title: 'Pulse',
    desc: 'Smart campus discovery powered by aura chemistry, branch, class & shared interests.',
    grad: ['#8B5CF6', '#EC4899'],
  },
  {
    icon: 'megaphone',
    title: 'Echo Wall',
    desc: 'Post anonymously inside your own college, hype hashtags, and stay protected with smart safety filters.',
    grad: ['#EC4899', '#F43F5E'],
  },
  {
    icon: 'images',
    title: 'Vibes',
    desc: 'Share campus photos & videos in a clean, ad-free gallery with full privacy controls.',
    grad: ['#34D399', '#059669'],
  },
  {
    icon: 'compass',
    title: 'Orbit',
    desc: 'Live campus map & privacy-first hangout pings that alert only nearby classmates.',
    grad: ['#38BDF8', '#0284C7'],
  },
  {
    icon: 'chatbubbles',
    title: 'Whispers',
    desc: 'Real-time encrypted messaging with @mentions, typing indicators & read receipts.',
    grad: ['#A78BFA', '#6D28D9'],
  },
  {
    icon: 'library',
    title: 'Campus Catalog',
    desc: 'Find your exact class, gang & college directory automatically by enrollment ID.',
    grad: ['#F59E0B', '#D97706'],
  },
  {
    icon: 'heart',
    title: 'Veil Date',
    desc: 'Mutual blind-date matching based on personality overlap & midpoint meetups.',
    grad: ['#FB7185', '#E11D48'],
  },
  {
    icon: 'play-circle',
    title: 'Flicks & Spark Live',
    desc: 'Short-form campus clips and instant voice/video connections with verified peers.',
    grad: ['#C084FC', '#8B5CF6'],
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Verify Your Campus Email',
    desc: 'Sign up with your .edu, .ac.in, or .edu.in email and set a password for instant future logins.',
  },
  {
    num: '02',
    title: 'Express Your Aura',
    desc: 'Pick your vibe, branch, class & interests — no clutter, just real student profiles.',
  },
  {
    num: '03',
    title: 'Connect & Spark Safely',
    desc: 'Explore Pulse, drop Echo Wall thoughts, join Circles, and whisper in encrypted chats.',
  },
];

export default function LandingScreen({ navigation }) {
  const { isDark, colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const cardBg = isDark ? 'rgba(24, 19, 39, 0.72)' : 'rgba(255, 255, 255, 0.88)';
  const cardBorder = isDark ? 'rgba(139, 92, 246, 0.24)' : 'rgba(109, 40, 217, 0.14)';

  return (
    <FluidBackground variant="royal">
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Navigation Bar */}
        <View style={[styles.navBar, { borderBottomColor: cardBorder }]}>
          <View style={styles.navInner}>
            <View style={styles.brandRow}>
              <LinearGradient colors={['#8B5CF6', '#F43F5E']} style={styles.brandIcon}>
                <Icon name="flame" size={20} color="#FFFFFF" />
              </LinearGradient>
              <View style={{ marginLeft: 10 }}>
                <Text style={[styles.brandName, { color: colors.textPrimary }]}>FLAYRA</Text>
                <Text style={[styles.brandTag, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
                  CAMPUS SOCIETY
                </Text>
              </View>
            </View>

            <View style={styles.navActions}>
              <ThemeToggle />
              <Pressable
                onPress={() => navigation.navigate('Login')}
                style={({ hovered, pressed }) => [
                  styles.signInBtn,
                  {
                    borderColor: cardBorder,
                    backgroundColor: hovered
                      ? (isDark ? 'rgba(139, 92, 246, 0.22)' : 'rgba(109, 40, 217, 0.10)')
                      : 'transparent',
                    opacity: pressed ? 0.85 : 1,
                  },
                  Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 160ms ease' },
                ]}
              >
                <Text style={[styles.signInText, { color: colors.textPrimary }]}>Sign In</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Hero Section */}
        <PageTransition delay={0} distance={14} duration={260} style={styles.section}>
          <View style={[styles.heroGrid, isWide && styles.heroGridWide]}>
            <View style={[styles.heroLeft, isWide && { flex: 1.15 }]}>
              <View style={[styles.eyebrowPill, { borderColor: cardBorder, backgroundColor: isDark ? 'rgba(139,92,246,0.16)' : 'rgba(139,92,246,0.10)' }]}>
                <Icon name="sparkles" size={13} color={isDark ? '#C4B5FD' : '#6D28D9'} />
                <Text style={[styles.eyebrowText, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
                  Built for University Campuses
                </Text>
              </View>

              <Text style={[styles.heroTitle, { color: colors.textPrimary, fontSize: isWide ? 54 : 36, lineHeight: isWide ? 60 : 42 }]}>
                Your entire campus,{'\n'}
                <Text style={{ color: '#F43F5E' }}>sparked to life.</Text>
              </Text>

              <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
                Meet classmates on Pulse, share anonymous Echo Wall moments, drop Vibes, find your class in the Catalog, and connect in private encrypted Whispers.
              </Text>

              <View style={styles.ctaRow}>
                <Pressable
                  onPress={() => navigation.navigate('Login')}
                  style={({ hovered, pressed }) => [
                    styles.primaryCta,
                    {
                      transform: [{ scale: pressed ? 0.97 : hovered ? 1.03 : 1 }],
                    },
                    Platform.OS === 'web' && { cursor: 'pointer', transition: 'transform 160ms ease' },
                  ]}
                >
                  <LinearGradient
                    colors={['#8B5CF6', '#EC4899', '#F43F5E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.primaryCtaGrad}
                  >
                    <Text style={styles.primaryCtaText}>Get Started Free</Text>
                    <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                  </LinearGradient>
                </Pressable>

                <Pressable
                  onPress={() => navigation.navigate('Login')}
                  style={({ hovered, pressed }) => [
                    styles.secondaryCta,
                    {
                      borderColor: cardBorder,
                      backgroundColor: hovered
                        ? (isDark ? 'rgba(139,92,246,0.18)' : 'rgba(109,40,217,0.08)')
                        : cardBg,
                      opacity: pressed ? 0.85 : 1,
                    },
                    Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 160ms ease' },
                  ]}
                >
                  <Text style={[styles.secondaryCtaText, { color: colors.textPrimary }]}>
                    I Have an Account
                  </Text>
                </Pressable>
              </View>

              <View style={styles.statsRow}>
                {[
                  { label: 'Modules', value: '10+' },
                  { label: 'Campus Only', value: '100%' },
                  { label: 'Private Chats', value: 'E2E' },
                ].map((stat) => (
                  <View key={stat.label} style={styles.statItem}>
                    <Text style={[styles.statValue, { color: colors.textPrimary }]}>{stat.value}</Text>
                    <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Hero Visual Card */}
            <View style={[styles.heroRight, isWide && { flex: 0.95 }]}>
              <View style={[styles.previewShell, { borderColor: cardBorder, backgroundColor: cardBg }]}>
                <ImageBackground
                  source={require('../../../assets/images/discover_hero_bg.jpg')}
                  style={styles.previewBanner}
                  imageStyle={{ borderRadius: 20 }}
                >
                  <LinearGradient
                    colors={['rgba(13,11,20,0.2)', 'rgba(13,11,20,0.88)']}
                    style={styles.previewOverlay}
                  >
                    <View style={styles.previewChip}>
                      <Icon name="shield-checkmark" size={14} color="#C4B5FD" />
                      <Text style={styles.previewChipText}>Verified Campus Network</Text>
                    </View>
                    <Text style={styles.previewHeading}>Pulse • Echo Wall • Orbit</Text>
                    <Text style={styles.previewCopy}>
                      One sleek home for discovery, anonymous confessions, hangout radar, and real-time voice & chat.
                    </Text>
                  </LinearGradient>
                </ImageBackground>
                <View style={styles.miniGrid}>
                  {[
                    { icon: 'flame', label: 'Pulse', color: '#8B5CF6' },
                    { icon: 'megaphone', label: 'Echo Wall', color: '#F43F5E' },
                    { icon: 'compass', label: 'Orbit', color: '#38BDF8' },
                    { icon: 'trophy', label: 'Crownboard', color: '#FBBF24' },
                  ].map((item) => (
                    <View
                      key={item.label}
                      style={[
                        styles.miniCard,
                        {
                          backgroundColor: isDark ? 'rgba(13,11,20,0.68)' : 'rgba(250,249,254,0.9)',
                          borderColor: cardBorder,
                        },
                      ]}
                    >
                      <Icon name={item.icon} size={18} color={item.color} />
                      <Text style={[styles.miniLabel, { color: colors.textPrimary }]}>{item.label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </PageTransition>

        {/* Features Grid */}
        <PageTransition delay={80} distance={14} duration={260} style={styles.section}>
          <Text style={[styles.sectionEyebrow, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
            EVERYTHING IN ONE APP
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Built for how students actually connect
          </Text>
          <View style={styles.featureGrid}>
            {FEATURES.map((f) => (
              <Pressable
                key={f.title}
                onPress={() => navigation.navigate('Login')}
                style={({ hovered }) => [
                  styles.featureCard,
                  {
                    backgroundColor: cardBg,
                    borderColor: hovered ? '#8B5CF6' : cardBorder,
                    transform: [{ translateY: hovered ? -4 : 0 }],
                  },
                  Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 180ms ease' },
                ]}
              >
                <LinearGradient colors={f.grad} style={styles.featureIcon}>
                  <Icon name={f.icon} size={20} color="#FFFFFF" />
                </LinearGradient>
                <Text style={[styles.featureTitle, { color: colors.textPrimary }]}>{f.title}</Text>
                <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>{f.desc}</Text>
              </Pressable>
            ))}
          </View>
        </PageTransition>

        {/* How It Works */}
        <PageTransition delay={140} distance={14} duration={260} style={styles.section}>
          <Text style={[styles.sectionEyebrow, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
            SIMPLE ONBOARDING
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Join your campus in 3 steps
          </Text>
          <View style={styles.stepsGrid}>
            {STEPS.map((step) => (
              <View
                key={step.num}
                style={[styles.stepCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
              >
                <Text style={styles.stepNum}>{step.num}</Text>
                <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>{step.title}</Text>
                <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>{step.desc}</Text>
              </View>
            ))}
          </View>
        </PageTransition>

        {/* Footer CTA */}
        <View style={[styles.footerCta, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <Text style={[styles.footerTitle, { color: colors.textPrimary }]}>
            Ready to enter your campus society?
          </Text>
          <Text style={[styles.footerSub, { color: colors.textSecondary }]}>
            Exclusively for accredited .edu, .ac.in & .edu.in university students.
          </Text>
          <Pressable
            onPress={() => navigation.navigate('Login')}
            style={({ hovered, pressed }) => [
              styles.primaryCta,
              { transform: [{ scale: pressed ? 0.97 : hovered ? 1.03 : 1 }] },
              Platform.OS === 'web' && { cursor: 'pointer', transition: 'transform 160ms ease' },
            ]}
          >
            <LinearGradient
              colors={['#8B5CF6', '#F43F5E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryCtaGrad}
            >
              <Text style={styles.primaryCtaText}>Enter Flayra</Text>
              <Icon name="arrow-forward" size={18} color="#FFFFFF" />
            </LinearGradient>
          </Pressable>
        </View>

        <Text style={[styles.copyright, { color: colors.textMuted }]}>
          © {new Date().getFullYear()} Flayra • Verified Campus Network
        </Text>
      </ScrollView>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 48,
  },
  navBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  navInner: {
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 2.2,
  },
  brandTag: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  signInBtn: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  signInText: {
    fontSize: 13,
    fontWeight: '800',
  },
  section: {
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
    paddingHorizontal: 20,
    marginTop: 44,
  },
  heroGrid: {
    flexDirection: 'column',
    gap: 32,
  },
  heroGridWide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 44,
  },
  heroLeft: {
    gap: 18,
  },
  heroRight: {},
  eyebrowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  eyebrowText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  heroTitle: {
    fontWeight: '900',
    letterSpacing: -1,
  },
  heroSub: {
    fontSize: 16,
    lineHeight: 25,
    maxWidth: 540,
  },
  ctaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 4,
  },
  primaryCta: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  primaryCtaGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 26,
    paddingVertical: 14,
  },
  primaryCtaText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryCta: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 14,
    justifyContent: 'center',
  },
  secondaryCtaText: {
    fontSize: 15,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 28,
    marginTop: 10,
  },
  statItem: {},
  statValue: {
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  previewShell: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  previewBanner: {
    height: 240,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderRadius: 20,
  },
  previewOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
    gap: 8,
  },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(139,92,246,0.28)',
    borderWidth: 1,
    borderColor: 'rgba(196,181,253,0.45)',
  },
  previewChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  previewHeading: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  previewCopy: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
    lineHeight: 19,
  },
  miniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  miniCard: {
    flexGrow: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  miniLabel: {
    fontSize: 13,
    fontWeight: '800',
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 24,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
  },
  featureCard: {
    width: '100%',
    maxWidth: 270,
    flexGrow: 1,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 10,
  },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  featureDesc: {
    fontSize: 13,
    lineHeight: 20,
  },
  stepsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
  },
  stepCard: {
    width: '100%',
    maxWidth: 360,
    flexGrow: 1,
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    gap: 8,
  },
  stepNum: {
    fontSize: 28,
    fontWeight: '900',
    color: '#8B5CF6',
  },
  stepTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  stepDesc: {
    fontSize: 13,
    lineHeight: 20,
  },
  footerCta: {
    width: '92%',
    maxWidth: 920,
    alignSelf: 'center',
    marginTop: 52,
    borderRadius: 26,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  footerTitle: {
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
  },
  footerSub: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  copyright: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 28,
  },
});
