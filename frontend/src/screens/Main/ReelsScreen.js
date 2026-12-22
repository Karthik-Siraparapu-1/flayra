import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, FlatList, TouchableOpacity, ActivityIndicator, Image, Platform } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import api from '../../config/api';
import Icon from 'react-native-vector-icons/Ionicons';
import useAuthStore from '../../store/authStore';
import { COLORS, SHADOWS, TYPOGRAPHY, SPACING, ANIMATION } from '../../theme/designSystem';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView, AnimatePresence } from 'moti';
import HapticService from '../../services/HapticService';
import { DEFAULT_AVATAR } from '../../config/constants';

import SoundService from '../../services/SoundService';

const { height, width } = Dimensions.get('window');
const REEL_HEIGHT = height - 90; // Adjust based on bottom tab height

const SingleReel = ({ item, isVisible, onLike }) => {
  const [liked, setLiked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const player = useVideoPlayer(item.videoUrl, player => {
    player.loop = true;
    if (isVisible) {
      player.play();
    }
  });

  useEffect(() => {
    if (isVisible) {
      player.play();
      setIsPlaying(true);
    } else {
      player.pause();
      setIsPlaying(false);
    }
  }, [isVisible, player]);

  const togglePlay = () => {
    if (player.playing) {
      player.pause();
      setIsPlaying(false);
    } else {
      player.play();
      setIsPlaying(true);
    }
    SoundService.playTap();
    HapticService.lightImpact();
  };

  const handleLike = () => {
    HapticService.heavyImpact();
    if (!liked) SoundService.playCrushh();
    setLiked(!liked);
    onLike(item.id, !liked);
  };

  return (
    <View style={styles.reelContainer}>
      <TouchableOpacity activeOpacity={0.9} onPress={togglePlay} style={styles.videoWrapper}>
        <VideoView
          style={styles.video}
          player={player}
          allowsFullscreen={false}
          allowsPictureInPicture={false}
          nativeControls={false}
          contentFit="cover"
        />
      </TouchableOpacity>
      
      <AnimatePresence>
        {!isPlaying && (
           <MotiView 
             from={{ opacity: 0, scale: 0.5 }} 
             animate={{ opacity: 1, scale: 1 }} 
             exit={{ opacity: 0, scale: 0.5 }}
             style={styles.playIconOverlay}
             pointerEvents="none"
           >
              <View style={styles.playIconGlass}>
                <Icon name="play" size={50} color={COLORS.white} />
              </View>
           </MotiView>
        )}
      </AnimatePresence>

      {/* Right Action Bar */}
      <MotiView 
        from={{ opacity: 0, translateX: 50 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ delay: 300, ...ANIMATION.spring.gentle }}
        style={styles.actionsContainer}
      >
        <View style={styles.avatarContainer}>
           <Image source={item.userId?.profilePhotos?.[0] ? { uri: item.userId.profilePhotos[0] } : DEFAULT_AVATAR} style={styles.avatar} />
           <TouchableOpacity style={styles.plusIcon}>
              <Icon name="add" size={14} color={COLORS.white} />
           </TouchableOpacity>
        </View>
        
        <TouchableOpacity style={styles.actionBtn} onPress={handleLike}>
          <MotiView animate={{ scale: liked ? 1.2 : 1 }} transition={ANIMATION.spring.bouncy}>
            <Icon name={liked ? "flame" : "flame-outline"} size={40} color={liked ? COLORS.primary : COLORS.white} />
          </MotiView>
          <Text style={styles.actionText}>{item.likesCount + (liked ? 1 : 0)}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionBtn}>
          <Icon name="chatbubble-ellipses" size={34} color={COLORS.white} style={{...SHADOWS.glowLight}}/>
          <Text style={styles.actionText}>{item.commentsCount}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionBtn}>
          <Icon name="paper-plane" size={34} color={COLORS.white} style={{...SHADOWS.glowLight}}/>
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>
      </MotiView>

      {/* Bottom Info Overlay */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={styles.infoGradient}
      >
        <MotiView 
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 200, ...ANIMATION.spring.fluid }}
          style={styles.infoContainer}
        >
          <Text style={styles.username}>@{item.userId?.username || item.userId?.firstName || 'user'}</Text>
          {item.caption ? <Text style={styles.caption} numberOfLines={2}>{item.caption}</Text> : null}
        </MotiView>
      </LinearGradient>
    </View>
  );
};

