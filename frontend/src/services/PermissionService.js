import { Platform, Linking, AccessibilityInfo } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';
import { Audio } from 'expo-av';
import * as Device from 'expo-device';

/**
 * Sets up high-priority Android notification channels for real push delivery.
 */
export async function setupNotificationChannels() {
  if (Platform.OS !== 'android') return;
  try {
    await Promise.all([
      Notifications.setNotificationChannelAsync('default', {
        name: 'General & Mentions',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 120, 200],
        lightColor: '#8B5CF6',
      }),
      Notifications.setNotificationChannelAsync('messages', {
        name: 'Whispers & Messages',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 150, 250],
        lightColor: '#F43F5E',
      }),
      Notifications.setNotificationChannelAsync('campus_wall', {
        name: 'Echo Wall Activity',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 150],
        lightColor: '#A855F7',
      }),
    ]);
  } catch {
    // Non-fatal on older OS versions or simulators
  }
}

const mapExpoStatus = (res) => {
  if (!res) return 'undetermined';
  if (res.granted || res.status === 'granted') return 'granted';
  if (res.canAskAgain === false) return 'blocked';
  if (res.status === 'denied') return 'denied';
  return 'undetermined';
};

const queryWebPermission = async (name) => {
  try {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
      return 'undetermined';
    }
    const status = await navigator.permissions.query({ name });
    if (status.state === 'granted') return 'granted';
    if (status.state === 'denied') return 'blocked';
    return 'undetermined';
  } catch {
    return 'undetermined';
  }
};

const stopStreamTracks = (stream) => {
  try {
    stream?.getTracks?.().forEach((track) => track.stop());
  } catch {
    // Ignore cleanup errors
  }
};

/**
 * Checks live OS/browser permission statuses without triggering prompts.
 */
export async function getAllPermissionStatuses() {
  if (Platform.OS === 'web') {
    const notif =
      typeof window !== 'undefined' && 'Notification' in window
        ? window.Notification.permission === 'granted'
          ? 'granted'
          : window.Notification.permission === 'denied'
            ? 'blocked'
            : 'undetermined'
        : 'unavailable';

    const [camera, microphone, location] = await Promise.all([
      queryWebPermission('camera'),
      queryWebPermission('microphone'),
      queryWebPermission('geolocation'),
    ]);

    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;

    return {
      notifications: notif,
      camera,
      microphone,
      photos: 'granted', // Web uses user-initiated browser file chooser (sandboxed)
      location,
      accessibility: reducedMotion ? 'reduced_motion' : 'standard',
    };
  }

  const [notifRes, camRes, micRes, mediaRes, locRes, reduceMotion] = await Promise.all([
    Notifications.getPermissionsAsync().catch(() => null),
    Camera.getCameraPermissionsAsync().catch(() => null),
    Audio.getPermissionsAsync().catch(() => null),
    ImagePicker.getMediaLibraryPermissionsAsync().catch(() => null),
    Location.getForegroundPermissionsAsync().catch(() => null),
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false),
  ]);

  return {
    notifications: mapExpoStatus(notifRes),
    camera: mapExpoStatus(camRes),
    microphone: mapExpoStatus(micRes),
    photos: mapExpoStatus(mediaRes),
    location: mapExpoStatus(locRes),
    accessibility: reduceMotion ? 'reduced_motion' : 'standard',
  };
}

/**
 * Requests a single real runtime permission on both native and web.
 */
