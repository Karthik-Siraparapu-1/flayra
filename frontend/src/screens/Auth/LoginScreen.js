import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  Alert, 
  TouchableOpacity,
  ScrollView
} from 'react-native';
import { MotiView, MotiText } from 'moti';
import useAuthStore from '../../store/authStore';
import { COLORS, SPACING, SIZES, TYPOGRAPHY, ANIMATION } from '../../theme/designSystem';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import PremiumButton from '../../components/ui/PremiumButton';
import PremiumInput from '../../components/ui/PremiumInput';
import ParticleBackground from '../../components/ui/ParticleBackground';
import FluidBackground from '../../components/ui/FluidBackground';
import PulseRing from '../../components/ui/PulseRing';
import RoyalBadge from '../../components/ui/RoyalBadge';
import SoundService from '../../services/SoundService';
import Icon from 'react-native-vector-icons/Ionicons';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [otpSent, setOtpSent] = useState(false);
  
  const [nickname, setNickname] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const { requestOTP, resendOTP, verifyOTP, isLoading, error } = useAuthStore();
  const [localError, setLocalError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleRequestOTP = async () => {
    SoundService.playTap();
    setLocalError('');
    if (!email) {
      setLocalError('Please enter your university email.');
      return;
    }
    
    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain || (!domain.endsWith('.edu') && !domain.endsWith('.ac.in') && !domain.includes('university'))) {
      setLocalError('Only educational emails (.edu, .ac.in) are allowed.');
      return;
    }

    if (!isLogin && (!firstName || !lastName || !nickname)) {
      setLocalError('Please fill in your name and username.');
      return;
    }

    const { success, message } = await requestOTP(email, isLogin);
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
    const { success } = await resendOTP(email, isLogin);
    if (success) {
      setResendTimer(30);
      SoundService.playMatch();
      Alert.alert('Success', 'A new verification code has been sent.');
    }
  };

  const handleVerifyOTP = async () => {
    SoundService.playTap();
    if (!otp) {
        setLocalError('Please enter the 6-digit code.');
        return;
    }
    
    const signupData = !isLogin ? {
        nickname, firstName, lastName, age: 18, gender: 'Other'
    } : null;

    const success = await verifyOTP(email, otp, isLogin, signupData);
    if (success) {
      SoundService.playCrushh();
    }
  };

  return (
    <FluidBackground variant="flame">
      <ParticleBackground />

      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            
            {/* Header / Branding */}
            <MotiView 
              from={{ opacity: 0, scale: 0.9, translateY: -20 }}
              animate={{ opacity: 1, scale: 1, translateY: 0 }}
              transition={{ ...ANIMATION.spring.royal, delay: 100 }}
              style={styles.header}
            >
              <PulseRing size={84} color={COLORS.primary} duration={2500}>
                <View style={styles.logoInner}>
                  <Icon name="flame" size={42} color={COLORS.primary} />
                </View>
              </PulseRing>

              <Text style={styles.title}>FLAYRA</Text>
              <Text style={styles.subtitle}>VERIFIED CAMPUS SOCIETY</Text>
            </MotiView>

            {/* Main Auth Form Card */}
            <AnimatedGlassCard style={styles.card} delay={250} intensity={60} glow="rose">
              <RoyalBadge 
                title="VERIFIED STUDENTS ONLY" 
                icon="shield-checkmark" 
                variant="rose" 
                size="small" 
                style={{ alignSelf: 'center', marginBottom: SPACING.md }} 
              />
              
              <MotiText 
                key={otpSent ? 'verification' : (isLogin ? 'welcome' : 'join')}
                from={{ opacity: 0, translateY: -8 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={ANIMATION.spring.royal}
                style={styles.formTitle}
              >
                {otpSent ? 'Verification Code' : (isLogin ? 'Welcome Back' : 'Create Your Account')}
              </MotiText>
              
              {!otpSent ? (
                <View style={styles.formSection}>
                  <PremiumInput
                    label="University Email"
                    icon="mail-outline"
                    placeholder="student@university.edu"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />

                  {!isLogin && (
                    <MotiView 
                      from={{ opacity: 0, translateY: 10 }}
                      animate={{ opacity: 1, translateY: 0 }}
                      transition={ANIMATION.spring.fluid}
                      style={styles.signupFields}
                    >
                      <View style={styles.row}>
                        <View style={styles.halfInput}>
                          <PremiumInput
                            label="First Name"
                            placeholder="John"
                            value={firstName}
                            onChangeText={setFirstName}
                          />
                        </View>
                        <View style={styles.halfInput}>
                          <PremiumInput
                            label="Last Name"
                            placeholder="Doe"
                            value={lastName}
                            onChangeText={setLastName}
                          />
                        </View>
                      </View>
                      
                      <PremiumInput
                        label="Username"
                        icon="at-outline"
                        placeholder="johndoe123"
                        value={nickname}
                        onChangeText={setNickname}
                      />
                    </MotiView>
                  )}
                </View>
              ) : (
                <MotiView 
                  key="otp-fields"
                  from={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={ANIMATION.spring.fluid}
                  style={styles.otpSection}
                >
                  <Text style={styles.otpInstruction}>Enter the 6-digit code sent to {email}</Text>
                  <PremiumInput
                    icon="lock-closed-outline"
                    placeholder="0 0 0 0 0 0"
                    keyboardType="numeric"
                    maxLength={6}
                    value={otp}
                    onChangeText={setOtp}
                    style={styles.otpInput}
                  />
                </MotiView>
              )}

              {(error || localError) ? (
                <MotiText 
                  from={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={styles.errorText}
                >
                  {error || localError}
                </MotiText>
              ) : null}

              <PremiumButton 
                title={isLoading ? 'Please wait...' : (otpSent ? 'Verify Code' : (isLogin ? 'Sign In' : 'Create Account'))}
                onPress={otpSent ? handleVerifyOTP : handleRequestOTP}
                style={styles.mainButton}
                variant="rose"
              />
              
              {!otpSent ? (
                <TouchableOpacity 
                  onPress={() => {
                    SoundService.playTap();
                    setIsLogin(!isLogin);
                    setLocalError('');
                  }} 
                  style={styles.toggleButton}
                >
                    <Text style={styles.toggleText}>
                      {isLogin ? "New to Flayra? " : "Already registered? "}
                      <Text style={styles.toggleTextBold}>
                        {isLogin ? "Create Account" : "Sign In"}
                      </Text>
                    </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.resendContainer}>
                  <TouchableOpacity onPress={() => { SoundService.playTap(); setOtpSent(false); }} style={styles.smallToggle}>
                    <Text style={styles.smallToggleText}>Change Email</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    onPress={handleResendOTP} 
                    disabled={resendTimer > 0 || isLoading}
                    style={[styles.smallToggle, resendTimer > 0 && { opacity: 0.5 }]}
                  >
                    <Text style={styles.smallToggleText}>
                      {resendTimer > 0 ? `Resend Code in ${resendTimer}s` : "Resend Code"}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </AnimatedGlassCard>
            
            {/* Footer */}
            <MotiView 
              from={{ opacity: 0, translateY: 15 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ ...ANIMATION.spring.royal, delay: 500 }}
              style={styles.footer}
            >
              <Text style={styles.footerText}>🔒 Encrypted • University Verified • Flayra Club</Text>
            </MotiView>
            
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
    paddingVertical: SPACING.xl 
  },
  content: { 
    width: '100%',
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    ...Platform.select({
      web: {
        maxWidth: 460,
        alignSelf: 'center',
      }
    })
  },
  header: { alignItems: 'center', marginBottom: SPACING.lg },
  logoInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 42, 94, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 42, 94, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { 
    ...TYPOGRAPHY.h1,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 4,
    marginTop: SPACING.md,
    color: COLORS.white,
    textShadowColor: 'rgba(255, 42, 94, 0.5)', 
    textShadowOffset: { width: 0, height: 4 }, 
    textShadowRadius: 20 
  },
  subtitle: { 
    ...TYPOGRAPHY.label, 
    marginTop: SPACING.xs,
    color: COLORS.primaryLight,
    fontSize: 11,
    letterSpacing: 3,
  },
  card: { width: '100%', padding: SPACING.xl },
  formTitle: { 
    ...TYPOGRAPHY.h2,
    marginBottom: SPACING.lg, 
    textAlign: 'center',
    color: COLORS.white,
    letterSpacing: 0.3,
  },
  formSection: { width: '100%' },
  signupFields: { width: '100%', marginTop: SPACING.xs },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    width: '100%',
  },
  halfInput: {
    width: '48%',
  },
  errorText: { 
    color: COLORS.error, 
    ...TYPOGRAPHY.bodySmall,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm, 
    textAlign: 'center',
  },
  mainButton: { marginTop: SPACING.md },
  toggleButton: { marginTop: SPACING.lg, alignItems: 'center', padding: SPACING.xs },
  toggleText: { color: COLORS.textSecondary, ...TYPOGRAPHY.bodySmall },
  toggleTextBold: { color: COLORS.primaryLight, fontWeight: '800' },
  otpSection: { alignItems: 'center', width: '100%' },
  otpInstruction: { color: COLORS.textSecondary, textAlign: 'center', marginBottom: SPACING.md, ...TYPOGRAPHY.bodySmall },
  otpInput: { letterSpacing: 4, textAlign: 'center' },
  resendContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.lg },
  smallToggle: { padding: SPACING.xs },
  smallToggleText: { color: COLORS.primaryLight, ...TYPOGRAPHY.bodySmall, fontWeight: '700' },
  footer: { marginTop: SPACING.xl, alignItems: 'center' },
  footerText: { color: COLORS.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1 }
});
