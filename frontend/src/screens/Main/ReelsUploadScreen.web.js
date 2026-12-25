import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { CLOUDINARY_VIDEO_UPLOAD_URL, CLOUDINARY_UPLOAD_PRESET } from '../../config/cloudinary';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { COLORS, SHADOWS } from '../../theme/designSystem';
import api from '../../config/api';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import MentionInput from '../../components/ui/MentionInput';

export default function ReelsUploadScreen({ navigation }) {
  const { user } = useAuthStore();
  const { colors, isDark } = useAppTheme();
  const [videoUri, setVideoUri] = useState(null);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  const goldText = isDark ? COLORS.goldLight : '#7A5C12';

  const pickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 1,
      videoMaxDuration: 60,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setVideoUri(result.assets[0].uri);
      setVideoUrlInput('');
    }
  };

  const handleUpload = async () => {
    const directUrl = videoUrlInput.trim();
    if (!videoUri && !directUrl) {
      Alert.alert('Select Video', 'Choose a video from your device or paste a video link.');
      return;
    }

    setUploading(true);
    try {
      let finalVideoUrl = directUrl;

      if (!finalVideoUrl && videoUri) {
        const userId = user?._id || user?.id || 'anon';
        const data = new FormData();
        if (Platform.OS === 'web') {
          const blobRes = await fetch(videoUri);
          const blob = await blobRes.blob();
          data.append('file', blob, `reel_${userId}_${Date.now()}.mp4`);
        } else {
          data.append('file', {
            uri: videoUri,
            type: 'video/mp4',
            name: `reel_${userId}_${Date.now()}.mp4`,
          });
        }
        data.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

        const res = await fetch(CLOUDINARY_VIDEO_UPLOAD_URL, {
          method: 'POST',
          body: data,
        });
        const cloudinaryResponse = await res.json();
        if (!cloudinaryResponse.secure_url) {
          throw new Error('Cloudinary upload failed');
        }
        finalVideoUrl = cloudinaryResponse.secure_url;
      }

      await api.post('/reels/upload', {
        videoUrl: finalVideoUrl,
        caption: caption.trim(),
      });

      Alert.alert('Published!', 'Your flick is now live on Flayra!');
      navigation.goBack();
    } catch (e) {
      console.error(e);
      Alert.alert('Upload Failed', 'Could not upload right now. You can also paste a direct MP4 link.');
    } finally {
      setUploading(false);
    }
  };

  const previewSource = videoUrlInput.trim() || videoUri;

  return (
    <FluidBackground variant="royal">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.innerWrap}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={[
                styles.closeBtn,
                {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Icon name="close" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.eyebrow, { color: goldText }]}>CREATOR STUDIO</Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Publish Flick</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.studioGrid}>
              {/* Left / Top: Video Dropzone or Live Preview */}
              <View style={styles.mediaCol}>
                {!previewSource ? (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={[
                      styles.dropzone,
                      {
                        backgroundColor: isDark ? 'rgba(20,18,24,0.88)' : '#FFFFFF',
                        borderColor: colors.goldBorder,
                      },
                    ]}
                    onPress={pickVideo}
                  >
                    <LinearGradient
                      colors={['#F5E298', '#D4AF37']}
                      style={styles.iconCircle}
                    >
                      <Icon name="videocam" size={32} color="#09090B" />
                    </LinearGradient>
                    <Text style={[styles.dropTitle, { color: colors.textPrimary }]}>
                      Choose a Video
                    </Text>
                    <Text style={[styles.dropSub, { color: colors.textSecondary }]}>
                      MP4 / MOV • Up to 60 seconds • 9:16 recommended
                    </Text>
                    <View style={[styles.pickPill, { borderColor: colors.goldBorder }]}>
                      <Icon name="cloud-upload-outline" size={16} color={goldText} />
                      <Text style={{ color: goldText, fontWeight: '800', fontSize: 12 }}>
                        Browse Files
                      </Text>
                    </View>
                  </TouchableOpacity>
                ) : (
                  <View style={[styles.previewCard, { borderColor: colors.goldBorder }]}>
                    {Platform.OS === 'web' ? (
                      <video
                        src={previewSource}
                        controls
                        muted
                        loop
                        playsInline
                        style={{ width: '100%', height: '100%', objectFit: 'cover', background: '#09090B' }}
                      />
                    ) : (
                      <View style={styles.nativePlaceholder}>
                        <Icon name="play-circle" size={56} color={COLORS.gold} />
                      </View>
                    )}
                    <TouchableOpacity style={styles.changeBtn} onPress={pickVideo}>
                      <Icon name="refresh" size={15} color="#FFFFFF" />
                      <Text style={styles.changeBtnText}>Change</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Right / Bottom: Details Form */}
              <View style={styles.formCol}>
                <AnimatedGlassCard variant="royal" style={styles.formCard}>
                  <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>
                    Flick Details
                  </Text>

                  <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                    DIRECT VIDEO URL (OPTIONAL)
                  </Text>
                  <TextInput
                    value={videoUrlInput}
                    onChangeText={(txt) => {
                      setVideoUrlInput(txt);
                      if (txt.trim()) setVideoUri(null);
                    }}
                    placeholder="https://example.com/clip.mp4"
                    placeholderTextColor={colors.textMuted}
                    style={[
                      styles.urlInput,
                      {
                        color: colors.textPrimary,
                        borderColor: colors.glassBorder,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F8F5EC',
                      },
                    ]}
                  />

                  <Text style={[styles.fieldLabel, { color: colors.textMuted, marginTop: 14 }]}>
                    CAPTION (SUPPORTS @MENTIONS & #HASHTAGS)
                  </Text>
                  <MentionInput
                    value={caption}
                    onChangeText={setCaption}
                    placeholder="Drop your vibe, @mention friends, or add #hashtags..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    style={[
                      styles.captionInput,
                      {
                        color: colors.textPrimary,
                        borderColor: colors.glassBorder,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F8F5EC',
                      },
                    ]}
                  />

                  <TouchableOpacity
                    activeOpacity={0.85}
                    disabled={uploading}
                    onPress={handleUpload}
                    style={{ marginTop: 20 }}
                  >
                    <LinearGradient
                      colors={['#F5E298', '#D4AF37']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.publishBtn}
                    >
                      <Icon name="paper-plane" size={16} color="#09090B" />
                      <Text style={styles.publishText}>
                        {uploading ? 'Publishing...' : 'Publish Flick'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </AnimatedGlassCard>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  innerWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({ web: { maxWidth: 960, alignSelf: 'center' } }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 54 : 24,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -0.3 },
  content: { paddingHorizontal: 20, paddingBottom: 60 },
  studioGrid: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    flexWrap: 'wrap',
    gap: 20,
  },
  mediaCol: { flex: 1, minWidth: 280 },
  formCol: { flex: 1, minWidth: 280 },
  dropzone: {
    minHeight: 360,
    borderRadius: 24,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    ...SHADOWS.glowGold,
  },
  dropTitle: { fontSize: 20, fontWeight: '900', marginBottom: 6 },
  dropSub: { fontSize: 13, textAlign: 'center', marginBottom: 18, lineHeight: 19 },
  pickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  previewCard: {
    height: 400,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: '#09090B',
  },
  nativePlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  changeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,0,0,0.68)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  changeBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  formCard: { padding: 20 },
  sectionLabel: { fontSize: 18, fontWeight: '900', marginBottom: 16 },
  fieldLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 6 },
  urlInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  captionInput: {
    minHeight: 110,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  publishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    borderRadius: 14,
    ...SHADOWS.glowGold,
  },
  publishText: { color: '#09090B', fontWeight: '900', fontSize: 15 },
});
