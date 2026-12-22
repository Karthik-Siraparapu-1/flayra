import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Image, Platform } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withTiming, 
  withDelay, 
  withSequence,
  runOnJS
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Audio } from 'expo-av';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SHADOWS } from '../../theme/designSystem';
import { DEFAULT_AVATAR } from '../../config/constants';

const { width, height } = Dimensions.get('window');

export default function FlameMatchOverlay({ currentUser, matchedUser, onClose, onMessageFlow }) {
  const [sound, setSound] = useState(null);
  
  // Animation Values
  const opacity = useSharedValue(0);
  const leftAvatarX = useSharedValue(-width);
  const rightAvatarX = useSharedValue(width);
  const scale = useSharedValue(0.5);
  const textOpacity = useSharedValue(0);

  useEffect(() => {
    playSound();
    
    // Fade in overlay
    opacity.value = withTiming(1, { duration: 400 });

    // Bring avatars together
    leftAvatarX.value = withSpring(-30, { damping: 12 });
    rightAvatarX.value = withSpring(30, { damping: 12 });

    // Pop the whole connected entity
    scale.value = withDelay(400, withSequence(
      withSpring(1.2, { damping: 10 }),
      withSpring(1, { damping: 10 })
    ));

    // Fade in text
    textOpacity.value = withDelay(800, withTiming(1, { duration: 500 }));

    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  const playSound = async () => {
    try {
      // Assuming you have a gentle 'spark/chime' sound in assets. 
      // Fallback logic if it fails is handled by catch.
      const { sound: sparkSound } = await Audio.Sound.createAsync(
        require('../../../assets/placeholder_vibe.mp3') // Bundled silent fallback audio
      );
      setSound(sparkSound);
      await sparkSound.playAsync();
    } catch (err) {
      console.log('Spark sound failed to play (might be missing asset)', err);
    }
  };

  const handleClose = () => {
    opacity.value = withTiming(0, { duration: 300 }, (finished) => {
      if (finished) runOnJS(onClose)();
    });
  };

  const leftAvatarStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: leftAvatarX.value }]
  }));

  const rightAvatarStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: rightAvatarX.value }]
  }));

  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: withTiming(textOpacity.value === 1 ? 0 : 20) }]
  }));

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <BlurView intensity={Platform.OS === 'ios' ? 90 : 100} tint="dark" style={StyleSheet.absoluteFill}>
        <LinearGradient 
          colors={['rgba(255, 42, 94, 0.25)', 'rgba(7, 7, 9, 0.92)', 'rgba(212, 175, 55, 0.22)']} 
          style={StyleSheet.absoluteFill} 
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        
        <View style={styles.content}>
          <Animated.View style={[styles.avatarsContainer, popStyle]}>
             <Animated.View style={[styles.avatarWrapper, styles.leftWrapper, leftAvatarStyle]}>
                <View style={[styles.auraRing, { borderColor: COLORS.rose, ...SHADOWS.glowRose }]} />
                <Image 
                  source={currentUser?.profilePhotos?.[0] ? { uri: currentUser.profilePhotos[0] } : DEFAULT_AVATAR} 
                  style={[styles.avatar, { borderColor: COLORS.rose }]} 
                />
             </Animated.View>

             <Animated.View style={[styles.avatarWrapper, styles.rightWrapper, rightAvatarStyle]}>
                <View style={[styles.auraRing, { borderColor: COLORS.gold, ...SHADOWS.glowGold }]} />
                <Image 
                  source={matchedUser?.profilePhotos?.[0] ? { uri: matchedUser.profilePhotos[0] } : DEFAULT_AVATAR} 
                  style={[styles.avatar, { borderColor: COLORS.gold }]} 
                />
             </Animated.View>
             
             {/* The Crown/Flame in the middle */}
             <View style={styles.sparkCenter}>
                <LinearGradient
                  colors={[COLORS.goldLight, COLORS.gold, COLORS.goldDark]}
                  style={StyleSheet.absoluteFill}
                  borderRadius={32}
                />
                <Icon name="flame" size={32} color="#070709" />
             </View>
          </Animated.View>

          <Animated.View style={[styles.textContainer, textStyle]}>
            <Text style={styles.royalLabel}>MUTUAL PRESTIGE</Text>
            <Text style={styles.matchTitle}>Royal Spark!</Text>
            <Text style={styles.matchSubtitle}>A mutual connection between you and {matchedUser?.firstName} has ignited the court.</Text>
            
            <View style={styles.actions}>
               <TouchableOpacity 
                 activeOpacity={0.85} 
                 style={styles.messageBtn}
                 onPress={onMessageFlow}
               >
                  <LinearGradient colors={[COLORS.goldLight, COLORS.gold, COLORS.goldDark]} style={styles.btnGradient}>
                     <Icon name="sparkles" size={20} color="#070709" style={{marginRight: 8}} />
                     <Text style={styles.btnText}>Enter Private Salon</Text>
                  </LinearGradient>
               </TouchableOpacity>

               <TouchableOpacity activeOpacity={0.6} style={styles.keepSwipingBtn} onPress={handleClose}>
                  <Text style={styles.keepSwipingText}>Return to Court</Text>
               </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </BlurView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24
  },
  avatarsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 180,
    width: '100%',
    position: 'relative'
  },
  avatarWrapper: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftWrapper: { zIndex: 1 },
  rightWrapper: { zIndex: 2 },
  auraRing: {
    position: 'absolute',
    width: 136,
    height: 136,
    borderRadius: 68,
    borderWidth: 3,
    opacity: 0.9
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
  },
  sparkCenter: {
    position: 'absolute',
    zIndex: 3,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#070709',
    ...SHADOWS.glowGold
  },
  textContainer: {
    marginTop: 50,
    alignItems: 'center',
    width: '100%'
  },
  royalLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2.5,
    color: COLORS.gold,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  matchTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: COLORS.white,
    textShadowColor: 'rgba(212, 175, 55, 0.6)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 18,
    marginBottom: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  matchSubtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 36,
    lineHeight: 22,
    maxWidth: 320,
  },
  actions: {
    width: '100%',
    alignItems: 'center',
    gap: 16
  },
  messageBtn: {
    width: '84%',
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    ...SHADOWS.glowGold
  },
  btnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
  },
  btnText: {
    color: '#070709',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  keepSwipingBtn: {
    paddingVertical: 14,
    paddingHorizontal: 28
  },
  keepSwipingText: {
    color: COLORS.goldMuted,
    fontWeight: '800',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1.5
  }
});
