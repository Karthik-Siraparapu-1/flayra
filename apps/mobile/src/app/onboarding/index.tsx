import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

export default function OnboardingScreen() {
  const [step, setStep] = useState<'WELCOME' | 'EMAIL' | 'OTP' | 'PROFILE'>('WELCOME');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [major, setMajor] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestOtp = () => {
    setError(null);
    if (!email.includes('@') || (!email.endsWith('.edu') && !email.endsWith('.ac.uk'))) {
      setError('FLY_VERIFY_102: Must use an accredited university email address (.edu)');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('OTP');
    }, 800);
  };

  const handleVerifyOtp = () => {
    setError(null);
    if (otp !== '123456' && otp.length < 6) {
      setError('FLY_AUTH_004: Invalid 6-digit OTP code (Try 123456)');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('PROFILE');
    }, 800);
  };

  return (
    <View style={styles.container}>
      {step === 'WELCOME' && (
        <View style={styles.card}>
          <Text style={styles.logo}>FLAYRA</Text>
          <Text style={styles.title}>The Verified Student Ecosystem</Text>
          <Text style={styles.subtitle}>Connect, Explore, Grow, Create, Remember & Give Back.</Text>
          <TouchableOpacity style={styles.button} onPress={() => setStep('EMAIL')}>
            <Text style={styles.buttonText}>Get Started with .edu</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 'EMAIL' && (
        <View style={styles.card}>
          <Text style={styles.title}>University Verification</Text>
          <Text style={styles.subtitle}>Enter your official student email address</Text>
          <TextInput
            style={styles.input}
            placeholder="student@stanford.edu"
            placeholderTextColor="#6B7280"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          {error && <Text style={styles.errorText}>{error}</Text>}
          <TouchableOpacity style={styles.button} onPress={handleRequestOtp} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Send OTP Code</Text>}
          </TouchableOpacity>
        </View>
      )}

      {step === 'OTP' && (
        <View style={styles.card}>
          <Text style={styles.title}>Enter 6-Digit OTP</Text>
          <Text style={styles.subtitle}>Code sent to {email}</Text>
          <TextInput
            style={styles.input}
            placeholder="123456"
            placeholderTextColor="#6B7280"
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            maxLength={6}
          />
          {error && <Text style={styles.errorText}>{error}</Text>}
          <TouchableOpacity style={styles.button} onPress={handleVerifyOtp} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Verify & Continue</Text>}
          </TouchableOpacity>
        </View>
      )}

      {step === 'PROFILE' && (
        <View style={styles.card}>
          <Text style={styles.title}>Setup Student Identity</Text>
          <Text style={styles.subtitle}>Your profile is verified to your campus</Text>
          <TextInput
            style={styles.input}
            placeholder="Display Name (e.g. Alex Chen)"
            placeholderTextColor="#6B7280"
            value={displayName}
            onChangeText={setDisplayName}
          />
          <TextInput
            style={styles.input}
            placeholder="Major (e.g. Computer Science)"
            placeholderTextColor="#6B7280"
            value={major}
            onChangeText={setMajor}
          />
          <TouchableOpacity style={styles.button} onPress={() => alert('Onboarding Complete! Entering Today tab.')}>
            <Text style={styles.buttonText}>Complete Onboarding (100%)</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090D16',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#111827',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  logo: {
    fontSize: 32,
    fontWeight: '900',
    color: '#6366F1',
    letterSpacing: 2,
    marginBottom: 8,
    textAlign: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#F9FAFB',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#1F2937',
    color: '#F9FAFB',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#6366F1',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
  },
});
