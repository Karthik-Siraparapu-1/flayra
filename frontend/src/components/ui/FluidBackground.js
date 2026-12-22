import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { COLORS } from '../../theme/designSystem';

export default function FluidBackground({ children, variant = 'dark' }) {
  // A premium "breathing" gradient effect achieved by crossfading two gradients
  
  const gradients = {
    dark: {
      layer1: [COLORS.background, COLORS.surfaceElevated],
      layer2: [COLORS.surfaceElevated, COLORS.background],
    },
    flame: {
      layer1: [COLORS.background, COLORS.primaryDark],
      layer2: [COLORS.primaryDark, COLORS.background],
    },
    royal: {
      layer1: [COLORS.background, '#170E18', '#070709'],
      layer2: ['#1C0E16', COLORS.background, '#120E1C'],
    },
    royalGold: {
      layer1: [COLORS.background, '#1A150A', '#070709'],
      layer2: ['#221A08', '#0D0A04', COLORS.background],
    }
  };

  const selected = gradients[variant] || gradients.royal;

  return (
    <View style={styles.container}>
      {/* Base Layer */}
      <LinearGradient
        colors={selected.layer1}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      {/* Breathing Layer */}
      <MotiView
        from={{ opacity: 0.3 }}
        animate={{ opacity: 0.8 }}
        transition={{
          loop: true,
          type: 'timing',
          duration: 4000,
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
      
      {/* Add a subtle dark vignette overlay for depth */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(0,0,0,0.4)' }]} />

      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    zIndex: 1,
  }
});
