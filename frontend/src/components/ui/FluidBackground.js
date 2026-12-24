import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { useAppTheme } from '../../store/themeStore';

export default function FluidBackground({ children, variant = 'dark' }) {
  const { isDark, colors } = useAppTheme();

  const darkGradients = {
    dark: {
      layer1: ['#09090B', '#111115', '#09090B'],
      layer2: ['#0D0D12', '#16141B', '#09090B'],
    },
    flame: {
      layer1: ['#09090B', '#1A0D12', '#09090B'],
      layer2: ['#09090B', '#211018', '#0D0B0E'],
    },
    royal: {
      layer1: ['#09090B', '#131114', '#09090B'],
      layer2: ['#0B0A0E', '#181410', '#09090B'],
    },
    royalGold: {
      layer1: ['#09090B', '#17140D', '#09090B'],
      layer2: ['#0C0B08', '#1D180E', '#09090B'],
    },
  };

  const lightGradients = {
    dark: {
      layer1: ['#F7F6F2', '#EFECE3', '#F7F6F2'],
      layer2: ['#FFFFFF', '#F3EFE4', '#F7F6F2'],
    },
    flame: {
      layer1: ['#FAF6F4', '#F6EAE6', '#FAF7F2'],
      layer2: ['#FFFFFF', '#F5E7E3', '#FAF6F4'],
    },
    royal: {
      layer1: ['#F8F7F3', '#F1ECE0', '#F8F7F3'],
      layer2: ['#FFFFFF', '#EFE9D9', '#F8F7F3'],
    },
    royalGold: {
      layer1: ['#F8F6EE', '#EFE8D2', '#F8F6EE'],
      layer2: ['#FFFFFF', '#F2EBD5', '#F8F6EE'],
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