export default function ReelsScreen({ navigation }) {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);

  useEffect(() => {
    fetchReels();
  }, []);

  const fetchReels = async () => {
    try {
      const response = await api.get('/reels');
      const formattedReels = response.data.map(r => ({ ...r, id: r._id }));
      setReels(formattedReels);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (reelId, isLiked) => {
      try {
        await api.post(`/reels/${reelId}/like`, { liked: isLiked });
      } catch (e) {
        console.error('Error liking reel:', e);
      }
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems && viewableItems.length > 0) {
      setActiveVideoIndex(viewableItems[0].index);
      HapticService.selection();
    }
  }).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 }).current;

  if (loading) return <View style={styles.loadingContainer}><ActivityIndicator color={COLORS.primary} size="large"/></View>;

  return (
    <View style={styles.container}>
      {reels.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MotiView from={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ alignItems: 'center' }}>
            <Icon name="videocam-outline" size={80} color={COLORS.primary} />
            <Text style={styles.emptyText}>No Reels yet.</Text>
            <TouchableOpacity 
               style={styles.uploadBtn}
               onPress={() => navigation.navigate('ReelsUpload')}
            >
               <Text style={styles.uploadBtnText}>Upload the First Reel</Text>
            </TouchableOpacity>
          </MotiView>
        </View>
      ) : (
        <React.Fragment>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Reels</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ReelsUpload')}>
               <Icon name="add-circle" size={36} color={COLORS.white} style={{...SHADOWS.glowLight}} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={reels}
            keyExtractor={item => item.id}
            renderItem={({ item, index }) => (
              <SingleReel item={item} isVisible={activeVideoIndex === index} onLike={handleLike} />
            )}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            snapToInterval={REEL_HEIGHT}
            snapToAlignment="start"
            decelerationRate="fast"
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            windowSize={3}
            removeClippedSubviews={true}
          />
        </React.Fragment>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  emptyText: { ...TYPOGRAPHY.h2, color: COLORS.white, marginTop: SPACING.md },
  uploadBtn: { marginTop: SPACING.xl, backgroundColor: COLORS.primary, paddingHorizontal: 30, paddingVertical: 15, borderRadius: 25, ...SHADOWS.glowPrimary },
  uploadBtnText: { ...TYPOGRAPHY.h3, color: COLORS.white },
  header: { position: 'absolute', top: 55, left: SPACING.lg, right: SPACING.lg, zIndex: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { ...TYPOGRAPHY.h1, color: COLORS.white, textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  reelContainer: { height: REEL_HEIGHT, width: width, backgroundColor: COLORS.black },
  videoWrapper: { flex: 1 },
  video: { flex: 1 },
  playIconOverlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, justifyContent: 'center', alignItems: 'center', zIndex: 5 },
  playIconGlass: { width: 90, height: 90, borderRadius: 45, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.glassBorder },
  actionsContainer: { position: 'absolute', right: SPACING.md, bottom: 100, alignItems: 'center', zIndex: 10 },
  avatarContainer: { borderWidth: 2, borderColor: COLORS.primary, borderRadius: 30, marginBottom: SPACING.xl, position: 'relative', ...SHADOWS.glowPrimary },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  plusIcon: { position: 'absolute', bottom: -8, right: 18, backgroundColor: COLORS.secondary, width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.white },
  actionBtn: { alignItems: 'center', marginBottom: SPACING.lg },
  actionText: { ...TYPOGRAPHY.body, color: COLORS.white, fontSize: 13, fontWeight: '700', marginTop: 6, textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  infoGradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '35%', justifyContent: 'flex-end', paddingBottom: 110, paddingHorizontal: SPACING.lg, zIndex: 5 },
  infoContainer: { maxWidth: '85%' },
  username: { ...TYPOGRAPHY.h2, color: COLORS.white, marginBottom: SPACING.xs, textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  caption: { ...TYPOGRAPHY.body, color: 'rgba(255,255,255,0.95)', fontSize: 15, textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }
});
