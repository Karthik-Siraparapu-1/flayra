import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Centralized API & Asset Constants for Flayra
// ---------------------------------------------------------------------------

// Backend Base URL — reads from EXPO_PUBLIC_API_URL env var first,
// falls back to platform-appropriate localhost for development.
export const BASE_URL = process.env.EXPO_PUBLIC_API_URL
  || (Platform.OS === 'android' ? 'http://10.0.2.2:5001' : 'http://localhost:5001');

// Chat encryption key — pulled from env for security; fallback for dev only.
// In production, set EXPO_PUBLIC_CHAT_SECRET via your CI/CD pipeline or .env file.
export const CHAT_SECRET_KEY = process.env.EXPO_PUBLIC_CHAT_SECRET
  || '__DEV_ONLY_CHAT_KEY__';

// Default avatar image used when a user has no profile photo.
export const DEFAULT_AVATAR = require('../../assets/images/default_avatar.jpg');
