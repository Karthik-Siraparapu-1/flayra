import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TouchableOpacity,
  Modal,
  Platform,
  Linking,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../../store/themeStore';
import ThemeToggle from '../../components/ui/ThemeToggle';
import LanguageToggle from '../../components/ui/LanguageToggle';
import FluidBackground from '../../components/ui/FluidBackground';
import PageTransition from '../../components/ui/PageTransition';
import ScrollReveal from '../../components/ui/ScrollReveal';
import TypingText from '../../components/ui/TypingText';
import { useT } from '../../store/i18nStore';
import SoundService from '../../services/SoundService';
import api from '../../config/api';

const FEATURES = [
  {
    icon: 'sparkles',
    title: 'Pulse',
    tag: 'Discovery',
    desc: 'Smart student matching powered by aura chemistry, branch, class & shared interests.',
    grad: ['#8B5CF6', '#EC4899'],
    highlights: [
      'Sub-millisecond Aura Chemistry & intent scoring',
      'Smart filtering by campus, branch, year & shared interests',
      'Instant Mutual Spark notifications & zero spam',
    ],
  },
  {
    icon: 'megaphone',
    title: 'Echo Wall',
    tag: 'Anonymous',
    desc: 'Post inside your own college, hype trending hashtags, and stay protected with real-time safety filters.',
    grad: ['#EC4899', '#F43F5E'],
    highlights: [
      'Only students of each campus can post on their own wall',
      'Other campuses can view, hype & react without cluttering',
      'Trie + regex abuse shield keeps campus culture positive',
    ],
  },
  {
    icon: 'images',
    title: 'Vibes',
    tag: 'Media',
    desc: 'Clean, ad-free campus photo & video gallery right inside your profile with granular privacy controls.',
    grad: ['#34D399', '#059669'],
    highlights: [
      'Upload crisp photos & short campus clips right on your profile',
      'Choose Public or Followers & Friends visibility per post',
      'Delete, react, comment & mention classmates effortlessly',
    ],
  },
  {
    icon: 'compass',
    title: 'Orbit',
    tag: 'Live Map',
    desc: 'OpenStreetMap radar & privacy-first hangout pings that notify only nearby classmates.',
    grad: ['#38BDF8', '#0284C7'],
    highlights: [
      'Real interactive campus map powered by OpenStreetMap',
      'Drop live hangout pings without broadcasting exact GPS',
      'One-tap Ghost Mode keeps your radar presence private anytime',
    ],
  },
  {
    icon: 'chatbubbles',
    title: 'Whispers',
    tag: 'Encrypted',
    desc: 'Real-time Socket.IO messaging with @mentions, typing indicators & persisted read receipts.',
    grad: ['#A78BFA', '#6D28D9'],
    highlights: [
      'Real-time encrypted messaging with push alerts on mobile',
      'Smart @handle autocomplete right inside your chat composer',
      'Typing indicators, read receipts & instant message delivery',
    ],
  },
  {
    icon: 'library',
    title: 'Campus Catalog',
    tag: 'Directory',
    desc: 'Instantly find your classmates, gang & college groups organized by enrollment ID.',
    grad: ['#F472B6', '#BE185D'],
    highlights: [
      'Organized automatically by college, branch, class & gang',
      'Connect with classmates using enrollment ID tags',
      'Search across campuses with instant faceted filters',
    ],
  },
];

const PREVIEW_SLIDES = [
  {
    key: 'afterglow',
    ringLabel: 'Afterglow',
    icon: 'moon',
    grad: ['#A78BFA', '#6D28D9'],
    title: 'Afterglow • Echo Wall',
    meta: 'Your college only • Anonymous option',
    tag: '#CampusFeed',
    body: 'Post appreciation, campus updates, or anonymous thoughts exclusively to your own university. Other colleges can react and hype without posting.',
    cta: 'Open Echo Wall',
    reactions: ['🔥 42', '💜 19', '💬 8'],
  },
  {
    key: 'orbit',
    ringLabel: 'Orbit',
    icon: 'compass',
    grad: ['#38BDF8', '#0284C7'],
    title: 'Orbit • Live Hangouts',
    meta: 'Interactive map • Ghost Mode built in',
    tag: '#MeetNearby',
    body: 'See classmates hosting study groups, coffee runs, or club meetups nearby on a live map — hide your location anytime with one tap.',
    cta: 'Explore Orbit Map',
    reactions: ['☕ 14', '📍 6', '👋 11'],
  },
  {
    key: 'veil',
    ringLabel: 'Veil Date',
    icon: 'heart',
    grad: ['#FB7185', '#E11D48'],
    title: 'Veil Date • Blind Match',
    meta: 'Mutual opt-in • Safe midpoint spots',
    tag: '#AuraMatch',
    body: 'Matches students by real shared interests, schedule overlap, and campus intent. Profiles stay veiled until both students confirm.',
    cta: 'Try Veil Date',
    reactions: ['💗 28', '✨ 16', '🔐 9'],
  },
  {
    key: 'spark',
    ringLabel: 'Spark',
    icon: 'videocam',
    grad: ['#C084FC', '#8B5CF6'],
    title: 'Spark Live • Voice & Video',
    meta: 'Real-time calls • Zero public phone numbers',
    tag: '#LiveTalk',
    body: 'Meet verified classmates face-to-face or voice-only through instant peer-to-peer matching — end or skip anytime with one tap.',
    cta: 'Join Spark Live',
    reactions: ['🎙️ 21', '⚡ 13', '🙌 7'],
  },
  {
    key: 'vibes',
    ringLabel: 'Vibes',
    icon: 'images',
    grad: ['#34D399', '#059669'],
    title: 'Vibes • Media Gallery',
    meta: 'Clean, ad-free profile grid',
    tag: '#CampusLife',
    body: 'Share photos & short Flicks with full visibility control — public, friends-only, or private.',
    cta: 'Share a Vibe',
    reactions: ['📸 57', '💚 24', '💬 12'],
  },
  {
    key: 'whispers',
    ringLabel: 'Whispers',
    icon: 'chatbubbles',
    grad: ['#8B5CF6', '#6D28D9'],
    title: 'Whispers • Encrypted Chat',
    meta: 'Real-time Socket.IO • Read receipts',
    tag: '#Private',
    body: 'Instant campus messaging with @mentions, typing indicators, and private message encryption.',
    cta: 'Open Whispers',
    reactions: ['💬 39', '🔒 18', '⚡ 12'],
  },
];

