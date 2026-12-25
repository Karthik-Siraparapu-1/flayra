import React from 'react';
import { StyleSheet, View } from 'react-native';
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
      
      <View
        style={[
          StyleSheet.absoluteFillObject,
          { backgroundColor: isDark ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.2)' },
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
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
});
