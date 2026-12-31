import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../../store/themeStore';
import ThemeToggle from '../../components/ui/ThemeToggle';
import FluidBackground from '../../components/ui/FluidBackground';
import PageTransition from '../../components/ui/PageTransition';

const FEATURES = [
  {
    icon: 'flame',
    title: 'Pulse',
    tag: 'Discovery',
    desc: 'Smart student matching powered by aura chemistry, branch, class & shared interests.',
    grad: ['#8B5CF6', '#EC4899'],
  },
  {
    icon: 'megaphone',
    title: 'Echo Wall',
    tag: 'Anonymous',
    desc: 'Post inside your own college, hype trending hashtags, and stay protected with real-time safety filters.',
    grad: ['#EC4899', '#F43F5E'],
  },
  {
    icon: 'images',
    title: 'Vibes',
    tag: 'Media',
    desc: 'Clean, ad-free campus photo & video gallery right inside your profile with granular privacy controls.',
    grad: ['#34D399', '#059669'],
  },
  {
    icon: 'compass',
    title: 'Orbit',
    tag: 'Live Map',
    desc: 'OpenStreetMap radar & privacy-first hangout pings that notify only nearby classmates.',
    grad: ['#38BDF8', '#0284C7'],
  },
  {
    icon: 'chatbubbles',
    title: 'Whispers',
    tag: 'Encrypted',
    desc: 'Real-time Socket.IO messaging with @mentions, typing indicators & persisted read receipts.',
    grad: ['#A78BFA', '#6D28D9'],
  },
  {
    icon: 'library',
    title: 'Campus Catalog',
    tag: 'Directory',
    desc: 'Instantly find your classmates, gang & college groups organized by enrollment ID.',
    grad: ['#F472B6', '#BE185D'],
  },
];

const STEPS = [
  {
    num: '01',
    icon: 'mail-open-outline',
    title: 'Verify Your Campus Email',
    desc: 'Create an account with your .edu, .ac.in, or .edu.in email and set a password for instant future logins.',
  },
  {
    num: '02',
    icon: 'sparkles-outline',
    title: 'Build Your Aura Profile',
    desc: 'Pick your vibe, branch, class & enrollment group — minimal, sleek, zero clutter.',
  },
  {
    num: '03',
    icon: 'people-outline',
    title: 'Connect & Spark Safely',
    desc: 'Explore Pulse, post on Echo Wall, join Circles, and whisper in encrypted chats.',
  },
];

