import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import api from '../../config/api';
import { COLORS } from '../../theme/designSystem';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import PremiumButton from '../../components/ui/PremiumButton';
import PremiumInput from '../../components/ui/PremiumInput';
import FluidBackground from '../../components/ui/FluidBackground';
import RoyalBadge from '../../components/ui/RoyalBadge';
import SelectDropdown from '../../components/ui/SelectDropdown';
import PhotoEditorModal from '../../components/ui/PhotoEditorModal';
import ThemeToggle from '../../components/ui/ThemeToggle';

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

const BRANCH_OPTIONS = [
  'Computer Science & Engineering (CSE)',
  'CSE — AI & Machine Learning (AIML)',
  'CSE — Data Science',
  'CSE — Cyber Security',
  'Information Technology (IT)',
  'Electronics & Communication (ECE)',
  'Electrical & Electronics (EEE)',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Biotechnology',
  'Aerospace Engineering',
  'Architecture',
  'BBA / Management',
  'MBA',
  'B.Com / Finance',
  'Economics',
  'Psychology',
  'Design & Arts',
  'Law (LLB)',
  'Medicine / MBBS',
  'Pharmacy',
  'Other',
];

const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Masters / PG',
  'PhD / Research',
  'Alumni',
];

const INTEREST_OPTIONS = [
  'Coding',
  'AI / ML',
  'Music',
  'Travel',
  'Photography',
  'Fitness',
  'Gaming',
  'Movies',
  'Reading',
  'Art & Design',
  'Dance',
  'Sports',
  'Cricket',
  'Coffee',
  'Cooking',
  'Fashion',
  'Startups',
  'Podcasts',
  'Nature',
  'Anime',
  'Foodie',
  'Stand-up Comedy',
];

const HOMETOWN_OPTIONS = [
  'Rajkot',
  'Ahmedabad',
  'Surat',
  'Vadodara',
  'Mumbai',
  'Pune',
  'Delhi / NCR',
  'Bengaluru',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Jaipur',
  'Visakhapatnam',
  'Vijayawada',
  'Kochi',
  'Chandigarh',
  'Indore',
  'Lucknow',
  'Other',
];

const AURA_OPTIONS = ['Radiant Rose', 'Midnight Gold', 'Electric Violet', 'Classic Purple'];
const INTENT_OPTIONS = [
  'Campus Soulmate',
  'Deep Conversations',
  'Late Night Vibes',
  'Casual Connections',
  'Not Sure Yet',
];

