import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import { COLORS, LIGHT_COLORS } from '../theme/designSystem';

const STORAGE_KEY = 'flayra_theme_mode';

const useThemeStore = create((set) => ({
  mode: 'dark', // 'dark' | 'light' | 'system'
  hydrated: false,

  initTheme: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light' || saved === 'system') {
        set({ mode: saved, hydrated: true });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },

  setMode: async (mode) => {
    if (!['dark', 'light', 'system'].includes(mode)) return;
    set({ mode });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore persistence errors
    }
  },
}));

/**
 * Resolve the active theme palette ('dark' | 'light') and color tokens.
 */
export function useAppTheme() {
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  const systemScheme = useColorScheme();

  const resolved = mode === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : mode;
  const isDark = resolved === 'dark';
  const colors = isDark ? COLORS : LIGHT_COLORS;

  return { mode, setMode, resolved, isDark, colors };
}

export default useThemeStore;
