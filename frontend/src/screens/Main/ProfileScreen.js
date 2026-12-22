import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Image, Dimensions, ImageBackground, Alert, Linking } from 'react-native';
import useAuthStore from '../../store/authStore';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SHADOWS, TYPOGRAPHY, SPACING, SIZES, ANIMATION } from '../../theme/designSystem';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MotiView, AnimatePresence } from 'moti';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import RoyalBadge from '../../components/ui/RoyalBadge';
import ParticleBackground from '../../components/ui/ParticleBackground';
import PulseRing from '../../components/ui/PulseRing';
import SoundService from '../../services/SoundService';
import api from '../../config/api';
import HapticService from '../../services/HapticService';

const { width, height } = Dimensions.get('window');

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateUser } = useAuthStore();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditingVibe, setIsEditingVibe] = useState(false);
  const [tempAura, setTempAura] = useState(user?.auraType || 'Midnight Gold');
  const [tempIntent, setTempIntent] = useState(user?.romanticIntent || 'Campus Soulmate');

  const AURA_TYPES = ['Radiant Rose', 'Midnight Gold', 'Electric Violet', 'Classic Purple'];
  const INTENTS = ['Deep Conversations', 'Campus Soulmate', 'Late Night Vibes', 'Casual Connections', 'Not Sure Yet'];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/user/profile');
        if(response.data) updateUser(response.data);
      } catch (err) {
        console.error("Failed to fetch latest profile data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.get('/user/analytics');
      setAnalytics(response.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveVibe = async () => {
    try {
      HapticService.heavyImpact();
      SoundService.playTap();
      setLoading(true);
      const res = await api.put('/user/update', {
        auraType: tempAura,
        romanticIntent: tempIntent
      });
      if(updateUser) updateUser(res.data);
      setIsEditingVibe(false);
    } catch (e) {
      console.error('Failed to update vibe:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.modalOverlay}>
      <TouchableOpacity 
        style={styles.closeArea} 
        activeOpacity={1} 
        onPress={() => { SoundService.playTap(); navigation.goBack(); }}
       >
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
      </TouchableOpacity>
      
      <MotiView 
        from={{ translateX: width }}
        animate={{ translateX: 0 }}
        transition={{ type: 'spring', damping: 22, stiffness: 120 }}
        style={styles.drawerContainer}
      >
        <ImageBackground
          source={require('../../../assets/images/profile_hero_bg.jpg')}
          style={StyleSheet.absoluteFillObject}
          resizeMode="cover"
        >
          <LinearGradient
            colors={['rgba(19, 16, 28, 0.85)', 'rgba(7, 7, 9, 0.95)', '#070709']}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <ParticleBackground count={12} color={COLORS.gold} />

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <TouchableOpacity onPress={() => { SoundService.playTap(); navigation.goBack(); }} style={styles.drawerCloseBtn}>
               <Icon name="chevron-forward" size={24} color={COLORS.gold} />
            </TouchableOpacity>

            <View style={styles.header}>
              <PulseRing size={110} color={COLORS.gold} duration={2400}>
                {user?.profilePhotos?.[0] ? (
                  <Image source={{ uri: user.profilePhotos[0] }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarFallback}>
                     <Text style={styles.avatarInitial}>{user?.firstName?.charAt(0)}</Text>
                  </View>
                )}
                <TouchableOpacity style={styles.editAvatarBtn} onPress={() => { HapticService.lightImpact(); SoundService.playTap(); }}>
                  <Icon name="camera" size={14} color="#070709" />
                </TouchableOpacity>
              </PulseRing>
              <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
              <Text style={styles.userBio}>@{user?.nickname || 'noble_student'}</Text>
              <RoyalBadge 
                title={user?.university || 'University Elite'} 
                icon="sparkles" 
                variant="gold" 
                size="small" 
                style={{ marginTop: 6 }} 
              />
            </View>

            {/* Stats Section */}
            <AnimatedGlassCard delay={100} style={styles.statsCard} variant="royal">
              <View style={styles.statItem}>
                 <Text style={[styles.statValue, { color: COLORS.gold }]}>{user?.crushhVotes || 0}</Text>
                 <Text style={styles.statLabel}>Crushh Votes</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                 <Text style={styles.statValue}>{user?.blindDatesCompleted || 0}</Text>
                 <Text style={styles.statLabel}>Blind Dates</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                 <Text style={styles.statValue}>{user?.mutualCount || 0}</Text>
                 <Text style={styles.statLabel}>Mutuals</Text>
              </View>
            </AnimatedGlassCard>

            {/* Crushh Secret Button */}
            <MotiView from={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 180, ...ANIMATION.spring.royal }}>
              <TouchableOpacity 
                style={styles.crushhListBtn} 
                onPress={() => {
                  HapticService.mediumImpact();
                  SoundService.playTap();
                  navigation.navigate('MyCrushhList');
                }}
                activeOpacity={0.85}
              >
                <LinearGradient colors={['rgba(212, 175, 55, 0.18)', 'rgba(255, 42, 94, 0.15)']} style={StyleSheet.absoluteFill} borderRadius={16} />
                <Icon name="lock-closed" size={20} color={COLORS.gold} />
                <Text style={styles.crushhListBtnText}>My Secret Crushh Enclave</Text>
                <Icon name="chevron-forward" size={18} color={COLORS.gold} style={{ marginLeft: 'auto' }} />
              </TouchableOpacity>
            </MotiView>

            <View style={styles.content}>
              {/* Elite Social Insights Section */}
              <View style={styles.sectionHeader}>
                 <Text style={styles.sectionTitle}>Royal Social Insights</Text>
                 <RoyalBadge title={analytics?.socialTier || 'Elite Order'} icon="trophy" variant="crown" size="small" />
              </View>

              {loading ? (
                <ActivityIndicator color={COLORS.gold} style={{ marginVertical: 20 }} />
              ) : (
                <AnimatedGlassCard delay={260} style={styles.insightsCard} variant="royal">
                  <View style={styles.insightRow}>
                     <View style={styles.insightItem}>
                        <Icon name="trending-up" size={20} color={COLORS.success} />
                        <Text style={styles.insightValue}>{analytics?.stats?.discoveryRate || '0%'}</Text>
                        <Text style={styles.insightLabel}>Discovery Rate</Text>
                     </View>
                     <View style={styles.insightItem}>
                        <Icon name="shield-checkmark" size={20} color={COLORS.primary} />
                        <Text style={styles.insightValue}>{analytics?.stats?.matchQuality || 'N/A'}</Text>
                        <Text style={styles.insightLabel}>Match Quality</Text>
                     </View>
                  </View>
                  
                  <View style={styles.divider} />
                  
                  <Text style={styles.recTitle}>AI Optimization Tips</Text>
                  {analytics?.recommendations?.map((rec, i) => (
                    <View key={i} style={styles.recItem}>
                       <Icon name="sparkles" size={14} color={COLORS.accentPurple} style={{marginRight: 8}} />
                       <Text style={styles.recText}>{rec}</Text>
                    </View>
                  ))}
                </AnimatedGlassCard>
              )}

              {/* Aura Vibe Section */}
              <View style={styles.sectionHeader}>
                 <Text style={styles.sectionTitle}>Personal Aura Vibe</Text>
                 <TouchableOpacity onPress={() => { SoundService.playTap(); setIsEditingVibe(!isEditingVibe); }} style={styles.editVibeBtn}>
                    <Text style={styles.editVibeText}>{isEditingVibe ? "Cancel" : "Edit Vibe"}</Text>
                 </TouchableOpacity>
              </View>

              <AnimatePresence>
                {isEditingVibe ? (
                  <MotiView
                    key="edit"
                    from={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <AnimatedGlassCard style={styles.vibeCard}>
                      <Text style={styles.editLabel}>SELECT YOUR AURA</Text>
                      <View style={styles.editGrid}>
                         {AURA_TYPES.map(aura => (
                           <TouchableOpacity 
                             key={aura} 
                             style={[styles.editTag, tempAura === aura && styles.editTagActive]}
                             onPress={() => { HapticService.lightImpact(); SoundService.playTap(); setTempAura(aura); }}
                           >
                             <Text style={[styles.editTagText, tempAura === aura && styles.editTagTextActive]}>{aura}</Text>
                           </TouchableOpacity>
                         ))}
                      </View>

                      <Text style={[styles.editLabel, { marginTop: 15 }]}>RELATIONSHIP INTENT</Text>
                      <View style={styles.editGrid}>
                         {INTENTS.map(intent => (
                           <TouchableOpacity 
                             key={intent} 
                             style={[styles.editTag, tempIntent === intent && styles.editTagActive]}
                             onPress={() => { HapticService.lightImpact(); SoundService.playTap(); setTempIntent(intent); }}
                           >
                             <Text style={[styles.editTagText, tempIntent === intent && styles.editTagTextActive]}>{intent}</Text>
                           </TouchableOpacity>
                         ))}
                      </View>

                      <TouchableOpacity style={styles.saveVibeBtn} onPress={handleSaveVibe}>
                         <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={StyleSheet.absoluteFill} borderRadius={12} />
                         <Text style={styles.saveVibeText}>Spark My Profile</Text>
                      </TouchableOpacity>
                    </AnimatedGlassCard>
                  </MotiView>
                ) : (
                  <MotiView
                    key="view"
                    from={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <AnimatedGlassCard style={styles.vibeCard}>
                       <View style={styles.vibeContainer}>
                          {user?.auraType && (
                            <View style={[styles.vibeTag, { borderColor: COLORS.accentPurple, backgroundColor: 'rgba(176, 38, 255, 0.1)' }]}>
                               <Icon name="color-palette" size={12} color={COLORS.accentPurple} style={{marginRight: 4}} />
                               <Text style={[styles.vibeTagText, { color: COLORS.accentPurple }]}>{user.auraType}</Text>
                            </View>
                          )}
                          {user?.romanticIntent && (
                            <View style={[styles.vibeTag, { borderColor: COLORS.accentPink, backgroundColor: 'rgba(255, 42, 85, 0.1)' }]}>
                               <Icon name="heart-half" size={12} color={COLORS.accentPink} style={{marginRight: 4}} />
                               <Text style={[styles.vibeTagText, { color: COLORS.accentPink }]}>{user.romanticIntent}</Text>
                            </View>
                          )}
                          {!user?.auraType && !user?.romanticIntent && ['Romantic', 'Elite', 'Ambitious'].map((vibe, idx) => (
                            <View key={idx} style={[styles.vibeTag, { borderColor: COLORS.primary, backgroundColor: 'rgba(10, 132, 255, 0.1)' }]}>
                               <Text style={[styles.vibeTagText, { color: COLORS.primary }]}>{vibe}</Text>
                            </View>
                          ))}
                       </View>
                    </AnimatedGlassCard>
                  </MotiView>
                )}
              </AnimatePresence>

              <View style={styles.detailsSection}>
                <AnimatedGlassCard delay={400} style={styles.infoCard}>
                  <View style={styles.infoItem}>
                    <Icon name="at-circle-outline" size={20} color={COLORS.textMuted} style={{marginRight: 12}} />
                    <View>
                      <Text style={styles.infoLabel}>Username</Text>
                      <Text style={styles.infoValue}>@{user?.nickname || user?.username || 'not_set'}</Text>
                    </View>
                  </View>
                </AnimatedGlassCard>

                <AnimatedGlassCard delay={500} style={styles.infoCard}>
                  <View style={styles.infoItem}>
                    <Icon name="mail-outline" size={20} color={COLORS.textMuted} style={{marginRight: 12}} />
                    <View>
                      <Text style={styles.infoLabel}>Email Address</Text>
                      <Text style={styles.infoValue}>{user?.email}</Text>
                    </View>
                  </View>
                </AnimatedGlassCard>
              </View>
            </View>

            <TouchableOpacity 
              activeOpacity={0.7} 
              style={styles.logoutButton} 
              onPress={() => { SoundService.playTap(); logout(); }}
            >
               <Icon name="log-out-outline" size={20} color="#fca5a5" style={{marginRight: 8}} />
               <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>

            <View style={styles.legalRow}>
              <TouchableOpacity onPress={() => Linking.openURL('https://karthik-siraparapu-1.github.io/flayra/privacy.html')}>
                <Text style={styles.legalLink}>Privacy Policy</Text>
              </TouchableOpacity>
              <Text style={styles.legalDot}>•</Text>
              <TouchableOpacity onPress={() => Linking.openURL('https://karthik-siraparapu-1.github.io/flayra/terms.html')}>
                <Text style={styles.legalLink}>Terms of Service</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.deleteAccountBtn}
              onPress={() => {
                Alert.alert(
                  'Delete Account',
                  'This will permanently delete your profile, matches, messages, reels, and votes. This action cannot be undone.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Delete Forever',
                      style: 'destructive',
                      onPress: async () => {
                        try {
                          await api.delete('/user/account');
                          logout();
                        } catch {
                          Alert.alert('Error', 'Could not delete account right now. Please try again.');
                        }
                      }
                    }
                  ]
                );
              }}
            >
              <Icon name="trash-outline" size={16} color={COLORS.textMuted} style={{ marginRight: 6 }} />
              <Text style={styles.deleteAccountText}>Delete Account</Text>
            </TouchableOpacity>
          </ScrollView>
        </ImageBackground>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, flexDirection: 'row', backgroundColor: 'transparent' },
  closeArea: { flex: 0.2, height: '100%' },
  drawerContainer: { flex: 0.8, height: '100%', backgroundColor: COLORS.background, ...SHADOWS.royalCard, borderLeftWidth: 1, borderLeftColor: COLORS.goldBorder, overflow: 'hidden' },
  drawerCloseBtn: { position: 'absolute', top: 60, left: 10, zIndex: 10, padding: 10 },
  scrollContent: { paddingHorizontal: SPACING.lg, paddingBottom: 40, paddingTop: 60 },
  header: { alignItems: 'center', marginTop: 40, marginBottom: 30 },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  avatarFallback: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontSize: 44, fontWeight: '900', color: COLORS.gold },
  editAvatarBtn: { position: 'absolute', bottom: 0, right: 0, backgroundColor: COLORS.gold, width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: COLORS.background },
  name: { ...TYPOGRAPHY.h2, color: COLORS.white, marginTop: SPACING.md, marginBottom: 4 },
  userBio: { ...TYPOGRAPHY.body, color: COLORS.goldLight, marginBottom: SPACING.xs },
  statsCard: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: SPACING.md, marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.goldBorder },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 20, fontWeight: '900', color: COLORS.white },
  statLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '700', marginTop: 4, textTransform: 'uppercase' },
  statDivider: { width: 1, height: '50%', backgroundColor: COLORS.goldBorder },
  crushhListBtn: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderRadius: SIZES.radiusMedium, marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.goldBorder, overflow: 'hidden' },
  crushhListBtnText: { color: COLORS.goldLight, fontSize: 15, fontWeight: '800', marginLeft: 10, letterSpacing: 0.5 },
  content: { flex: 1 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: COLORS.white, letterSpacing: 0.5 },
  insightsCard: { padding: SPACING.md, marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.goldBorder },
  insightRow: { flexDirection: 'row', justifyContent: 'space-around' },
  insightItem: { alignItems: 'center' },
  insightValue: { fontSize: 16, fontWeight: '900', color: COLORS.white, marginVertical: 4 },
  insightLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '800', textTransform: 'uppercase' },
  divider: { height: 1, backgroundColor: COLORS.glassBorder, marginVertical: SPACING.md },
  recTitle: { fontSize: 13, fontWeight: '900', color: COLORS.white, marginBottom: 8 },
  recItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  recText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  vibeCard: { padding: SPACING.md, marginBottom: SPACING.lg, overflow: 'hidden' },
  vibeContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vibeTag: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  vibeTagText: { fontWeight: '700', fontSize: 11 },
  editVibeBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  editVibeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  editLabel: { fontSize: 10, fontWeight: '900', color: COLORS.textMuted, letterSpacing: 1, marginBottom: 10 },
  editGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.md },
  editTag: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: COLORS.glassBorder, backgroundColor: 'rgba(255,255,255,0.05)' },
  editTagActive: { borderColor: COLORS.primary, backgroundColor: 'rgba(10, 132, 255, 0.2)' },
  editTagText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  editTagTextActive: { color: COLORS.white, fontWeight: 'bold' },
  saveVibeBtn: { marginTop: SPACING.sm, paddingVertical: 14, borderRadius: 12, alignItems: 'center', overflow: 'hidden' },
  saveVibeText: { color: COLORS.white, fontWeight: '900', fontSize: 14, letterSpacing: 0.5 },
  detailsSection: { gap: SPACING.sm },
  infoCard: { padding: SPACING.md },
  infoItem: { flexDirection: 'row', alignItems: 'center' },
  infoLabel: { fontSize: 10, fontWeight: '800', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: '700', color: COLORS.white },
  logoutButton: { height: 55, flexDirection: 'row', backgroundColor: 'rgba(244,63,94,0.1)', borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: SPACING.xl, marginBottom: SPACING.md, borderWidth: 1, borderColor: 'rgba(244,63,94,0.2)' },
  logoutText: { color: '#fca5a5', fontSize: 15, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  legalRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: SPACING.sm, marginBottom: SPACING.md },
  legalLink: { color: COLORS.goldLight, fontSize: 12, fontWeight: '700' },
  legalDot: { color: COLORS.textMuted, fontSize: 12 },
  deleteAccountBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 12, marginBottom: SPACING.xl },
  deleteAccountText: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' }
});