export default function ProfileSetupScreen() {
  const { user, updateUser } = useAuthStore();
  const { colors } = useAppTheme();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [rawPhotoUri, setRawPhotoUri] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [photo, setPhoto] = useState(user?.profilePhotos?.[0] || null);
  const [usernameStatus, setUsernameStatus] = useState(null);

  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    nickname: user?.nickname || '',
    age: user?.age ? String(user.age) : '',
    gender: user?.gender || 'Male',
    branch: user?.branch || '',
    year: user?.academicYear || '',
    interests: Array.isArray(user?.interests) ? user.interests : [],
    hometown: user?.hometown || '',
    auraType: user?.auraType || 'Midnight Gold',
    romanticIntent: user?.romanticIntent || 'Campus Soulmate',
    bio: user?.bio || '',
  });

  // Live debounced unique username check
  useEffect(() => {
    const cleaned = formData.nickname.trim();
    if (!cleaned) {
      setUsernameStatus(null);
      return;
    }
    setUsernameStatus({ checking: true, available: null, suggestions: [] });
    const timer = setTimeout(async () => {
      try {
        const excludeId = user?._id || user?.id || '';
        const { data } = await api.get(
          `/auth/check-username?username=${encodeURIComponent(cleaned)}&excludeUserId=${encodeURIComponent(excludeId)}`
        );
        setUsernameStatus({ ...data, checking: false });
      } catch {
        setUsernameStatus(null);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [formData.nickname, user?._id, user?.id]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: Platform.OS !== 'web',
      aspect: [1, 1],
      quality: 0.9,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setRawPhotoUri(result.assets[0].uri);
      setEditorOpen(true);
    }
  };

  const handleSaveEditedPhoto = (editedUri) => {
    setPhoto(editedUri);
    setEditorOpen(false);
  };

  const handleSetup = async () => {
    setErrorMsg('');
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.age.trim()) {
      setErrorMsg('First Name, Last Name, and Age are required.');
      return;
    }
    const parsedAge = parseInt(formData.age, 10);
    if (Number.isNaN(parsedAge) || parsedAge < 18 || parsedAge > 99) {
      setErrorMsg('Please enter a valid age (18+).');
      return;
    }
    if (usernameStatus && usernameStatus.available === false) {
      setErrorMsg(usernameStatus.reason || 'Please choose an available username.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        nickname: formData.nickname.trim(),
        age: parsedAge,
        gender: formData.gender,
        branch: formData.branch,
        academicYear: formData.year,
        interests: formData.interests,
        hobbies: formData.interests,
        hometown: formData.hometown,
        auraType: formData.auraType,
        romanticIntent: formData.romanticIntent,
        bio: formData.bio.trim(),
        profilePhotos: photo ? [photo] : [],
        mapVisibility: true,
        profileCompleted: true,
      };

      const { data: updatedUser } = await api.put('/user/update', payload);
      updateUser({ ...updatedUser, profileCompleted: true });
    } catch (error) {
      const apiErr = error?.response?.data;
      if (apiErr?.suggestions) {
        setUsernameStatus({
          available: false,
          reason: apiErr.error,
          suggestions: apiErr.suggestions,
          checking: false,
        });
      }
      const message = apiErr?.error || 'Could not save profile details. Please try again.';
      setErrorMsg(message);
      Alert.alert('Setup Failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FluidBackground variant="royal">
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ThemeToggle style={{ marginBottom: 18 }} />

          <View style={styles.header}>
            <RoyalBadge title="STEP 2 OF 2" icon="sparkles" variant="gold" size="small" style={{ marginBottom: 12 }} />
            <Text style={[styles.title, { color: colors.textPrimary }]}>Complete Your Profile</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Customize your campus identity, vibe &amp; photo
            </Text>
          </View>

          <TouchableOpacity activeOpacity={0.8} style={styles.imagePickerWrapper} onPress={pickImage}>
            <View
              style={[
                styles.imagePicker,
                { borderColor: colors.goldBorder, backgroundColor: 'rgba(212,175,55,0.08)' },
              ]}
            >
              {photo ? (
                <Image source={{ uri: photo }} style={styles.profileImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Icon name="camera-outline" size={30} color={colors.gold} />
                  <Text style={[styles.imagePlaceholderText, { color: colors.goldLight }]}>Add Photo</Text>
                </View>
              )}
            </View>
            <View style={[styles.editBadge, { backgroundColor: colors.gold, borderColor: colors.background }]}>
              <Icon name="color-wand-outline" size={13} color="#09090B" />
            </View>
          </TouchableOpacity>
          {photo && (
            <TouchableOpacity
              onPress={() => {
                setRawPhotoUri(rawPhotoUri || photo);
                setEditorOpen(true);
              }}
              style={styles.reEditBtn}
            >
              <Text style={[styles.reEditText, { color: colors.goldLight }]}>
                Resize, Crop &amp; Filters
              </Text>
            </TouchableOpacity>
          )}

          {/* Basic Information */}
          <AnimatedGlassCard style={styles.formSection} variant="royal">
            <Text style={[styles.sectionTitle, { color: colors.goldLight }]}>Basic Information</Text>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <PremiumInput
                  label="First Name"
                  placeholder="Karthik"
                  value={formData.firstName}
                  onChangeText={(txt) => setFormData({ ...formData, firstName: txt })}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PremiumInput
                  label="Last Name"
                  placeholder="S"
                  value={formData.lastName}
                  onChangeText={(txt) => setFormData({ ...formData, lastName: txt })}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <PremiumInput
                  label="Unique Username"
                  icon="at-outline"
                  placeholder="karthik.campus"
                  autoCapitalize="none"
                  value={formData.nickname}
                  onChangeText={(txt) => setFormData({ ...formData, nickname: txt.replace(/\s/g, '') })}
                />
              </View>
              <View style={{ width: 96 }}>
                <PremiumInput
                  label="Age"
                  keyboardType="numeric"
                  maxLength={2}
                  placeholder="20"
                  value={formData.age}
                  onChangeText={(txt) => setFormData({ ...formData, age: txt.replace(/[^0-9]/g, '') })}
                />
              </View>
            </View>

            {usernameStatus && !usernameStatus.checking && (
              <View style={styles.usernameFeedback}>
                <Text
                  style={[
                    styles.usernameStatusText,
                    { color: usernameStatus.available ? COLORS.success : COLORS.error },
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
                        onPress={() => setFormData({ ...formData, nickname: sug })}
                        style={[styles.suggestionChip, { borderColor: colors.goldBorder }]}
                      >
                        <Text style={[styles.suggestionText, { color: colors.goldLight }]}>@{sug}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            )}

            <SelectDropdown
              label="Gender"
              icon="person-outline"
              placeholder="Select gender"
              options={GENDER_OPTIONS}
              value={formData.gender}
              searchable={false}
              onSelect={(val) => setFormData({ ...formData, gender: val })}
            />
          </AnimatedGlassCard>

          {/* Academic Details */}
          <AnimatedGlassCard style={styles.formSection} variant="royal" delay={80}>
            <Text style={[styles.sectionTitle, { color: colors.goldLight }]}>Academic Details</Text>
            <SelectDropdown
              label="Branch / Major"
              icon="book-outline"
              placeholder="Choose your branch or major"
              options={BRANCH_OPTIONS}
              value={formData.branch}
              allowCustom
              onSelect={(val) => setFormData({ ...formData, branch: val })}
            />
            <SelectDropdown
              label="Academic Year"
              icon="calendar-outline"
              placeholder="Choose your year"
              options={YEAR_OPTIONS}
              value={formData.year}
              searchable={false}
              onSelect={(val) => setFormData({ ...formData, year: val })}
            />
          </AnimatedGlassCard>

          {/* About You */}
          <AnimatedGlassCard style={styles.formSection} variant="royal" delay={140}>
            <Text style={[styles.sectionTitle, { color: colors.goldLight }]}>About You</Text>
            <SelectDropdown
              label="Interests"
              icon="heart-outline"
              placeholder="Pick up to 8 interests"
              options={INTEREST_OPTIONS}
              value={formData.interests}
              multiple
              maxSelect={8}
              allowCustom
              onSelect={(val) => setFormData({ ...formData, interests: val })}
            />
            <SelectDropdown
              label="Hometown"
              icon="location-outline"
              placeholder="Select your city"
              options={HOMETOWN_OPTIONS}
              value={formData.hometown}
              allowCustom
              onSelect={(val) => setFormData({ ...formData, hometown: val })}
            />
            <SelectDropdown
              label="Aura Vibe"
              icon="color-palette-outline"
              placeholder="Select your aura"
              options={AURA_OPTIONS}
              value={formData.auraType}
              searchable={false}
              onSelect={(val) => setFormData({ ...formData, auraType: val })}
            />
            <SelectDropdown
              label="Looking For / Intent"
              icon="sparkles-outline"
              placeholder="What brings you to Flayra?"
              options={INTENT_OPTIONS}
              value={formData.romanticIntent}
              searchable={false}
              onSelect={(val) => setFormData({ ...formData, romanticIntent: val })}
            />
            <PremiumInput
              label="Bio"
              placeholder="Tell your campus a bit about yourself..."
              multiline
              maxLength={220}
              value={formData.bio}
              onChangeText={(txt) => setFormData({ ...formData, bio: txt })}
            />
            <Text style={[styles.charCount, { color: colors.textMuted }]}>
              {formData.bio.length}/220
            </Text>
          </AnimatedGlassCard>

          {errorMsg ? (
            <View style={styles.errorBanner}>
              <Icon name="alert-circle-outline" size={16} color="#FCA5A5" style={{ marginRight: 8 }} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          <PremiumButton
            title={loading ? 'Saving...' : 'Enter Flayra'}
            onPress={handleSetup}
            variant="gold"
            style={styles.mainButton}
          />
          <View style={{ height: 48 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <PhotoEditorModal
        visible={editorOpen}
        uri={rawPhotoUri || photo}
        onCancel={() => setEditorOpen(false)}
        onSave={handleSaveEditedPhoto}
      />
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: 24,
    paddingTop: 40,
    width: '100%',
    ...Platform.select({
      web: { maxWidth: 560, alignSelf: 'center' },
    }),
  },
  header: { marginBottom: 24, alignItems: 'center' },
  title: { fontSize: 30, fontWeight: '900', marginBottom: 6, textAlign: 'center' },
  subtitle: { fontSize: 15, fontWeight: '500', textAlign: 'center' },
  imagePickerWrapper: { alignSelf: 'center', marginBottom: 10, position: 'relative' },
  imagePicker: {
    width: 118,
    height: 118,
    borderRadius: 59,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  profileImage: { width: 118, height: 118, borderRadius: 59 },
  imagePlaceholder: { justifyContent: 'center', alignItems: 'center' },
  imagePlaceholderText: { fontWeight: '700', marginTop: 6, fontSize: 12 },
  editBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  reEditBtn: { alignSelf: 'center', marginBottom: 22 },
  reEditText: { fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },
  formSection: { marginBottom: 20, padding: 22 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 16, letterSpacing: 0.4 },
  row: { flexDirection: 'row', gap: 12 },
  usernameFeedback: { marginTop: -8, marginBottom: 14 },
  usernameStatusText: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  suggestionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  suggestionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'rgba(212,175,55,0.08)',
  },
  suggestionText: { fontSize: 12, fontWeight: '700' },
  charCount: { textAlign: 'right', fontSize: 11, marginTop: -10, marginBottom: 4 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  errorText: { flex: 1, color: '#FCA5A5', fontSize: 13, fontWeight: '600' },
  mainButton: { marginTop: 4 },
});
