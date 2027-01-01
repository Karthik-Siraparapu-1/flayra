import React from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { useAppTheme } from '../../store/themeStore';

export default function FluidBackground({ children, variant = 'dark' }) {
  const { isDark, colors } = useAppTheme();

  const darkGradients = {
    dark: {
      layer1: ['#0D0B14', '#161126', '#0D0B14'],
      layer2: ['#110D1C', '#1D122E', '#0D0B14'],
    },
    flame: {
      layer1: ['#0D0B14', '#1E0F24', '#0D0B14'],
      layer2: ['#0D0B14', '#281228', '#120C1E'],
    },
    royal: {
      layer1: ['#0D0B14', '#171128', '#0D0B14'],
      layer2: ['#110C1E', '#211330', '#0D0B14'],
    },
    royalGold: {
      layer1: ['#0D0B14', '#1C1330', '#0D0B14'],
      layer2: ['#140E24', '#251436', '#0D0B14'],
    },
  };

  const lightGradients = {
    dark: {
      layer1: ['#FAF9FE', '#F1ECFC', '#FAF9FE'],
      layer2: ['#FFFFFF', '#F7ECF5', '#FAF9FE'],
    },
    flame: {
      layer1: ['#FAF9FE', '#FBEAF2', '#FAF9FE'],
      layer2: ['#FFFFFF', '#F3ECFD', '#FAF9FE'],
    },
    royal: {
      layer1: ['#FAF9FE', '#F2EDFD', '#FAF9FE'],
      layer2: ['#FFFFFF', '#FAEBF3', '#FAF9FE'],
    },
    royalGold: {
      layer1: ['#FAF9FE', '#EFE9FD', '#FAF9FE'],
      layer2: ['#FFFFFF', '#F9EAF2', '#FAF9FE'],
    },
  };

  const palette = isDark ? darkGradients : lightGradients;
  const selected = palette[variant] || palette.royal;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={selected.layer1}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      <MotiView
        from={{ opacity: 0.3 }}
        animate={{ opacity: 0.8 }}
        transition={{
          loop: true,
          type: 'timing',
          duration: 4500,
          repeatReverse: true,
        }}
        style={StyleSheet.absoluteFillObject}
      >
        <LinearGradient
          colors={selected.layer2}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
      </MotiView>

      {/* Ambient floating Electric Violet & Rose Mist aurora orbs */}
      {Platform.OS === 'web' && (
        <>
          <MotiView
            pointerEvents="none"
            from={{ translateX: -20, translateY: -10, scale: 0.94, opacity: isDark ? 0.28 : 0.16 }}
            animate={{ translateX: 25, translateY: 20, scale: 1.08, opacity: isDark ? 0.42 : 0.22 }}
            transition={{ loop: true, type: 'timing', duration: 6500, repeatReverse: true }}
            style={[
              styles.orb,
              styles.orbTopLeft,
              { backgroundColor: '#8B5CF6', filter: 'blur(90px)' },
            ]}
          />
          <MotiView
            pointerEvents="none"
            from={{ translateX: 20, translateY: 16, scale: 1.05, opacity: isDark ? 0.22 : 0.12 }}
            animate={{ translateX: -24, translateY: -18, scale: 0.92, opacity: isDark ? 0.34 : 0.18 }}
            transition={{ loop: true, type: 'timing', duration: 7500, repeatReverse: true }}
            style={[
              styles.orb,
              styles.orbBottomRight,
              { backgroundColor: '#F43F5E', filter: 'blur(90px)' },
            ]}
          />
        </>
      )}

      <View
        style={[
          StyleSheet.absoluteFillObject,
          { backgroundColor: isDark ? 'rgba(8,6,14,0.28)' : 'rgba(255,255,255,0.22)' },
        ]}
      />

      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orbTopLeft: {
    width: 380,
    height: 380,
    top: -120,
    left: -110,
  },
  orbBottomRight: {
    width: 340,
    height: 340,
    bottom: -110,
    right: -100,
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
});