export default function LandingScreen({ navigation }) {
  const { isDark, colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 920;

  const glassBg = isDark ? 'rgba(20, 15, 34, 0.78)' : 'rgba(255, 255, 255, 0.90)';
  const glassBorder = isDark ? 'rgba(139, 92, 246, 0.28)' : 'rgba(109, 40, 217, 0.16)';
  const innerCardBg = isDark ? 'rgba(13, 11, 20, 0.80)' : 'rgba(250, 249, 254, 0.96)';

  const openSignUp = () => navigation.navigate('Login', { initialMode: 'signup' });
  const openSignIn = () => navigation.navigate('Login', { initialMode: 'login' });

  return (
    <FluidBackground variant="royal">
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Glass Navigation Bar */}
        <View
          style={[
            styles.navBar,
            {
              borderBottomColor: glassBorder,
              backgroundColor: isDark ? 'rgba(13, 11, 20, 0.72)' : 'rgba(250, 249, 254, 0.82)',
            },
            Platform.OS === 'web' && { backdropFilter: 'blur(16px)' },
          ]}
        >
          <View style={styles.navInner}>
            <View style={styles.brandRow}>
              <LinearGradient colors={['#8B5CF6', '#F43F5E']} style={styles.brandIcon}>
                <Icon name="flame" size={20} color="#FFFFFF" />
              </LinearGradient>
              <View style={{ marginLeft: 10 }}>
                <Text style={[styles.brandName, { color: colors.textPrimary }]}>FLAYRA</Text>
                <Text style={[styles.brandTag, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
                  CAMPUS NETWORK
                </Text>
              </View>
            </View>

            <View style={styles.navActions}>
              <ThemeToggle />
              <Pressable
                onPress={openSignIn}
                style={({ hovered, pressed }) => [
                  styles.navGhostBtn,
                  {
                    borderColor: glassBorder,
                    backgroundColor: hovered
                      ? (isDark ? 'rgba(139, 92, 246, 0.20)' : 'rgba(109, 40, 217, 0.08)')
                      : 'transparent',
                    opacity: pressed ? 0.85 : 1,
                  },
                  Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 150ms ease' },
                ]}
              >
                <Text style={[styles.navGhostText, { color: colors.textPrimary }]}>Sign In</Text>
              </Pressable>
              {isWide && (
                <Pressable
                  onPress={openSignUp}
                  style={({ hovered, pressed }) => [
                    styles.navSolidBtn,
                    { transform: [{ scale: pressed ? 0.96 : hovered ? 1.03 : 1 }] },
                    Platform.OS === 'web' && { cursor: 'pointer', transition: 'transform 150ms ease' },
                  ]}
                >
                  <LinearGradient
                    colors={['#8B5CF6', '#F43F5E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.navSolidGrad}
                  >
                    <Text style={styles.navSolidText}>Join Campus</Text>
                  </LinearGradient>
                </Pressable>
              )}
            </View>
          </View>
        </View>

        {/* Hero Section */}
        <PageTransition delay={0} distance={14} duration={260} style={styles.section}>
          <View style={[styles.heroGrid, isWide && styles.heroGridWide]}>
            <View style={[styles.heroLeft, isWide && { flex: 1.08 }]}>
              <View
                style={[
                  styles.eyebrowPill,
                  {
                    borderColor: glassBorder,
                    backgroundColor: isDark ? 'rgba(139,92,246,0.16)' : 'rgba(139,92,246,0.10)',
                  },
                ]}
              >
                <View style={styles.liveDot} />
                <Text style={[styles.eyebrowText, { color: isDark ? '#DDD6FE' : '#6D28D9' }]}>
                  Exclusively for .edu & .ac.in Campuses
                </Text>
              </View>

              <Text
                style={[
                  styles.heroTitle,
                  {
                    color: colors.textPrimary,
                    fontSize: isWide ? 56 : 38,
                    lineHeight: isWide ? 62 : 44,
                  },
                ]}
              >
                Your entire campus,{'\n'}
                <Text style={{ color: '#A855F7' }}>reimagined </Text>
                <Text style={{ color: '#F43F5E' }}>for real life.</Text>
              </Text>

              <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
                Meet verified classmates on Pulse, share anonymous Echo Wall moments, drop Vibes, explore Orbit hangouts, and whisper in encrypted real-time chats — all inside one ultra-fast campus ecosystem.
              </Text>

              <View style={styles.ctaRow}>
                <Pressable
                  onPress={openSignUp}
                  style={({ hovered, pressed }) => [
                    styles.primaryCta,
                    { transform: [{ scale: pressed ? 0.97 : hovered ? 1.03 : 1 }] },
                    Platform.OS === 'web' && { cursor: 'pointer', transition: 'transform 160ms ease' },
                  ]}
                >
                  <LinearGradient
                    colors={['#8B5CF6', '#EC4899', '#F43F5E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.primaryCtaGrad}
                  >
                    <Text style={styles.primaryCtaText}>Create Account</Text>
                    <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                  </LinearGradient>
                </Pressable>

                <Pressable
                  onPress={openSignIn}
                  style={({ hovered, pressed }) => [
                    styles.secondaryCta,
                    {
                      borderColor: glassBorder,
                      backgroundColor: hovered
                        ? (isDark ? 'rgba(139,92,246,0.20)' : 'rgba(109,40,217,0.08)')
                        : glassBg,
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
                  { label: 'Core Modules', value: '10+' },
                  { label: 'Student Verified', value: '100%' },
                  { label: 'Messaging', value: 'Encrypted' },
                ].map((stat) => (
                  <View key={stat.label} style={styles.statItem}>
                    <Text style={[styles.statValue, { color: colors.textPrimary }]}>{stat.value}</Text>
                    <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Interactive Electric Violet & Rose Mist Product Preview Mockup (No stock bokeh!) */}
            <View style={[styles.heroRight, isWide && { flex: 1 }]}>
              <MotiView
                from={{ opacity: 0, translateY: 16 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'timing', duration: 420 }}
                style={[styles.mockupShell, { borderColor: glassBorder, backgroundColor: glassBg }]}
              >
                {/* Mockup window top chrome */}
                <View style={styles.mockupTopBar}>
                  <View style={styles.windowDots}>
                    <View style={[styles.wDot, { backgroundColor: '#F43F5E' }]} />
                    <View style={[styles.wDot, { backgroundColor: '#8B5CF6' }]} />
                    <View style={[styles.wDot, { backgroundColor: '#38BDF8' }]} />
                  </View>
                  <View style={[styles.mockupUrlPill, { backgroundColor: innerCardBg, borderColor: glassBorder }]}>
                    <Icon name="lock-closed" size={10} color="#34D399" />
                    <Text style={[styles.mockupUrlText, { color: colors.textMuted }]}>flayra • live campus</Text>
                  </View>
                </View>

                {/* Glowing Mode Rings strip */}
                <View style={styles.mockRingsRow}>
                  {[
                    { icon: 'moon', label: 'Afterglow', grad: ['#A78BFA', '#6D28D9'] },
                    { icon: 'compass', label: 'Orbit', grad: ['#38BDF8', '#0284C7'] },
                    { icon: 'heart', label: 'Veil Date', grad: ['#FB7185', '#E11D48'] },
                    { icon: 'videocam', label: 'Spark', grad: ['#C084FC', '#8B5CF6'] },
                    { icon: 'images', label: 'Vibes', grad: ['#34D399', '#059669'] },
                  ].map((r) => (
                    <View key={r.label} style={styles.mockRingItem}>
                      <LinearGradient colors={r.grad} style={styles.mockRingOuter}>
                        <View style={[styles.mockRingInner, { backgroundColor: innerCardBg }]}>
                          <Icon name={r.icon} size={14} color={r.grad[0]} />
                        </View>
                      </LinearGradient>
                      <Text style={[styles.mockRingLabel, { color: colors.textMuted }]}>{r.label}</Text>
                    </View>
                  ))}
                </View>

                {/* Echo Wall preview card */}
                <View style={[styles.mockCard, { backgroundColor: innerCardBg, borderColor: glassBorder }]}>
                  <View style={styles.mockCardHeader}>
                    <LinearGradient colors={['#EC4899', '#F43F5E']} style={styles.mockAvatar}>
                      <Icon name="megaphone" size={13} color="#FFFFFF" />
                    </LinearGradient>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.mockCardTitle, { color: colors.textPrimary }]}>Echo Wall • Anonymous</Text>
                      <Text style={[styles.mockCardMeta, { color: colors.textMuted }]}>Your campus only • 2m ago</Text>
                    </View>
                    <View style={styles.hashPill}>
                      <Text style={styles.hashPillText}>#TechFest</Text>
                    </View>
                  </View>
                  <Text style={[styles.mockCardBody, { color: colors.textSecondary }]}>
                    Huge shoutout to the evening hackathon crew near Block C — best energy on campus all semester!
                  </Text>
                  <View style={styles.mockReactions}>
                    <View style={styles.reactionChip}><Text style={styles.reactionText}>🔥 42</Text></View>
                    <View style={styles.reactionChip}><Text style={styles.reactionText}>💜 19</Text></View>
                    <View style={styles.reactionChip}><Text style={styles.reactionText}>💬 8</Text></View>
                  </View>
                </View>

                {/* Bottom dual preview tiles */}
                <View style={styles.mockDualRow}>
                  <View style={[styles.mockMiniTile, { backgroundColor: innerCardBg, borderColor: glassBorder }]}>
                    <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.miniTileIcon}>
                      <Icon name="chatbubbles" size={14} color="#FFFFFF" />
                    </LinearGradient>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.miniTileTitle, { color: colors.textPrimary }]}>Whispers</Text>
                      <Text style={[styles.miniTileSub, { color: colors.textMuted }]}>Encrypted & instant</Text>
                    </View>
                  </View>
                  <View style={[styles.mockMiniTile, { backgroundColor: innerCardBg, borderColor: glassBorder }]}>
                    <LinearGradient colors={['#38BDF8', '#0284C7']} style={styles.miniTileIcon}>
                      <Icon name="radio" size={14} color="#FFFFFF" />
                    </LinearGradient>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.miniTileTitle, { color: colors.textPrimary }]}>Orbit Radar</Text>
                      <Text style={[styles.miniTileSub, { color: colors.textMuted }]}>Nearby hangouts</Text>
                    </View>
                  </View>
                </View>
              </MotiView>
            </View>
          </View>
        </PageTransition>

        {/* Bento Feature Grid — balanced 3x2 on desktop */}
        <PageTransition delay={70} distance={14} duration={260} style={styles.section}>
          <Text style={[styles.sectionEyebrow, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
            ONE UNIFIED PLATFORM
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Everything your campus needs
          </Text>
          <View style={styles.featureGrid}>
            {FEATURES.map((f) => (
              <Pressable
                key={f.title}
                onPress={openSignUp}
                style={({ hovered }) => [
                  styles.featureCard,
                  {
                    width: isWide ? '31.5%' : width >= 600 ? '48%' : '100%',
                    backgroundColor: glassBg,
                    borderColor: hovered ? '#8B5CF6' : glassBorder,
                    transform: [{ translateY: hovered ? -5 : 0 }],
                  },
                  Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 180ms cubic-bezier(0.22, 1, 0.36, 1)' },
                ]}
              >
                <View style={styles.featureCardTop}>
                  <LinearGradient colors={f.grad} style={styles.featureIcon}>
                    <Icon name={f.icon} size={20} color="#FFFFFF" />
                  </LinearGradient>
                  <View style={[styles.featureTag, { borderColor: glassBorder, backgroundColor: innerCardBg }]}>
                    <Text style={[styles.featureTagText, { color: colors.textMuted }]}>{f.tag}</Text>
                  </View>
                </View>
                <Text style={[styles.featureTitle, { color: colors.textPrimary }]}>{f.title}</Text>
                <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>{f.desc}</Text>
              </Pressable>
            ))}
          </View>
        </PageTransition>

        {/* How It Works */}
        <PageTransition delay={130} distance={14} duration={260} style={styles.section}>
          <Text style={[styles.sectionEyebrow, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
            FAST ONBOARDING
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Up and running in under a minute
          </Text>
          <View style={styles.stepsGrid}>
            {STEPS.map((step) => (
              <View
                key={step.num}
                style={[
                  styles.stepCard,
                  {
                    width: isWide ? '31.5%' : '100%',
                    backgroundColor: glassBg,
                    borderColor: glassBorder,
                  },
                ]}
              >
                <View style={styles.stepHeader}>
                  <Text style={styles.stepNum}>{step.num}</Text>
                  <Icon name={step.icon} size={20} color={isDark ? '#C4B5FD' : '#6D28D9'} />
                </View>
                <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>{step.title}</Text>
                <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>{step.desc}</Text>
              </View>
            ))}
          </View>
        </PageTransition>

        {/* Final Call to Action */}
        <LinearGradient
          colors={isDark ? ['rgba(139,92,246,0.22)', 'rgba(244,63,94,0.18)'] : ['rgba(139,92,246,0.12)', 'rgba(244,63,94,0.10)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.footerCta, { borderColor: glassBorder }]}
        >
          <Text style={[styles.footerTitle, { color: colors.textPrimary }]}>
            Ready to join your campus circle?
          </Text>
          <Text style={[styles.footerSub, { color: colors.textSecondary }]}>
            Create your free account with your university email or sign back in anytime.
          </Text>
          <View style={styles.ctaRow}>
            <Pressable
              onPress={openSignUp}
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
                <Text style={styles.primaryCtaText}>Create Account</Text>
                <Icon name="arrow-forward" size={18} color="#FFFFFF" />
              </LinearGradient>
            </Pressable>
            <Pressable
              onPress={openSignIn}
              style={({ hovered, pressed }) => [
                styles.secondaryCta,
                {
                  borderColor: glassBorder,
                  backgroundColor: hovered ? (isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF') : glassBg,
                  opacity: pressed ? 0.85 : 1,
                },
                Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 160ms ease' },
              ]}
            >
              <Text style={[styles.secondaryCtaText, { color: colors.textPrimary }]}>Sign In</Text>
            </Pressable>
          </View>
        </LinearGradient>

        <Text style={[styles.copyright, { color: colors.textMuted }]}>
          © {new Date().getFullYear()} Flayra • Verified Campus Network
        </Text>
      </ScrollView>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 56,
  },
  navBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  navInner: {
    width: '100%',
    maxWidth: 1180,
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
  navGhostBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  navGhostText: {
    fontSize: 13,
    fontWeight: '700',
  },
  navSolidBtn: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  navSolidGrad: {
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  navSolidText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  section: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    paddingHorizontal: 20,
    marginTop: 52,
  },
  heroGrid: {
    flexDirection: 'column',
    gap: 36,
  },
  heroGridWide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
  },
  heroLeft: {
    gap: 20,
  },
  heroRight: {},
  eyebrowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34D399',
  },
  eyebrowText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  heroTitle: {
    fontWeight: '900',
    letterSpacing: -1.2,
  },
  heroSub: {
    fontSize: 16,
    lineHeight: 26,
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
    gap: 32,
    marginTop: 8,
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
  mockupShell: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 18,
    gap: 14,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.22,
    shadowRadius: 36,
  },
  mockupTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  windowDots: {
    flexDirection: 'row',
    gap: 6,
  },
  wDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  mockupUrlPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  mockupUrlText: {
    fontSize: 11,
    fontWeight: '700',
  },
  mockRingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  mockRingItem: {
    alignItems: 'center',
    gap: 5,
  },
  mockRingOuter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mockRingInner: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mockRingLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  mockCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  mockCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mockAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mockCardTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  mockCardMeta: {
    fontSize: 11,
  },
  hashPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(139, 92, 246, 0.22)',
  },
  hashPillText: {
    color: '#C4B5FD',
    fontSize: 11,
    fontWeight: '800',
  },
  mockCardBody: {
    fontSize: 13,
    lineHeight: 20,
  },
  mockReactions: {
    flexDirection: 'row',
    gap: 8,
  },
  reactionChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(244, 63, 94, 0.14)',
  },
  reactionText: {
    color: '#F472B6',
    fontSize: 11,
    fontWeight: '700',
  },
  mockDualRow: {
    flexDirection: 'row',
    gap: 10,
  },
  mockMiniTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  miniTileIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniTileTitle: {
    fontSize: 12,
    fontWeight: '800',
  },
  miniTileSub: {
    fontSize: 10,
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 26,
    letterSpacing: -0.5,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
    justifyContent: 'space-between',
  },
  featureCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    gap: 12,
  },
  featureCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  featureTagText: {
    fontSize: 11,
    fontWeight: '700',
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  featureDesc: {
    fontSize: 13,
    lineHeight: 20,
  },
  stepsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
    justifyContent: 'space-between',
  },
  stepCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    gap: 10,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    maxWidth: 1140,
    alignSelf: 'center',
    marginTop: 56,
    borderRadius: 28,
    borderWidth: 1,
    paddingVertical: 40,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 14,
  },
  footerTitle: {
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
  },
  footerSub: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 4,
  },
  copyright: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 28,
  },
});