const STEPS = [
  {
    num: '01',
    icon: 'mail-open-outline',
    title: 'Verify Your Campus Email',
    desc: 'Create an account with your university or college email worldwide and set a strong password for instant logins.',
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

const MOBILE_ONBOARDING_STEPS = [
  {
    key: 'welcome',
    badge: 'FLAYRA CAMPUS',
    icon: 'flame',
    grad: ['#8B5CF6', '#EC4899', '#F43F5E'],
    title: 'Your entire campus,\nreimagined for real life.',
    subtitle: 'Built for university & college students worldwide.',
    pills: ['Global Campuses', 'Fast & Private'],
  },
  {
    key: 'pulse-echo',
    badge: 'DISCOVER & SHARE',
    icon: 'megaphone',
    grad: ['#EC4899', '#F43F5E'],
    title: 'Meet on Pulse.\nSpeak on Echo Wall.',
    subtitle: 'Match by aura & class, or post anonymously inside your own college with smart safety filters.',
    pills: ['Aura Chemistry', 'Anonymous Wall', '#Hashtags'],
  },
  {
    key: 'orbit-veil',
    badge: 'LIVE CAMPUS',
    icon: 'compass',
    grad: ['#38BDF8', '#0284C7'],
    title: 'Find hangouts on Orbit.\nSpark on Veil Date.',
    subtitle: 'Privacy-first nearby hangout radar and mutual blind-date meetups with zero clutter.',
    pills: ['Orbit Map', 'Veil Date', 'Spark Live'],
  },
  {
    key: 'whispers-vibes',
    badge: 'CONNECT & CHAT',
    icon: 'chatbubbles',
    grad: ['#A78BFA', '#6D28D9'],
    title: 'Whispers, Vibes\n& your Campus Catalog.',
    subtitle: 'Real-time encrypted chats, clean photo/video grids, and instant access to your class & gang.',
    pills: ['Encrypted Chat', 'Vibes Grid', 'Catalog'],
  },
];

// Reads EXPO_PUBLIC_APK_URL so you can point directly to an .apk file (e.g. GitHub Release or EAS artifact URL)
const ANDROID_APK_URL =
  process.env.EXPO_PUBLIC_APK_URL ||
  'https://expo.dev/accounts/karthikss-team/projects/flayra/builds/9fd3962c-dcf5-425d-9587-6e43f56ff612';

const triggerApkDownload = () => {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const a = document.createElement('a');
    a.href = ANDROID_APK_URL;
    a.setAttribute('download', 'Flayra.apk');
    a.rel = 'noopener noreferrer';
    if (!ANDROID_APK_URL.toLowerCase().endsWith('.apk')) {
      a.target = '_blank';
    }
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }
  Linking.openURL(ANDROID_APK_URL);
};

const RELATION_OPTIONS = [
  'Best Friend',
  'Friend',
  'Classmate',
  'Girlfriend',
  'Boyfriend',
  'Crush',
  'Senior',
  'Junior',
  'Other',
];

const INVITE_TAGLINES = [
  'Your campus already has a pulse — jump in before the weekend drops.',
  'Unlock anonymous Echo Wall thoughts, real-time hangouts & private Whispers.',
  'One private network built exclusively for your verified college circle.',
  'Meet your classmates, find your gang, and see what everyone is vibing to.',
  'Claim your unique Flayra handle and join the conversation right now.',
];

export default function LandingScreen({ navigation, route }) {
  const { isDark, colors } = useAppTheme();
  const { t } = useT();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 920;
  const isCompact = width < 480;
  const isShortPhone = height < 720;
  const topInset = Platform.OS === 'web' ? 14 : Math.max(insets.top, 28) + 8;
  const bottomInset = Platform.OS === 'web' ? 56 : Math.max(insets.bottom, 20) + 32;

  // Light/Dark Apple-style glossy glass tokens
  const glassBg = isDark ? 'rgba(22, 17, 38, 0.72)' : 'rgba(255, 255, 255, 0.84)';
  const glassBorder = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(109, 40, 217, 0.16)';
  const innerCardBg = isDark ? 'rgba(13, 11, 20, 0.82)' : 'rgba(250, 249, 254, 0.96)';

  const [inviteInfo, setInviteInfo] = useState(null);
  const [selectedRelation, setSelectedRelation] = useState('');
  const [expandedFeature, setExpandedFeature] = useState(null);
  const [inviteLine] = useState(
    () => INVITE_TAGLINES[Math.floor(Math.random() * INVITE_TAGLINES.length)]
  );

  useEffect(() => {
    let ref = route?.params?.ref || '';
    let name = route?.params?.name || '';
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      ref = ref || sp.get('ref') || '';
      name = name || sp.get('name') || '';
    }
    if (ref) {
      // Strictly sanitize invite name so merged share text never pollutes the greeting
      const safeRef = String(ref).trim().split(/[\s\n\r]/)[0].slice(0, 32);
      const rawName = decodeURIComponent(String(name || safeRef)).trim();
      const firstWord = rawName.split(/[\s\n\r]+/)[0].replace(/[^\p{L}\p{N}._-]/gu, '').slice(0, 20);
      setInviteInfo({ handle: safeRef, name: firstWord || safeRef });
    }
  }, [route?.params?.ref, route?.params?.name]);

  const openSignUp = () =>
    navigation.navigate('Login', {
      initialMode: 'signup',
      ...(inviteInfo
        ? {
            invitedByHandle: inviteInfo.handle,
            invitedByName: inviteInfo.name,
            invitedRelation: selectedRelation,
          }
        : {}),
    });
  const openSignIn = () => navigation.navigate('Login', { initialMode: 'login' });

  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [likedReactions, setLikedReactions] = useState({});
  const [mobileStep, setMobileStep] = useState(0);
  const mobilePagerRef = useRef(null);
  const goToMobileStep = (idx) => {
    const clamped = Math.max(0, Math.min(idx, MOBILE_ONBOARDING_STEPS.length - 1));
    setMobileStep(clamped);
    mobilePagerRef.current?.scrollTo({ x: clamped * width, animated: true });
  };
  const [scrollProgress, setScrollProgress] = useState(0);
  const [liveStats, setLiveStats] = useState({ users: 0, campuses: 0, wallPosts: 0 });

  useEffect(() => {
    api
      .get('/stats/public')
      .then((res) => {
        if (res.data) setLiveStats(res.data);
      })
      .catch(() => {});
  }, []);

  const handleScroll = (e) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const total = Math.max(contentSize.height - layoutMeasurement.height, 1);
    setScrollProgress(Math.min(Math.max(contentOffset.y / total, 0), 1));
  };

  const isMobileFlow = Platform.OS !== 'web' || width < 760;

  useEffect(() => {
    if (paused || isMobileFlow) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % PREVIEW_SLIDES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [paused, isMobileFlow]);

  const currentSlide = PREVIEW_SLIDES[activeSlide];
  const handleSelectSlide = (idx) => {
    setActiveSlide(idx);
    setPaused(true);
  };
  const handleStepSlide = (delta) => {
    setActiveSlide((prev) => (prev + delta + PREVIEW_SLIDES.length) % PREVIEW_SLIDES.length);
    setPaused(true);
  };
  const toggleReaction = (key) => {
    setLikedReactions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Native / Mobile Step-by-Step Onboarding Flow (responsive for all phone ratios!)
  if (isMobileFlow) {
    const step = MOBILE_ONBOARDING_STEPS[mobileStep];
    const isLast = mobileStep === MOBILE_ONBOARDING_STEPS.length - 1;
    const mobileTop = Platform.OS === 'web' ? 14 : Math.max(insets.top, 24) + 8;
    const mobileBottom = Platform.OS === 'web' ? 20 : Math.max(insets.bottom, 16) + 14;
    const orbOuterSize = isShortPhone ? 104 : 124;
    const orbInnerSize = isShortPhone ? 84 : 100;
    const orbIconSize = isShortPhone ? 40 : 46;

    return (
      <FluidBackground variant="royal">
        <View style={[styles.mobileRoot, { paddingTop: mobileTop, paddingBottom: mobileBottom }]}>
          {/* Clean Top Bar */}
          <View style={styles.mobileHeader}>
            <View style={styles.brandRow}>
              {mobileStep > 0 ? (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => { SoundService.playTap(); goToMobileStep(mobileStep - 1); }}
                  accessibilityLabel="Previous step"
                  style={[styles.mobileTopBackBtn, { borderColor: glassBorder, backgroundColor: glassBg }]}
                >
                  <Icon name="arrow-back" size={18} color={colors.textPrimary} />
                </TouchableOpacity>
              ) : (
                <LinearGradient colors={['#8B5CF6', '#F43F5E']} style={styles.mobileLogoMark}>
                  <Icon name="flame" size={18} color="#FFFFFF" />
                </LinearGradient>
              )}
              <Text style={[styles.mobileBrandText, { color: colors.textPrimary }]}>FLAYRA</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ThemeToggle compact />
              {!isLast && (
                <Pressable
                  onPress={() => { SoundService.playTap(); openSignIn(); }}
                  style={[styles.skipPill, { borderColor: glassBorder, backgroundColor: glassBg }]}
                >
                  <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip</Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Compact Personalized Invite Banner on Mobile */}
          {inviteInfo && (
            <View
              style={{
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#8B5CF6',
                backgroundColor: isDark ? 'rgba(139, 92, 246, 0.16)' : 'rgba(139, 92, 246, 0.08)',
                paddingHorizontal: 14,
                paddingVertical: 10,
                marginTop: 10,
                gap: 6,
              }}
            >
              <Text style={{ color: colors.textPrimary, fontSize: 13, fontWeight: '800' }} numberOfLines={1}>
                ✨ Invited by {inviteInfo.name}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {RELATION_OPTIONS.slice(0, 6).map((rel) => {
                  const active = selectedRelation === rel;
                  return (
                    <Pressable
                      key={rel}
                      onPress={() => setSelectedRelation(active ? '' : rel)}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        borderRadius: 999,
                        borderWidth: 1,
                        borderColor: active ? '#F43F5E' : glassBorder,
                        backgroundColor: active ? '#F43F5E' : glassBg,
                      }}
                    >
                      <Text style={{ color: active ? '#FFFFFF' : colors.textPrimary, fontSize: 11, fontWeight: '700' }}>
                        {rel}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {/* Swipeable Step Content (supports real finger/touch swiping!) */}
          <ScrollView
            ref={mobilePagerRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            bounces
            decelerationRate="fast"
            scrollEventThrottle={16}
            onMomentumScrollEnd={(e) => {
              const page = Math.round(e.nativeEvent.contentOffset.x / Math.max(width, 1));
              const clamped = Math.max(0, Math.min(page, MOBILE_ONBOARDING_STEPS.length - 1));
              if (clamped !== mobileStep) {
                setMobileStep(clamped);
              }
            }}
            style={{ flex: 1, marginHorizontal: -22 }}
            contentContainerStyle={{ alignItems: 'center' }}
          >
            {MOBILE_ONBOARDING_STEPS.map((s) => (
              <View
                key={s.key}
                style={{
                  width,
                  paddingHorizontal: 22,
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingVertical: isShortPhone ? 8 : 16,
                }}
              >
                <View style={[styles.mobileStepCardWrap, { gap: isShortPhone ? 10 : 14 }]}>
                  <View
                    style={[
                      styles.mobileOrbHalo,
                      {
                        width: orbOuterSize + 10,
                        height: orbOuterSize + 10,
                        borderRadius: (orbOuterSize + 10) / 2,
                        borderColor: `${s.grad[0]}38`,
                        backgroundColor: isDark ? `${s.grad[0]}12` : `${s.grad[0]}0D`,
                        marginBottom: isShortPhone ? 8 : 14,
                      },
                    ]}
                  >
                    <View
                      style={{
                        width: orbInnerSize + 12,
                        height: orbInnerSize + 12,
                        borderRadius: (orbInnerSize + 12) / 2,
                        borderWidth: 1,
                        borderColor: `${s.grad[0]}55`,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <LinearGradient
                        colors={s.grad}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={[
                          styles.mobileOrb,
                          {
                            width: orbInnerSize,
                            height: orbInnerSize,
                            borderRadius: orbInnerSize / 2,
                          },
                        ]}
                      >
                        <Icon name={s.icon} size={orbIconSize} color="#FFFFFF" />
                      </LinearGradient>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.mobileBadge,
                      {
                        borderColor: `${s.grad[0]}55`,
                        backgroundColor: isDark ? 'rgba(139, 92, 246, 0.14)' : 'rgba(139, 92, 246, 0.08)',
                      },
                    ]}
                  >
                    <Text style={[styles.mobileBadgeText, { color: isDark ? '#DDD6FE' : '#5B21B6' }]}>
                      {s.badge}
                    </Text>
                  </View>

                  {s.key === 'welcome' ? (
                    <TypingText
                      segments={[
                        { text: 'Your entire campus,\n', color: colors.textPrimary },
                        { text: 'reimagined\n', color: isDark ? '#A855F7' : '#7C3AED' },
                        { text: 'for real life.', color: '#F43F5E' },
                      ]}
                      speed={62}
                      cursorColor="#F43F5E"
                      style={[
                        styles.mobileTitle,
                        {
                          color: colors.textPrimary,
                          fontSize: isShortPhone ? 25 : 29,
                          lineHeight: isShortPhone ? 31 : 35,
                          minHeight: isShortPhone ? 96 : 108,
                        },
                      ]}
                    />
                  ) : (
                    <Text
                      style={[
                        styles.mobileTitle,
                        {
                          color: colors.textPrimary,
                          fontSize: isShortPhone ? 26 : 30,
                          lineHeight: isShortPhone ? 32 : 36,
                        },
                      ]}
                    >
                      {s.title}
                    </Text>
                  )}
                  <Text
                    style={[
                      styles.mobileSubtitle,
                      { color: colors.textSecondary, fontSize: isShortPhone ? 13 : 15, lineHeight: isShortPhone ? 20 : 22 },
                    ]}
                  >
                    {s.subtitle}
                  </Text>

                  <View style={styles.mobilePillsRow}>
                    {s.pills.map((pill) => (
                      <View
                        key={pill}
                        style={[
                          styles.mobileFeaturePill,
                          {
                            backgroundColor: glassBg,
                            borderColor: glassBorder,
                          },
                        ]}
                      >
                        <Text style={[styles.mobileFeaturePillText, { color: colors.textPrimary }]}>
                          {pill}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Bottom Progress, Step Controls & Direct APK Download (web mobile) */}
          <View style={[styles.mobileFooter, { gap: isShortPhone ? 12 : 14 }]}>
            <View style={styles.dotsRow}>
              {MOBILE_ONBOARDING_STEPS.map((s, idx) => {
                const active = idx === mobileStep;
                return (
                  <Pressable
                    key={s.key}
                    onPress={() => { SoundService.playTap(); goToMobileStep(idx); }}
                    style={[
                      styles.mobileDot,
                      {
                        width: active ? 26 : 8,
                        backgroundColor: active ? step.grad[0] : 'rgba(139, 92, 246, 0.28)',
                      },
                    ]}
                  />
                );
              })}
            </View>

            {!isLast ? (
              <View key="onboarding-nav-row" style={styles.mobileBtnRow}>
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={() => { SoundService.playTap(); goToMobileStep(mobileStep + 1); }}
                  style={styles.mobileSolidCtaFlex}
                >
                  <Text style={styles.mobileContinueText}>Continue</Text>
                  <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ) : (
              <View key="onboarding-final-ctas" style={{ width: '100%', gap: 10 }}>
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={() => { SoundService.playTap(); openSignUp(); }}
                  style={styles.mobileSolidCtaFull}
                >
                  <Text style={styles.mobileContinueText}>{t('createAccount') || 'Create Account'}</Text>
                  <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => { SoundService.playTap(); openSignIn(); }}
                  style={[
                    styles.mobileSignInBtn,
                    {
                      borderColor: glassBorder,
                      backgroundColor: glassBg,
                    },
                  ]}
                >
                  <Text style={[styles.mobileSignInText, { color: colors.textPrimary }]}>
                    {t('haveAccount') || 'I Have an Account'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Direct APK Download Button for Mobile Web Visitors */}
            {Platform.OS === 'web' && (
              <Pressable
                onPress={() => { SoundService.playTap(); triggerApkDownload(); }}
                style={({ pressed }) => [
                  {
                    height: 44,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: isDark ? 'rgba(52, 211, 153, 0.5)' : 'rgba(5, 150, 105, 0.45)',
                    backgroundColor: isDark ? 'rgba(16, 185, 129, 0.14)' : 'rgba(16, 185, 129, 0.10)',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Icon name="download-outline" size={16} color={isDark ? '#6EE7B7' : '#047857'} />
                <Text style={{ color: isDark ? '#6EE7B7' : '#047857', fontSize: 13, fontWeight: '800' }}>
                  {t('downloadApk')} (Android)
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </FluidBackground>
    );
  }

  return (
    <FluidBackground variant="royal">
      {/* Top Scroll-Progress Indicator Bar */}
      <View
        pointerEvents="none"
        style={{
          position: Platform.OS === 'web' ? 'fixed' : 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          zIndex: 200,
          backgroundColor: 'transparent',
        }}
      >
        <LinearGradient
          colors={['#8B5CF6', '#EC4899', '#F43F5E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ height: 3, width: `${Math.round(scrollProgress * 100)}%` }}
        />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 0 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Floating Frosted Pill Header (ramp / loopsii inspired) */}
        <View
          style={{
            paddingTop: Math.max(topInset, 12),
            paddingHorizontal: isCompact ? 12 : 20,
            paddingBottom: 6,
            zIndex: 100,
          }}
        >
          <View
            style={[
              styles.floatingPillNav,
              {
                borderColor: glassBorder,
                backgroundColor: isDark ? 'rgba(18, 14, 30, 0.84)' : 'rgba(255, 255, 255, 0.90)',
              },
              Platform.OS === 'web' && {
                backdropFilter: 'blur(20px)',
                boxShadow: isDark
                  ? '0 14px 40px rgba(0,0,0,0.42), 0 0 0 1px rgba(139,92,246,0.14)'
                  : '0 12px 32px rgba(91,33,182,0.09)',
              },
            ]}
          >
            <View style={styles.brandRow}>
              <LinearGradient
                colors={['#8B5CF6', '#F43F5E']}
                style={[styles.brandIcon, isCompact && { width: 32, height: 32, borderRadius: 10 }]}
              >
                <Icon name="flame" size={isCompact ? 17 : 19} color="#FFFFFF" />
              </LinearGradient>
              <View style={{ marginLeft: isCompact ? 8 : 10 }}>
                <Text style={[styles.brandName, { color: colors.textPrimary }, isCompact && { fontSize: 15, letterSpacing: 1.6 }]}>
                  FLAYRA
                </Text>
                {!isCompact && (
                  <Text style={[styles.brandTag, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
                    CAMPUS NETWORK
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.navActions}>
              <ThemeToggle compact={!isWide} />
              <Pressable
                onPress={openSignIn}
                style={({ hovered, pressed }) => [
                  styles.navGhostBtn,
                  isCompact && { paddingHorizontal: 12, paddingVertical: 7 },
                  {
                    borderColor: glassBorder,
                    backgroundColor: hovered
                      ? (isDark ? 'rgba(139, 92, 246, 0.22)' : 'rgba(109, 40, 217, 0.08)')
                      : 'transparent',
                    opacity: pressed ? 0.85 : 1,
                  },
                  Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 180ms ease' },
                ]}
              >
                <Text style={[styles.navGhostText, { color: colors.textPrimary }]}>{t('signIn')}</Text>
              </Pressable>
              {isWide && (
                <Pressable
                  onPress={openSignUp}
                  style={({ hovered, pressed }) => [
                    styles.navSolidBtn,
                    { transform: [{ scale: pressed ? 0.96 : hovered ? 1.04 : 1 }] },
                    Platform.OS === 'web' && { cursor: 'pointer', transition: 'transform 180ms ease' },
                  ]}
                >
                  <LinearGradient
                    colors={['#8B5CF6', '#F43F5E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.navSolidGrad}
                  >
                    <Text style={styles.navSolidText}>{t('joinCampus')}</Text>
                  </LinearGradient>
                </Pressable>
              )}
            </View>
          </View>
        </View>

        {/* Personalized Invite Banner (when opened via ?ref=...&name=...) */}
        {inviteInfo && (
          <View
            style={{
              width: '100%',
              maxWidth: 1140,
              alignSelf: 'center',
              paddingHorizontal: 20,
              marginTop: 22,
            }}
          >
            <View
              style={{
                borderRadius: 20,
                borderWidth: 1,
                borderColor: '#8B5CF6',
                backgroundColor: isDark ? 'rgba(139, 92, 246, 0.16)' : 'rgba(139, 92, 246, 0.08)',
                padding: 18,
                gap: 10,
              }}
            >
              <Text style={{ color: colors.textPrimary, fontSize: 16, fontWeight: '900' }}>
                ✨ You were invited to Flayra by {inviteInfo.name}
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 13, lineHeight: 20 }}>
                {inviteLine}
              </Text>
              <Text style={{ color: isDark ? '#C4B5FD' : '#6D28D9', fontSize: 12, fontWeight: '800', marginTop: 2 }}>
                Who is {inviteInfo.name} to you? (Saved privately on your account — they will never see this)
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {RELATION_OPTIONS.map((rel) => {
                  const active = selectedRelation === rel;
                  return (
                    <Pressable
                      key={rel}
                      onPress={() => setSelectedRelation(active ? '' : rel)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 999,
                        borderWidth: 1,
                        borderColor: active ? '#F43F5E' : glassBorder,
                        backgroundColor: active ? '#F43F5E' : glassBg,
                      }}
                    >
                      <Text style={{ color: active ? '#FFFFFF' : colors.textPrimary, fontSize: 12, fontWeight: '700' }}>
                        {rel}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* Hero Section with continuous bidirectional scroll-depth tracking */}
        <PageTransition delay={0} distance={14} duration={260} style={[styles.section, isCompact && { marginTop: 28, paddingHorizontal: 16 }]}>
          <View
            style={[
              styles.heroGrid,
              isWide && styles.heroGridWide,
              Platform.OS === 'web' && {
                transform: [
                  { translateY: scrollProgress * -18 },
                  { scale: 1 - Math.min(scrollProgress, 0.35) * 0.04 },
                ],
                opacity: 1 - Math.min(scrollProgress, 0.6) * 0.25,
                transition: 'transform 80ms linear, opacity 80ms linear',
                willChange: 'transform, opacity',
              },
            ]}
          >
            <View style={[styles.heroLeft, isWide && { flex: 1.08 }]}>
              <TypingText
                segments={[
                  { text: 'Your entire campus,\n', color: colors.textPrimary },
                  { text: 'reimagined\n', color: isDark ? '#A855F7' : '#7C3AED' },
                  { text: 'for real life.', color: '#F43F5E' },
                ]}
                speed={62}
                cursorColor="#F43F5E"
                style={[
                  styles.heroTitle,
                  {
                    color: colors.textPrimary,
                    fontSize: isWide ? 56 : 38,
                    lineHeight: isWide ? 62 : 44,
                    minHeight: isWide ? 188 : 134,
                  },
                ]}
              />

              <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
                {t('heroSub')}
              </Text>

              <View style={styles.ctaRow}>
                <Pressable
                  onPress={() => { SoundService.playTap(); openSignUp(); }}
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
                    <Text style={styles.primaryCtaText}>{t('createAccount')}</Text>
                    <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                  </LinearGradient>
                </Pressable>

                <Pressable
                  onPress={() => { SoundService.playTap(); openSignIn(); }}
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
                    {t('haveAccount')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => { SoundService.playTap(); triggerApkDownload(); }}
                  style={({ hovered, pressed }) => [
                    styles.secondaryCta,
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 7,
                      borderColor: hovered ? '#34D399' : '#10B98166',
                      backgroundColor: hovered
                        ? 'rgba(16, 185, 129, 0.22)'
                        : isDark
                          ? 'rgba(16, 185, 129, 0.12)'
                          : 'rgba(16, 185, 129, 0.08)',
                      transform: [{ translateY: pressed ? 0 : hovered ? -2 : 0 }],
                      opacity: pressed ? 0.85 : 1,
                    },
                    Platform.OS === 'web' && {
                      cursor: 'pointer',
                      transition: 'all 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                    },
                  ]}
                >
                  <Icon name="download-outline" size={16} color={isDark ? '#6EE7B7' : '#047857'} />
                  <Text style={[styles.secondaryCtaText, { color: isDark ? '#6EE7B7' : '#047857', fontSize: 14 }]}>
                    {t('downloadApk')}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.statsRow}>
                {[
                  { label: t('statUsers'), value: liveStats.users > 0 ? `${liveStats.users}+` : 'Live' },
                  { label: t('statCampuses'), value: liveStats.campuses > 0 ? `${liveStats.campuses}+` : 'Global' },
                  { label: t('statPosts'), value: liveStats.wallPosts > 0 ? `${liveStats.wallPosts}+` : 'Active' },
                ].map((stat) => (
                  <View key={stat.label} style={styles.statItem}>
                    <Text style={[styles.statValue, { color: colors.textPrimary }]}>{stat.value}</Text>
                    <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Interactive Electric Violet & Rose Mist Auto-Cycling Feature Preview */}
            <View style={[styles.heroRight, isWide && { flex: 1 }]}>
              <MotiView
                from={{ opacity: 0, translateY: 16 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'timing', duration: 420 }}
                onMouseEnter={Platform.OS === 'web' ? () => setPaused(true) : undefined}
                onMouseLeave={Platform.OS === 'web' ? () => setPaused(false) : undefined}
                style={[styles.mockupShell, { borderColor: glassBorder, backgroundColor: glassBg }]}
              >
                {/* Mockup window top chrome (clean — no URL badge!) */}
                <View style={styles.mockupTopBar}>
                  <View style={styles.windowDots}>
                    <View style={[styles.wDot, { backgroundColor: '#F43F5E' }]} />
                    <View style={[styles.wDot, { backgroundColor: '#8B5CF6' }]} />
                    <View style={[styles.wDot, { backgroundColor: '#38BDF8' }]} />
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <Pressable
                      onPress={() => { SoundService.playTap(); handleStepSlide(-1); }}
                      accessibilityLabel="Previous feature"
                      style={[styles.carouselArrow, { borderColor: glassBorder, backgroundColor: innerCardBg }]}
                    >
                      <Icon name="chevron-back" size={13} color={colors.textSecondary} />
                    </Pressable>
                    <Pressable
                      onPress={() => { SoundService.playTap(); handleStepSlide(1); }}
                      accessibilityLabel="Next feature"
                      style={[styles.carouselArrow, { borderColor: glassBorder, backgroundColor: innerCardBg }]}
                    >
                      <Icon name="chevron-forward" size={13} color={colors.textSecondary} />
                    </Pressable>
                  </View>
                </View>

                {/* Interactive Glowing Mode Rings (tap to jump to any feature) */}
                <View style={styles.mockRingsRow}>
                  {PREVIEW_SLIDES.map((r, idx) => {
                    const isActive = idx === activeSlide;
                    return (
                      <Pressable
                        key={r.key}
                        onPress={() => handleSelectSlide(idx)}
                        style={({ hovered }) => [
                          styles.mockRingItem,
                          {
                            transform: [{ translateY: isActive || hovered ? -3 : 0 }, { scale: isActive ? 1.07 : 1 }],
                            opacity: isActive ? 1 : 0.72,
                          },
                          Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 180ms ease' },
                        ]}
                      >
                        <LinearGradient colors={r.grad} style={[styles.mockRingOuter, isActive && { padding: 3 }]}>
                          <View style={[styles.mockRingInner, { backgroundColor: innerCardBg }]}>
                            <Icon name={r.icon} size={14} color={r.grad[0]} />
                          </View>
                        </LinearGradient>
                        <Text
                          style={[
                            styles.mockRingLabel,
                            {
                              color: isActive ? colors.textPrimary : colors.textMuted,
                              fontWeight: isActive ? '800' : '600',
                            },
                          ]}
                        >
                          {r.ringLabel}
                        </Text>
                        <View
                          style={[
                            styles.ringActiveBar,
                            { backgroundColor: isActive ? r.grad[0] : 'transparent' },
                          ]}
                        />
                      </Pressable>
                    );
                  })}
                </View>

                {/* Auto-advancing Animated Feature Card (tap card to launch signup for that feature) */}
                <Pressable
                  onPress={openSignUp}
                  style={({ hovered }) => [
                    styles.mockCard,
                    {
                      backgroundColor: innerCardBg,
                      borderColor: hovered ? currentSlide.grad[0] : glassBorder,
                    },
                    Platform.OS === 'web' && { cursor: 'pointer', transition: 'border-color 180ms ease' },
                  ]}
                >
                  <MotiView
                    key={currentSlide.key}
                    from={{ opacity: 0, translateX: 12 }}
                    animate={{ opacity: 1, translateX: 0 }}
                    transition={{ type: 'timing', duration: 280 }}
                    style={{ gap: 10 }}
                  >
                    <View style={styles.mockCardHeader}>
                      <LinearGradient colors={currentSlide.grad} style={styles.mockAvatar}>
                        <Icon name={currentSlide.icon} size={13} color="#FFFFFF" />
                      </LinearGradient>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.mockCardTitle, { color: colors.textPrimary }]}>{currentSlide.title}</Text>
                        <Text style={[styles.mockCardMeta, { color: colors.textMuted }]}>{currentSlide.meta}</Text>
                      </View>
                      <View
                        style={[
                          styles.hashPill,
                          {
                            backgroundColor: isDark ? 'rgba(139, 92, 246, 0.24)' : 'rgba(109, 40, 217, 0.12)',
                            borderWidth: 1,
                            borderColor: isDark ? 'rgba(167, 139, 250, 0.35)' : 'rgba(109, 40, 217, 0.24)',
                          },
                        ]}
                      >
                        <Text style={[styles.hashPillText, { color: isDark ? '#DDD6FE' : '#5B21B6' }]}>
                          {currentSlide.tag}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.mockCardBody, { color: colors.textSecondary }]}>
                      {currentSlide.body}
                    </Text>
                    <View style={styles.mockFooterRow}>
                      <View style={styles.mockReactions}>
                        {currentSlide.reactions.map((rx) => {
                          const rxKey = `${currentSlide.key}-${rx}`;
                          const liked = !!likedReactions[rxKey];
                          const match = rx.match(/^(.*?)(\d+)$/);
                          const emojiPart = match ? match[1] : rx;
                          const baseNum = match ? parseInt(match[2], 10) : null;
                          const displayRx = baseNum !== null ? `${emojiPart}${baseNum + (liked ? 1 : 0)}` : rx;
                          return (
                            <Pressable
                              key={rxKey}
                              onPress={(e) => {
                                e?.stopPropagation?.();
                                SoundService.playTap();
                                toggleReaction(rxKey);
                              }}
                              style={({ hovered }) => [
                                styles.reactionChip,
                                {
                                  backgroundColor: liked
                                    ? (isDark ? 'rgba(139, 92, 246, 0.34)' : 'rgba(109, 40, 217, 0.16)')
                                    : (isDark ? 'rgba(244, 63, 94, 0.14)' : 'rgba(225, 29, 72, 0.08)'),
                                  borderWidth: 1,
                                  borderColor: liked
                                    ? '#8B5CF6'
                                    : isDark ? 'rgba(244, 63, 94, 0.28)' : 'rgba(225, 29, 72, 0.20)',
                                  transform: [{ scale: hovered ? 1.07 : 1 }],
                                },
                                Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 180ms cubic-bezier(0.22, 1, 0.36, 1)' },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.reactionText,
                                  { color: liked ? (isDark ? '#FFFFFF' : '#5B21B6') : (isDark ? '#FDA4AF' : '#BE123C') },
                                ]}
                              >
                                {displayRx}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                      <View style={styles.tryFeatureLink}>
                        <Text style={[styles.tryFeatureText, { color: currentSlide.grad[0] }]}>
                          {currentSlide.cta} →
                        </Text>
                      </View>
                    </View>
                  </MotiView>
                </Pressable>

                {/* Slide progress dots */}
                <View style={styles.dotsRow}>
                  {PREVIEW_SLIDES.map((s, idx) => {
                    const active = idx === activeSlide;
                    return (
                      <Pressable
                        key={s.key}
                        onPress={() => handleSelectSlide(idx)}
                        style={[
                          styles.dot,
                          {
                            width: active ? 22 : 7,
                            backgroundColor: active ? s.grad[0] : 'rgba(139, 92, 246, 0.28)',
                          },
                          Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 200ms ease' },
                        ]}
                      />
                    );
                  })}
                </View>
              </MotiView>
            </View>
          </View>
        </PageTransition>

        {/* Bento Feature Grid — balanced 3x2 on desktop with smooth scroll reveal */}
        <ScrollReveal delay={40} distance={26} duration={540} style={styles.section}>
          <Text style={[styles.sectionEyebrow, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
            {t('featuresEyebrow')}
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t('featuresTitle')}
          </Text>
          <View style={styles.featureGrid}>
            {FEATURES.map((f, idx) => (
              <ScrollReveal
                key={f.title}
                delay={idx * 70}
                distance={24}
                duration={520}
                style={{ width: isWide ? '31.5%' : width >= 600 ? '48%' : '100%' }}
              >
                <Pressable
                  onPress={() => {
                    SoundService.playTap();
                    setExpandedFeature(f);
                  }}
                  style={({ hovered }) => [
                    styles.featureCard,
                    {
                      width: '100%',
                      height: '100%',
                      backgroundColor: glassBg,
                      borderColor: hovered ? f.grad[0] : glassBorder,
                      transform: [{ translateY: hovered ? -8 : 0 }, { scale: hovered ? 1.018 : 1 }],
                    },
                    Platform.OS === 'web' && {
                      cursor: 'pointer',
                      transition: 'all 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                      boxShadow: hovered
                        ? `0 22px 44px ${f.grad[0]}35`
                        : '0 8px 24px rgba(0,0,0,0.14)',
                    },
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
              </ScrollReveal>
            ))}
          </View>
        </ScrollReveal>

        {/* Connected Onboarding Timeline (replaces 3 generic boxes!) */}
        <ScrollReveal delay={80} distance={26} duration={540} style={styles.section}>
          <Text style={[styles.sectionEyebrow, { color: isDark ? '#C4B5FD' : '#6D28D9' }]}>
            HOW IT WORKS
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Three steps to your campus circle
          </Text>

          <View style={styles.timelineWrap}>
            {isWide && (
              <LinearGradient
                colors={['#8B5CF6', '#EC4899', '#F43F5E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.timelineRail}
              />
            )}
            <View style={[styles.timelineRow, !isWide && { flexDirection: 'column', gap: 28 }]}>
              {[
                { num: '1', time: '~20 sec', icon: 'mail-open-outline', title: 'Verify Your Campus Email', desc: 'Sign up with your university email worldwide and set a strong unique password.' },
                { num: '2', time: '~30 sec', icon: 'sparkles-outline', title: 'Build Your Aura Profile', desc: 'Choose your branch, class, interests & photo — organize straight into your gang.' },
                { num: '3', time: 'Instant', icon: 'flame-outline', title: 'Meet, Post & Hang Out', desc: 'Explore Pulse, drop anonymous Echo Wall thoughts, share Vibes & chat privately.' },
              ].map((step, idx) => (
                <ScrollReveal
                  key={step.num}
                  delay={idx * 110}
                  distance={22}
                  duration={500}
                  style={{ flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%', alignItems: 'center' }}
                >
                  <LinearGradient
                    colors={idx === 0 ? ['#8B5CF6', '#A855F7'] : idx === 1 ? ['#A855F7', '#EC4899'] : ['#EC4899', '#F43F5E']}
                    style={styles.timelineNode}
                  >
                    <Icon name={step.icon} size={22} color="#FFFFFF" />
                  </LinearGradient>
                  <View
                    style={[
                      styles.timelineTimePill,
                      {
                        backgroundColor: isDark ? 'rgba(139,92,246,0.18)' : 'rgba(139,92,246,0.10)',
                        borderColor: isDark ? 'rgba(167,139,250,0.35)' : 'rgba(109,40,217,0.22)',
                      },
                    ]}
                  >
                    <Text style={{ color: isDark ? '#DDD6FE' : '#5B21B6', fontSize: 11, fontWeight: '800' }}>
                      STEP {step.num} • {step.time}
                    </Text>
                  </View>
                  <Text style={[styles.timelineTitle, { color: colors.textPrimary }]}>{step.title}</Text>
                  <Text style={[styles.timelineDesc, { color: colors.textSecondary }]}>{step.desc}</Text>
                </ScrollReveal>
              ))}
            </View>
          </View>
        </ScrollReveal>

        {/* Open-Canvas Editorial Finale (no heavy rectangle box!) */}
        <ScrollReveal delay={80} distance={24} duration={560} style={styles.openFinale}>
          <Text style={[styles.openFinaleEyebrow, { color: '#F43F5E' }]}>GLOBAL CAMPUS NETWORK</Text>
          <Text style={[styles.openFinaleTitle, { color: colors.textPrimary, fontSize: isWide ? 48 : 34, lineHeight: isWide ? 54 : 40 }]}>
            Built for your campus.{'\n'}
            <Text style={{ color: isDark ? '#A855F7' : '#7C3AED' }}>Ready when you are.</Text>
          </Text>
          <Text style={[styles.openFinaleSub, { color: colors.textSecondary }]}>
            Free for university students worldwide. Verify your email in seconds and step inside.
          </Text>
          <View style={[styles.ctaRow, { justifyContent: 'center' }]}>
            <Pressable
              onPress={openSignUp}
              style={({ hovered, pressed }) => [
                styles.primaryCta,
                { transform: [{ scale: pressed ? 0.97 : hovered ? 1.03 : 1 }] },
                Platform.OS === 'web' && { cursor: 'pointer', transition: 'transform 180ms ease' },
              ]}
            >
              <LinearGradient
                colors={['#8B5CF6', '#EC4899', '#F43F5E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryCtaGrad}
              >
                <Text style={styles.primaryCtaText}>Create Free Account</Text>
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
                Platform.OS === 'web' && { cursor: 'pointer', transition: 'all 180ms ease' },
              ]}
            >
              <Text style={[styles.secondaryCtaText, { color: colors.textPrimary }]}>Sign In</Text>
            </Pressable>
          </View>
        </ScrollReveal>

        {/* Architectural Multi-Column Footer — sits flush at bottom edge */}
        <View
          style={[
            styles.archFooter,
            {
              paddingBottom: Math.max(bottomInset, 28),
              borderTopColor: glassBorder,
              backgroundColor: isDark ? 'rgba(13, 11, 20, 0.86)' : 'rgba(244, 241, 252, 0.86)',
            },
          ]}
        >
          <View style={[styles.archFooterInner, isWide && { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }]}>
            <View style={{ gap: 10, maxWidth: 320 }}>
              <View style={styles.brandRow}>
                <LinearGradient colors={['#8B5CF6', '#F43F5E']} style={[styles.brandIcon, { width: 32, height: 32, borderRadius: 10 }]}>
                  <Icon name="flame" size={17} color="#FFFFFF" />
                </LinearGradient>
                <Text style={[styles.brandName, { color: colors.textPrimary, marginLeft: 10, fontSize: 16 }]}>FLAYRA</Text>
              </View>
              <Text style={{ color: colors.textSecondary, fontSize: 13, lineHeight: 20 }}>
                Privacy-first social discovery built for university students worldwide.
              </Text>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 36 }}>
              <View style={{ gap: 8 }}>
                <Text style={[styles.footerColHeading, { color: colors.textMuted }]}>PLATFORM</Text>
                <Pressable onPress={openSignUp}><Text style={[styles.footerLinkItem, { color: colors.textSecondary }]}>Pulse & Vibes</Text></Pressable>
                <Pressable onPress={openSignUp}><Text style={[styles.footerLinkItem, { color: colors.textSecondary }]}>Echo Wall</Text></Pressable>
                <Pressable onPress={openSignUp}><Text style={[styles.footerLinkItem, { color: colors.textSecondary }]}>Orbit & Whispers</Text></Pressable>
              </View>
              <View style={{ gap: 8 }}>
                <Text style={[styles.footerColHeading, { color: colors.textMuted }]}>LEGAL</Text>
                <Pressable onPress={() => navigation.navigate('Legal', { tab: 'privacy' })}>
                  <Text style={[styles.footerLinkItem, { color: colors.textSecondary }]}>{t('privacy')}</Text>
                </Pressable>
                <Pressable onPress={() => navigation.navigate('Legal', { tab: 'terms' })}>
                  <Text style={[styles.footerLinkItem, { color: colors.textSecondary }]}>{t('terms')}</Text>
                </Pressable>
              </View>
              <View style={{ gap: 8 }}>
                <Text style={[styles.footerColHeading, { color: colors.textMuted }]}>LANGUAGE</Text>
                <LanguageToggle />
              </View>
            </View>
          </View>
          <View style={[styles.archFooterBottom, { borderTopColor: glassBorder }]}>
            <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600' }}>
              © {new Date().getFullYear()} Flayra • Global Campus Network
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600' }}>
              Encrypted • Privacy-First
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Ramp-style Expandable Feature Detail Overlay (tap anywhere outside to return cleanly to grid) */}
      <Modal
        visible={!!expandedFeature}
        transparent
        animationType="fade"
        onRequestClose={() => setExpandedFeature(null)}
      >
        <View style={styles.featureModalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              SoundService.playTap();
              setExpandedFeature(null);
            }}
            accessibilityLabel="Close feature details"
          />
          {expandedFeature && (
            <MotiView
              from={{ opacity: 0, scale: 0.72, translateY: 28 }}
              animate={{ opacity: 1, scale: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 360 }}
              style={[
                styles.featureModalCard,
                {
                  backgroundColor: isDark ? 'rgba(20, 16, 32, 0.94)' : 'rgba(255, 255, 255, 0.96)',
                  borderColor: `${expandedFeature.grad[0]}66`,
                },
                Platform.OS === 'web' && {
                  backdropFilter: 'blur(26px) saturate(160%)',
                  boxShadow: `0 28px 70px ${expandedFeature.grad[0]}38`,
                },
              ]}
            >
              <MotiView
                from={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'timing', duration: 420, delay: 70 }}
                style={styles.featureCardTop}
              >
                <LinearGradient colors={expandedFeature.grad} style={[styles.featureIcon, { width: 52, height: 52, borderRadius: 16 }]}>
                  <Icon name={expandedFeature.icon} size={26} color="#FFFFFF" />
                </LinearGradient>
                <TouchableOpacity
                  onPress={() => setExpandedFeature(null)}
                  accessibilityLabel="Close"
                  style={[styles.featureCloseBtn, { borderColor: glassBorder, backgroundColor: innerCardBg }]}
                >
                  <Icon name="close" size={18} color={colors.textPrimary} />
                </TouchableOpacity>
              </MotiView>

              <MotiView
                from={{ opacity: 0, translateY: 20 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'timing', duration: 360, delay: 90 }}
                style={{ gap: 4 }}
              >
                <Text style={{ color: expandedFeature.grad[0], fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase' }}>
                  {expandedFeature.tag}
                </Text>
                <Text style={{ color: colors.textPrimary, fontSize: 30, fontWeight: '900', letterSpacing: -0.8 }}>
                  {expandedFeature.title}
                </Text>
              </MotiView>

              <Text style={{ color: colors.textSecondary, fontSize: 15, lineHeight: 22 }}>
                {expandedFeature.desc}
              </Text>

              <View style={{ gap: 10, marginVertical: 4 }}>
                {(expandedFeature.highlights || []).map((item) => (
                  <View key={item} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                    <Icon name="checkmark-circle" size={18} color={expandedFeature.grad[0]} style={{ marginTop: 1 }} />
                    <Text style={{ flex: 1, color: colors.textPrimary, fontSize: 13.5, fontWeight: '600', lineHeight: 20 }}>
                      {item}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={() => {
                    SoundService.playTap();
                    setExpandedFeature(null);
                    openSignUp();
                  }}
                  style={[styles.mobileSolidCtaFlex, { backgroundColor: expandedFeature.grad[0], borderColor: expandedFeature.grad[0] }]}
                >
                  <Text style={styles.mobileContinueText}>Try {expandedFeature.title}</Text>
                  <Icon name="arrow-forward" size={17} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </MotiView>
          )}
        </View>
      </Modal>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 56,
  },
  timelineWrap: {
    position: 'relative',
    marginTop: 28,
    paddingHorizontal: 12,
  },
  timelineRail: {
    position: 'absolute',
    top: 28,
    left: '16%',
    right: '16%',
    height: 3,
    borderRadius: 2,
    opacity: 0.7,
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 28,
  },
  timelineNode: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 6,
  },
  timelineTimePill: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 10,
  },
  timelineTitle: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  timelineDesc: {
    fontSize: 13.5,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 300,
  },
  openFinale: {
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 84,
    marginBottom: 24,
    gap: 14,
  },
  openFinaleEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  openFinaleTitle: {
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -1.1,
  },
  openFinaleSub: {
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    maxWidth: 500,
    marginBottom: 8,
  },
  featureModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 6, 16, 0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  featureModalCard: {
    width: '100%',
    maxWidth: 460,
    borderRadius: 28,
    borderWidth: 1,
    padding: 26,
    gap: 14,
  },
  featureCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingPillNav: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  archFooter: {
    width: '100%',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 56,
    paddingTop: 40,
    paddingBottom: 28,
    paddingHorizontal: 24,
  },
  archFooterInner: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    gap: 28,
    marginBottom: 28,
  },
  archFooterBottom: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  footerColHeading: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginBottom: 2,
  },
  footerLinkItem: {
    fontSize: 13,
    fontWeight: '600',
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
  carouselArrow: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringActiveBar: {
    width: 18,
    height: 2.5,
    borderRadius: 2,
    marginTop: 1,
  },
  mockFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  tryFeatureLink: {
    paddingVertical: 2,
  },
  tryFeatureText: {
    fontSize: 12,
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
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
  // Mobile Step-by-Step Onboarding Styles
  mobileRoot: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: 'space-between',
  },
  mobileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mobileLogoMark: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileTopBackBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileBrandText: {
    marginLeft: 9,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  skipPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  skipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  mobileStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mobileStepCardWrap: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: 16,
  },
  mobileOrbHalo: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  mobileOrb: {
    width: 108,
    height: 108,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 10,
  },
  mobileBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  mobileBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  mobileTitle: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.8,
  },
  mobileSubtitle: {
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  mobilePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  mobileFeaturePill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  mobileFeaturePillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  mobileFooter: {
    gap: 18,
  },
  mobileDot: {
    height: 7,
    borderRadius: 4,
  },
  mobileBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 10,
  },
  mobileBackBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  mobileSolidCtaFull: {
    width: '100%',
    minHeight: 52,
    height: 52,
    borderRadius: 999,
    backgroundColor: '#8B5CF6',
    borderWidth: 1,
    borderColor: '#A78BFA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
    shadowColor: '#F43F5E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 6,
  },
  mobileSolidCtaFlex: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    height: 52,
    borderRadius: 999,
    backgroundColor: '#8B5CF6',
    borderWidth: 1,
    borderColor: '#A78BFA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
    shadowColor: '#F43F5E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 6,
  },
  mobileContinueFlex: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    height: 52,
    borderRadius: 999,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileContinueWrap: {
    width: '100%',
    minHeight: 52,
    height: 52,
    borderRadius: 999,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileContinueInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  mobileContinueGrad: {
    width: '100%',
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  mobileContinueText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  mobileSignInBtn: {
    height: 48,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileSignInText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