export async function requestSinglePermission(id) {
  if (id === 'accessibility') {
    if (Platform.OS !== 'web') {
      await Linking.openSettings().catch(() => {});
    }
    return 'standard';
  }

  if (Platform.OS === 'web') {
    try {
      if (id === 'notifications') {
        if (typeof window === 'undefined' || !('Notification' in window)) return 'unavailable';
        const res = await window.Notification.requestPermission();
        return res === 'granted' ? 'granted' : res === 'denied' ? 'blocked' : 'denied';
      }
      if (id === 'camera') {
        if (!navigator?.mediaDevices?.getUserMedia) return 'unavailable';
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stopStreamTracks(stream); // Immediately release camera hardware after grant
        return 'granted';
      }
      if (id === 'microphone') {
        if (!navigator?.mediaDevices?.getUserMedia) return 'unavailable';
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stopStreamTracks(stream); // Immediately release microphone hardware after grant
        return 'granted';
      }
      if (id === 'location') {
        if (!navigator?.geolocation) return 'unavailable';
        return await new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            () => resolve('granted'),
            (err) => resolve(err?.code === 1 ? 'blocked' : 'denied'),
            { timeout: 6000, maximumAge: 60000 }
          );
        });
      }
      if (id === 'photos') return 'granted';
    } catch {
      return 'blocked';
    }
    return 'undetermined';
  }

  try {
    if (id === 'notifications') {
      await setupNotificationChannels();
      const res = await Notifications.requestPermissionsAsync();
      return mapExpoStatus(res);
    }
    if (id === 'camera') {
      const res = await Camera.requestCameraPermissionsAsync();
      return mapExpoStatus(res);
    }
    if (id === 'microphone') {
      const res = await Audio.requestPermissionsAsync();
      return mapExpoStatus(res);
    }
    if (id === 'photos') {
      const res = await ImagePicker.requestMediaLibraryPermissionsAsync();
      return mapExpoStatus(res);
    }
    if (id === 'location') {
      const res = await Location.requestForegroundPermissionsAsync();
      return mapExpoStatus(res);
    }
  } catch {
    return 'denied';
  }
  return 'undetermined';
}

/**
 * Fetches the real Expo push token for mobile devices (Android/iOS).
 */
export async function getExpoPushTokenIfGranted() {
  if (Platform.OS === 'web' || !Device.isDevice) return null;
  try {
    await setupNotificationChannels();
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing !== 'granted') return null;
    const tokenRes = await Notifications.getExpoPushTokenAsync();
    return tokenRes?.data || null;
  } catch {
    return null;
  }
}

export async function openSystemSettings() {
  if (Platform.OS === 'web') return;
  try {
    await Linking.openSettings();
  } catch {
    // Ignore on unsupported platforms
  }
}

export const PERMISSION_ITEMS = [
  {
    id: 'notifications',
    title: 'Notifications',
    icon: 'notifications-outline',
    accent: '#8B5CF6',
    desc: 'Instant alerts for Echo Wall mentions, Whispers, and campus sparks — even when closed.',
    security: 'Anonymous mentions never reveal who tagged you.',
  },
  {
    id: 'camera',
    title: 'Camera',
    icon: 'camera-outline',
    accent: '#F43F5E',
    desc: 'Snap Vibes, record Flicks, and join Spark Live video chats.',
    security: 'Active only while you open the camera or a live call.',
  },
  {
    id: 'microphone',
    title: 'Microphone',
    icon: 'mic-outline',
    accent: '#EC4899',
    desc: 'Audio for Flicks, voice notes, and Spark Live conversations.',
    security: 'Never records in the background.',
  },
  {
    id: 'photos',
    title: 'Photos & Media',
    icon: 'images-outline',
    accent: '#0EA5E9',
    desc: 'Pick profile photos and upload photos or videos to your Vibes grid.',
    security: 'Only files you explicitly select are uploaded.',
  },
  {
    id: 'location',
    title: 'Location (While Using)',
    icon: 'location-outline',
    accent: '#10B981',
    desc: 'Power Orbit Map hangouts and nearby campus discovery.',
    security: 'Fuzzy privacy protection — hide anytime with Ghost Mode.',
  },
  {
    id: 'accessibility',
    title: 'Accessibility & Motion',
    icon: 'accessibility-outline',
    accent: '#A855F7',
    desc: 'Syncs cleanly with your device Screen Reader and Reduce Motion settings.',
    security: 'Flayra never requests intrusive Accessibility Control.',
  },
];
