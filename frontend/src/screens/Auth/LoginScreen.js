import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Alert,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView, MotiText } from 'moti';
import Icon from 'react-native-vector-icons/Ionicons';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { useT } from '../../store/i18nStore';
import { COLORS, SPACING, TYPOGRAPHY, ANIMATION } from '../../theme/designSystem';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import PremiumButton from '../../components/ui/PremiumButton';
import PremiumInput from '../../components/ui/PremiumInput';
import ParticleBackground from '../../components/ui/ParticleBackground';
import FluidBackground from '../../components/ui/FluidBackground';
import PulseRing from '../../components/ui/PulseRing';
import ThemeToggle from '../../components/ui/ThemeToggle';
import SoundService from '../../services/SoundService';
import api from '../../config/api';

export default function LoginScreen({ route, navigation }) {
  const initialMode = route?.params?.initialMode;
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [isLogin, setIsLogin] = useState(initialMode !== 'signup');
  const [authMethod, setAuthMethod] = useState('otp'); // 'otp' | 'password' (for login)
  const [otpSent, setOtpSent] = useState(false);

  const [nickname, setNickname] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [usernameStatus, setUsernameStatus] = useState(null);

  const { requestOTP, resendOTP, verifyOTP, loginWithPassword, clearError, isLoading, error } = useAuthStore();
  const { colors, isDark } = useAppTheme();
  const { t } = useT();
  const { width } = useWindowDimensions();
  const isSplit = Platform.OS === 'web' && width >= 900;
  const isCompactMobile = !isSplit && width < 768;
  const scrollViewRef = useRef(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [localError, setLocalError] = useState('');

  // Track exact live soft-keyboard height on Android & iOS (handles edgeToEdgeEnabled!)
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e?.endCoordinates?.height || 280);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 60);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const scrollToField = (offsetY) => {
    if (!isCompactMobile) return;
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({ y: offsetY, animated: true });
    }, 120);
  };
  const [resendTimer, setResendTimer] = useState(0);

  // Sync login/signup mode when navigated from LandingScreen CTAs
  useEffect(() => {
    if (route?.params?.initialMode === 'signup') {
      setIsLogin(false);
      setOtpSent(false);
      setOtp('');
      setLocalError('');
      if (clearError) clearError();
    } else if (route?.params?.initialMode === 'login') {
      setIsLogin(true);
      setOtpSent(false);
      setOtp('');
      setLocalError('');
      if (clearError) clearError();
    }
  }, [route?.params?.initialMode]);

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Live debounced username availability check on signup
  useEffect(() => {
    if (isLogin || otpSent) {
      setUsernameStatus(null);
      return;
    }
    const cleaned = nickname.trim();
    if (!cleaned) {
      setUsernameStatus(null);
      return;
    }
    setUsernameStatus({ checking: true, available: null, suggestions: [] });
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/auth/check-username?username=${encodeURIComponent(cleaned)}`);
        setUsernameStatus({ ...data, checking: false });
      } catch {
        setUsernameStatus(null);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [nickname, isLogin, otpSent]);

  const resetErrors = () => {
    setLocalError('');
    if (clearError) clearError();
  };

  const handlePasswordLogin = async () => {
    SoundService.playTap();
    resetErrors();
    if (!email.trim() || !password) {
      setLocalError('Please enter your email/username and password.');
      return;
    }
    const result = await loginWithPassword(email.trim(), password);
    if (result.success) {
      SoundService.playMatch();
    }
  };

  const handleRequestOTP = async () => {
    SoundService.playTap();
    resetErrors();
    if (!email.trim()) {
      setLocalError('Please enter your university email.');
      return;
    }

    const domain = email.trim().split('@')[1]?.toLowerCase();
    const isAcademicDomain =
      domain &&
      (/\.edu($|\.[a-z]{2}$)/.test(domain) ||
        /\.ac\.[a-z]{2}$/.test(domain) ||
        /university|college|institute/.test(domain));
    if (!isAcademicDomain) {
      setLocalError('Please use a valid university or college email (e.g. .edu, .ac.in, .ac.uk, .edu.au).');
      return;
    }

    if (!isLogin) {
      if (!firstName.trim() || !lastName.trim() || !nickname.trim()) {
        setLocalError('Please fill in your name and username.');
        return;
      }
      const pw = password || '';
      const hasUpper = /[A-Z]/.test(pw);
      const hasLower = /[a-z]/.test(pw);
      const hasDigit = /\d/.test(pw);
      const hasSymbol = /[^A-Za-z0-9]/.test(pw);
      if (pw.length < 8 || !hasUpper || !hasLower || !hasDigit || !hasSymbol) {
        setLocalError('Password is required: min 8 chars with uppercase, lowercase, number & symbol.');
        return;
      }
      if (usernameStatus && usernameStatus.available === false) {
        setLocalError(usernameStatus.reason || 'Please pick an available username.');
        return;
      }
    }

    const { success } = await requestOTP(email.trim(), isLogin);
    if (success) {
      setOtpSent(true);
      setResendTimer(30);
      SoundService.playMatch();
      Alert.alert('Success', 'Verification code sent to your email.');
    }
  };

  const handleResendOTP = async () => {
    SoundService.playTap();
    if (resendTimer > 0) return;
    const { success } = await resendOTP(email.trim(), isLogin);
    if (success) {
      setResendTimer(30);
      SoundService.playMatch();
      Alert.alert('Success', 'A new verification code has been sent.');
    }
  };

  const handleVerifyOTP = async () => {
    SoundService.playTap();
    resetErrors();
    if (!otp || otp.length < 6) {
      setLocalError('Please enter the 6-digit code.');
      return;
    }

    const signupData = !isLogin
      ? {
          nickname: nickname.trim(),
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          age: 18,
          gender: 'Other',
          ...(password ? { password } : {}),
          ...(route?.params?.invitedByHandle
            ? {
                invitedByHandle: route.params.invitedByHandle,
                invitedByName: route.params.invitedByName,
                invitedRelation: route.params.invitedRelation || '',
              }
            : {}),
        }
      : null;

    const success = await verifyOTP(email.trim(), otp, isLogin, signupData);
    if (success) {
      SoundService.playCrushh();
    }
  };

  const activeError = error || localError;
  const accentLinkColor = isDark ? '#C4B5FD' : '#6D28D9';
  const topSafePad = Platform.OS === 'web' ? 16 : Math.max(insets.top + 8, 16);
  const bottomSafePad = Platform.OS === 'web' ? 20 : Math.max(insets.bottom + 12, 16);

  const handleBackToWelcome = () => {
    SoundService.playTap();
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else if (navigation?.navigate) {
      navigation.navigate('Landing');
    }
  };

  const renderEyeToggle = () => (
    <TouchableOpacity
      onPress={() => setShowPassword((v) => !v)}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      style={styles.eyeToggleBtn}
      accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
    >
      <Icon
        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
        size={19}
        color={colors.textMuted}
      />
    </TouchableOpacity>
  );

  return (
    <FluidBackground variant="royal">
      <ParticleBackground count={isDark ? 12 : 5} color="#8B5CF6" />

      {/* Mobile Floating Top Utility Bar (Back + Theme) so the Auth Card sits DEAD-CENTER */}
      {!isSplit && (
        <View style={[styles.floatingTopBar, { top: topSafePad }]}>
          <TouchableOpacity
            onPress={handleBackToWelcome}
            accessibilityLabel="Back to welcome"
            style={[
              styles.mobileBackBtn,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(139,92,246,0.09)',
                borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(139,92,246,0.2)',
              },
            ]}
          >
            <Icon name="arrow-back" size={19} color={colors.textPrimary} />
          </TouchableOpacity>
          <ThemeToggle compact />
        </View>
      )}

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollViewRef}
          scrollEnabled={!isCompactMobile || keyboardHeight > 0}
          bounces={!isCompactMobile || keyboardHeight > 0}
          contentContainerStyle={[
            styles.scrollContent,
            isSplit && { maxWidth: 1120, alignSelf: 'center', width: '100%' },
            isCompactMobile && {
              paddingTop: topSafePad + 48,
              paddingBottom: keyboardHeight > 0 ? keyboardHeight + 36 : bottomSafePad + 16,
              justifyContent: keyboardHeight > 0 ? 'flex-start' : 'center',
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.content, isSplit && styles.splitContainer, isCompactMobile && styles.mobileContent]}>
            {/* Desktop Left Showcase Hero */}
            {isSplit && (
              <MotiView
                from={{ opacity: 0, translateX: -18 }}
                animate={{ opacity: 1, translateX: 0 }}
                transition={{ type: 'timing', duration: 280 }}
                style={styles.heroCol}
              >
                <View style={styles.heroBrandRow}>
                  <LinearGradient colors={['#F43F5E', '#D4AF37']} style={styles.heroBrandMark}>
                    <Icon name="flame" size={22} color="#FFFFFF" />
                  </LinearGradient>
                  <Text style={[styles.heroBrandName, { color: colors.textPrimary }]}>FLAYRA</Text>
                </View>

                <Text style={[styles.heroHeadline, { color: colors.textPrimary }]}>
                  Spark real moments{'\n'}across your{' '}
                  <Text style={{ color: '#F43F5E' }}>campus.</Text>
                </Text>

                <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
                  Meet classmates, drop Echo Wall thoughts, share Vibes, and connect in private Whispers — built exclusively for your college community.
                </Text>

                <View style={styles.heroPillsRow}>
                  {[
                    { icon: 'megaphone-outline', label: 'Echo Wall', color: '#D4AF37' },
                    { icon: 'images-outline', label: 'Vibes', color: '#F43F5E' },
                    { icon: 'compass-outline', label: 'Orbit Map', color: '#0EA5E9' },
                    { icon: 'chatbubbles-outline', label: 'Whispers', color: '#8B5CF6' },
                  ].map((item) => (
                    <View
                      key={item.label}
                      {...(Platform.OS === 'web' ? { className: 'flayra-card-hover' } : {})}
                      style={[
                        styles.heroFeaturePill,
                        {
                          backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                          borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(17,17,21,0.09)',
                        },
                      ]}
                    >
                      <Icon name={item.icon} size={16} color={item.color} />
                      <Text style={{ color: colors.textPrimary, fontSize: 13, fontWeight: '700' }}>
                        {item.label}
                      </Text>
                    </View>
                  ))}
                </View>
              </MotiView>
            )}

            {/* Right Auth Column (centered single-column on mobile) */}
            <View style={[styles.formCol, isSplit && { maxWidth: 440 }]}>
              {/* Desktop theme toggle row */}
              {isSplit && (
                <View style={[styles.toggleRow, { justifyContent: 'flex-end', marginBottom: 14 }]}>
                  <ThemeToggle compact />
                </View>
              )}

              {/* Mobile Branding Header (compact inline so Sign In stays non-scrollable) */}
              {!isSplit && (
                <MotiView
                  from={{ opacity: 0, scale: 0.96, translateY: -8 }}
                  animate={{ opacity: 1, scale: 1, translateY: 0 }}
                  transition={{ ...ANIMATION.spring.royal, delay: 60 }}
                  style={[styles.header, isCompactMobile && styles.headerCompact]}
                >
                  <LinearGradient
                    colors={['#8B5CF6', '#EC4899', '#F43F5E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.logoInlineMark}
                  >
                    <Icon name="flame" size={24} color="#FFFFFF" />
                  </LinearGradient>
                  <Text style={[styles.title, isCompactMobile && styles.titleCompact, { color: colors.textPrimary }]}>
                    FLAYRA
                  </Text>
                </MotiView>
              )}

              {/* Main Liquid Glass Auth Card (frosted depth inspired by reference) */}
              <View style={styles.glassStackWrap}>
                {isSplit && (
                  <>
                    <View
                      pointerEvents="none"
                      style={[
                        styles.glassStackCard,
                        {
                          transform: [{ rotate: '-6deg' }, { translateX: -22 }, { translateY: 16 }],
                          backgroundColor: isDark ? 'rgba(139,92,246,0.16)' : 'rgba(139,92,246,0.10)',
                          borderColor: isDark ? 'rgba(139,92,246,0.34)' : 'rgba(139,92,246,0.22)',
                        },
                      ]}
                    />
                    <View
                      pointerEvents="none"
                      style={[
                        styles.glassStackCard,
                        {
                          transform: [{ rotate: '5deg' }, { translateX: 20 }, { translateY: 20 }],
                          backgroundColor: isDark ? 'rgba(244,63,94,0.14)' : 'rgba(244,63,94,0.09)',
                          borderColor: isDark ? 'rgba(244,63,94,0.32)' : 'rgba(244,63,94,0.22)',
                        },
                      ]}
                    />
                  </>
                )}
                <AnimatedGlassCard
                  style={[
                    styles.card,
                    isCompactMobile && styles.cardCompact,
                    styles.liquidGlassCard,
                    {
                      backgroundColor: isDark ? 'rgba(22, 18, 36, 0.72)' : 'rgba(255, 255, 255, 0.78)',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.20)' : 'rgba(139, 92, 246, 0.20)',
                    },
                    Platform.OS === 'web' && {
                      backdropFilter: 'blur(28px) saturate(165%)',
                      boxShadow: isDark
                        ? '0 28px 80px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,255,255,0.22)'
                        : '0 24px 64px rgba(91,33,182,0.14), inset 0 1px 0 rgba(255,255,255,0.9)',
                    },
                  ]}
                  delay={100}
                  intensity={75}
                  variant="royal"
                >
                <MotiText
                  key={otpSent ? 'verification' : isLogin ? `login-${authMethod}` : 'join'}
                  from={{ opacity: 0, translateY: -6 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={ANIMATION.spring.royal}
                  style={[styles.formTitle, { color: colors.textPrimary }]}
                >
                  {otpSent ? 'Verification Code' : isLogin ? t('signInTitle') : t('createTitle')}
                </MotiText>

              {/* Login Method Switcher (Email Code vs Password) */}
              {isLogin && !otpSent && (
                <View
                  style={[
                    styles.methodSwitch,
                    {
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F1EA',
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <TouchableOpacity
                    onPress={() => {
                      SoundService.playTap();
                      setAuthMethod('otp');
                      resetErrors();
                    }}
                    style={[
                      styles.methodBtn,
                      authMethod === 'otp' && { backgroundColor: '#8B5CF6' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.methodText,
                        { color: authMethod === 'otp' ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {t('emailCodeTab')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      SoundService.playTap();
                      setAuthMethod('password');
                      resetErrors();
                    }}
                    style={[
                      styles.methodBtn,
                      authMethod === 'password' && { backgroundColor: '#8B5CF6' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.methodText,
                        { color: authMethod === 'password' ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {t('passwordTab')}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {!otpSent ? (
                <View style={styles.formSection}>
                  <PremiumInput
                    compact={isCompactMobile}
                    label={isLogin && authMethod === 'password' ? 'Email or Username' : 'University Email'}
                    icon={isLogin && authMethod === 'password' ? 'person-outline' : 'mail-outline'}
                    placeholder={isLogin && authMethod === 'password' ? 'Email or username' : 'you@university.edu'}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={(txt) => {
                      setEmail(txt);
                      if (localError) setLocalError('');
                    }}
                  />

                  {isLogin && authMethod === 'password' && (
                    <PremiumInput
                      compact={isCompactMobile}
                      label="Password"
                      icon="lock-closed-outline"
                      placeholder="Enter your password"
                      secureTextEntry={!showPassword}
                      rightElement={renderEyeToggle()}
                      value={password}
                      onFocus={() => scrollToField(80)}
                      onChangeText={(txt) => {
                        setPassword(txt);
                        if (localError) setLocalError('');
                      }}
                    />
                  )}

                  {!isLogin && (
                    <MotiView
                      from={{ opacity: 0, translateY: 8 }}
                      animate={{ opacity: 1, translateY: 0 }}
                      transition={ANIMATION.spring.fluid}
                      style={styles.signupFields}
                    >
                      <View style={styles.row}>
                        <View style={styles.halfInput}>
                          <PremiumInput
                            compact={isCompactMobile}
                            label="First Name"
                            placeholder="John"
                            value={firstName}
                            onChangeText={setFirstName}
                          />
                        </View>
                        <View style={styles.halfInput}>
                          <PremiumInput
                            compact={isCompactMobile}
                            label="Last Name"
                            placeholder="Carter"
                            value={lastName}
                            onChangeText={setLastName}
                          />
                        </View>
                      </View>

                      <PremiumInput
                        compact={isCompactMobile}
                        label="Unique Username"
                        icon="at-outline"
                        placeholder="john.campus"
                        autoCapitalize="none"
                        value={nickname}
                        onFocus={() => scrollToField(160)}
                        onChangeText={(txt) => setNickname(txt.replace(/\s/g, ''))}
                      />

                      {usernameStatus && !usernameStatus.checking && (
                        <View style={styles.usernameFeedback}>
                          <Text
                            style={[
                              styles.usernameStatusText,
                              { color: usernameStatus.available ? '#059669' : '#DC2626' },
                            ]}
                          >
                            {usernameStatus.available
                              ? `✓ @${usernameStatus.normalized} is available`
                              : usernameStatus.reason}
                          </Text>
                          {!usernameStatus.available && usernameStatus.suggestions?.length > 0 && (
                            <View style={styles.suggestionRow}>
                              {usernameStatus.suggestions.map((sug) => (
                                <TouchableOpacity
                                  key={sug}
                                  onPress={() => setNickname(sug)}
                                  style={[
                                    styles.suggestionChip,
                                    {
                                      borderColor: isDark ? 'rgba(139,92,246,0.45)' : 'rgba(109,40,217,0.35)',
                                      backgroundColor: isDark ? 'rgba(139,92,246,0.14)' : 'rgba(139,92,246,0.08)',
                                    },
                                  ]}
                                >
                                  <Text style={[styles.suggestionText, { color: accentLinkColor }]}>
                                    @{sug}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </View>
                          )}
                        </View>
                      )}

                      <PremiumInput
                        compact={isCompactMobile}
                        label="Create Password"
                        icon="lock-closed-outline"
                        placeholder="Create a strong password"
                        secureTextEntry={!showPassword}
                        rightElement={renderEyeToggle()}
                        value={password}
                        onFocus={() => scrollToField(240)}
                        onChangeText={setPassword}
                      />

                      {(() => {
                        const rules = [
                          { label: '8+ chars', ok: password.length >= 8 },
                          { label: 'Uppercase', ok: /[A-Z]/.test(password) },
                          { label: 'Lowercase', ok: /[a-z]/.test(password) },
                          { label: 'Number', ok: /\d/.test(password) },
                          { label: 'Symbol', ok: /[^A-Za-z0-9]/.test(password) },
                        ];
                        const score = rules.filter((r) => r.ok).length;
                        const barColor = score <= 2 ? '#EF4444' : score <= 4 ? '#F59E0B' : '#10B981';
                        return (
                          <View style={styles.pwChecklistWrap}>
                            {password.length > 0 && (
                              <View
                                style={[
                                  styles.pwBarTrack,
                                  { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' },
                                ]}
                              >
                                <View style={[styles.pwBarFill, { width: `${score * 20}%`, backgroundColor: barColor }]} />
                              </View>
                            )}
                            <View style={styles.pwRulesGrid}>
                              {rules.map((rule) => (
                                <View key={rule.label} style={styles.pwRuleItem}>
                                  <Icon
                                    name={rule.ok ? 'checkmark-circle' : 'ellipse-outline'}
                                    size={12}
                                    color={rule.ok ? '#10B981' : colors.textMuted}
                                  />
                                  <Text
                                    style={[
                                      styles.pwRuleText,
                                      { color: rule.ok ? '#10B981' : colors.textMuted },
                                    ]}
                                  >
                                    {rule.label}
                                  </Text>
                                </View>
                              ))}
                            </View>
                          </View>
                        );
                      })()}
                    </MotiView>
                  )}
                </View>
              ) : (
                <MotiView
                  key="otp-fields"
                  from={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={ANIMATION.spring.fluid}
                  style={styles.otpSection}
                >
                  <Text style={[styles.otpInstruction, { color: colors.textSecondary }]}>
                    Enter the 6-digit code sent to {email}
                  </Text>
                  <PremiumInput
                    icon="lock-closed-outline"
                    placeholder="000000"
                    keyboardType="numeric"
                    maxLength={6}
                    value={otp}
                    onChangeText={(txt) => {
                      setOtp(txt.replace(/[^0-9]/g, ''));
                      if (localError) setLocalError('');
                    }}
                    style={[styles.otpInput, { color: isDark ? '#F5E298' : '#111115' }]}
                  />
                </MotiView>
              )}

              {activeError ? (
                <MotiView
                  from={{ opacity: 0, translateY: -4 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  style={[
                    styles.errorBanner,
                    {
                      backgroundColor: isDark ? 'rgba(239,68,68,0.12)' : 'rgba(220,38,38,0.08)',
                      borderColor: isDark ? 'rgba(239,68,68,0.35)' : 'rgba(220,38,38,0.3)',
                    },
                  ]}
                >
                  <Icon
                    name="alert-circle-outline"
                    size={16}
                    color={isDark ? '#FCA5A5' : '#B91C1C'}
                    style={{ marginRight: 8 }}
                  />
                  <Text style={[styles.errorText, { color: isDark ? '#FCA5A5' : '#991B1B' }]}>
                    {activeError}
                  </Text>
                </MotiView>
              ) : null}

              <PremiumButton
                title={
                  isLoading
                    ? 'Please wait...'
                    : otpSent
                      ? 'Verify Code'
                      : isLogin
                        ? authMethod === 'password'
                          ? 'Sign In'
                          : 'Send Login Code'
                        : 'Create Account'
                }
                onPress={
                  otpSent
                    ? handleVerifyOTP
                    : isLogin && authMethod === 'password'
                      ? handlePasswordLogin
                      : handleRequestOTP
                }
                style={styles.mainButton}
                variant="violet"
              />

              {!otpSent ? (
                <TouchableOpacity
                  onPress={() => {
                    SoundService.playTap();
                    setIsLogin(!isLogin);
                    setPassword('');
                    resetErrors();
                  }}
                  style={styles.toggleButton}
                >
                  <Text style={[styles.toggleText, { color: colors.textSecondary }]}>
                    {isLogin ? 'New to Flayra? ' : 'Already registered? '}
                    <Text style={[styles.toggleTextBold, { color: accentLinkColor }]}>
                      {isLogin ? 'Create Account' : 'Sign In'}
                    </Text>
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.resendContainer}>
                  <TouchableOpacity
                    onPress={() => {
                      SoundService.playTap();
                      setOtpSent(false);
                      setOtp('');
                    }}
                    style={styles.smallToggle}
                  >
                    <Text style={[styles.smallToggleText, { color: accentLinkColor }]}>
                      Change Email
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleResendOTP}
                    disabled={resendTimer > 0 || isLoading}
                    style={[styles.smallToggle, resendTimer > 0 && { opacity: 0.5 }]}
                  >
                    <Text style={[styles.smallToggleText, { color: accentLinkColor }]}>
                      {resendTimer > 0 ? `Resend Code in ${resendTimer}s` : 'Resend Code'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </AnimatedGlassCard>
              </View>

            {/* Footer */}
            <MotiView
              from={{ opacity: 0, translateY: 10 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ ...ANIMATION.spring.royal, delay: 320 }}
              style={styles.footer}
            >
              <Text style={[styles.footerText, { color: colors.textMuted }]}>
                Private • Campus Only • Flayra
              </Text>
            </MotiView>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  keyboardView: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
  },
  content: {
    width: '100%',
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    ...Platform.select({
      web: { maxWidth: 500, alignSelf: 'center' },
    }),
  },
  mobileContent: {
    paddingHorizontal: 18,
  },
  splitContainer: {
    maxWidth: 1080,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 56,
  },
  heroCol: {
    flex: 1.1,
    paddingRight: 16,
  },
  heroBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  heroBrandMark: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBrandName: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 3,
  },
  heroHeadline: {
    fontSize: 48,
    fontWeight: '900',
    lineHeight: 56,
    letterSpacing: -1.2,
    marginBottom: 16,
  },
  heroSub: {
    fontSize: 16,
    lineHeight: 25,
    maxWidth: 460,
    marginBottom: 28,
  },
  heroPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  heroFeaturePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  formCol: {
    width: '100%',
    alignItems: 'center',
  },
  floatingTopBar: {
    position: 'absolute',
    left: 18,
    right: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20,
  },
  toggleRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    zIndex: 10,
  },
  mobileBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { alignItems: 'center', marginBottom: 20 },
  headerCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 18,
  },
  logoInlineMark: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  ringWrap: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  logoInner: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.h1,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 6,
    marginTop: 12,
  },
  titleCompact: {
    fontSize: 26,
    letterSpacing: 5,
    marginTop: 0,
  },
  subtitle: {
    ...TYPOGRAPHY.label,
    marginTop: 6,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 3,
  },
  glassStackWrap: {
    width: '100%',
    position: 'relative',
    alignItems: 'center',
  },
  glassStackCard: {
    position: 'absolute',
    top: 10,
    bottom: -6,
    left: 8,
    right: 8,
    borderRadius: 32,
    borderWidth: 1,
  },
  liquidGlassCard: {
    borderRadius: 32,
    borderWidth: 1,
  },
  card: {
    width: '100%',
    padding: 28,
    borderRadius: 24,
  },
  cardCompact: {
    padding: 20,
    borderRadius: 22,
  },
  formTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 24,
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  methodSwitch: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
    marginBottom: 18,
  },
  methodBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  methodText: {
    fontSize: 13,
    fontWeight: '700',
  },
  formSection: { width: '100%' },
  signupFields: { width: '100%' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, width: '100%' },
  halfInput: { flex: 1 },
  eyeToggleBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pwChecklistWrap: {
    marginTop: -2,
    marginBottom: 8,
    gap: 6,
  },
  pwBarTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  pwBarFill: {
    height: 4,
    borderRadius: 2,
  },
  pwRulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    rowGap: 4,
  },
  pwRuleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pwRuleText: {
    fontSize: 11,
    fontWeight: '600',
  },
  usernameFeedback: { marginTop: -8, marginBottom: 12 },
  usernameStatusText: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  suggestionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  suggestionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  suggestionText: { fontSize: 12, fontWeight: '700' },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 4,
    marginBottom: 8,
  },
  errorText: { flex: 1, fontSize: 13, fontWeight: '600' },
  mainButton: { marginTop: SPACING.sm },
  toggleButton: { marginTop: 18, alignItems: 'center', padding: 6 },
  toggleText: { fontSize: 14, fontWeight: '500' },
  toggleTextBold: { fontWeight: '800' },
  otpSection: { alignItems: 'center', width: '100%' },
  otpInstruction: { textAlign: 'center', marginBottom: 14, fontSize: 14, fontWeight: '500' },
  otpInput: {
    letterSpacing: 10,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 18,
  },
  smallToggle: { padding: 6 },
  smallToggleText: { fontSize: 13, fontWeight: '700' },
  footer: { marginTop: 24, alignItems: 'center' },
  footerText: { fontSize: 11, fontWeight: '600', letterSpacing: 0.6 },
});
