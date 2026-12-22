import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

class HapticService {
  trigger(style = Haptics.ImpactFeedbackStyle.Light) {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  }

  notify(type = Haptics.NotificationFeedbackType.Success) {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(type).catch(() => {});
    }
  }

  lightImpact() {
    this.trigger(Haptics.ImpactFeedbackStyle.Light);
  }

  mediumImpact() {
    this.trigger(Haptics.ImpactFeedbackStyle.Medium);
  }

  heavyImpact() {
    this.trigger(Haptics.ImpactFeedbackStyle.Heavy);
  }

  success() {
    this.notify(Haptics.NotificationFeedbackType.Success);
  }

  error() {
    this.notify(Haptics.NotificationFeedbackType.Error);
  }

  warning() {
    this.notify(Haptics.NotificationFeedbackType.Warning);
  }
}

export default new HapticService();
