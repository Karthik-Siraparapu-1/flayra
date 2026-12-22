import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

class SoundService {
  constructor() {
    this.soundObject = null;
    this.isMuted = false;
  }

  async playSound(type = 'tap') {
    if (this.isMuted) return;

    try {
      // Haptics feedback per action type
      switch (type) {
        case 'match':
        case 'crushh_chime':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'swipe_right':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'swipe_left':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'send_message':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        default:
          Haptics.selectionAsync();
          break;
      }

      // Safe audio playback (using fallback vibe sound)
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/placeholder_vibe.mp3'),
        { shouldPlay: true, volume: 0.8 }
      );
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      // Audio playback warning fallback
      console.warn(`[SoundService] Sound play note (${type}):`, error?.message || error);
    }
  }

  playTap() {
    this.playSound('tap');
  }

  playSwipeRight() {
    this.playSound('swipe_right');
  }

  playSwipeLeft() {
    this.playSound('swipe_left');
  }

  playMatch() {
    this.playSound('match');
  }

  playCrushh() {
    this.playSound('crushh_chime');
  }

  playSend() {
    this.playSound('send_message');
  }
}

export default new SoundService();
