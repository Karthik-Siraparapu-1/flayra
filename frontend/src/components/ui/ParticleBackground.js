import React from 'react';
import { View, StyleSheet, Dimensions, Platform } from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../../theme/designSystem';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const ParticleBackground = ({ color = COLORS.primary }) => {
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {/* Top Right Ambient Glow Orb */}
      <MotiView
        from={{ opacity: 0.3, scale: 0.9, translateY: 0 }}
        animate={{ opacity: 0.5, scale: 1.1, translateY: 20 }}
        transition={{
          loop: true,
          type: 'timing',
          duration: 6000,
          repeatReverse: true,
        }}
        style={[
          styles.glowOrb,
          {
            top: -60,
            right: -60,
            width: SCREEN_WIDTH * 0.7,
            height: SCREEN_WIDTH * 0.7,
            borderRadius: SCREEN_WIDTH * 0.35,
            backgroundColor: 'rgba(255, 42, 94, 0.15)',
          },
        ]}
      />

      {/* Bottom Left Ambient Glow Orb */}
      <MotiView
        from={{ opacity: 0.25, scale: 1.1, translateY: 0 }}
        animate={{ opacity: 0.45, scale: 0.95, translateY: -30 }}
        transition={{
          loop: true,
          type: 'timing',
          duration: 7500,
          repeatReverse: true,
        }}
        style={[
          styles.glowOrb,
          {
            bottom: -80,
            left: -60,
            width: SCREEN_WIDTH * 0.8,
            height: SCREEN_WIDTH * 0.8,
            borderRadius: SCREEN_WIDTH * 0.4,
            backgroundColor: 'rgba(139, 92, 246, 0.12)',
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  glowOrb: {
    position: 'absolute',
    ...Platform.select({
      web: {
        filter: 'blur(70px)',
      },
      default: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 50,
      }
    }),
  },
});

export default ParticleBackground;

