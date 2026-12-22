import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../../theme/designSystem';

export const PulseRing = ({
  size = 80,
  color = COLORS.gold,
  pulseCount = 2,
  duration = 2000,
  children,
  style,
}) => {
  const rings = Array.from({ length: pulseCount });

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {rings.map((_, i) => (
        <MotiView
          key={i}
          from={{ opacity: 0.7, scale: 0.9 }}
          animate={{ opacity: 0, scale: 1.6 }}
          transition={{
            type: 'timing',
            duration,
            loop: true,
            delay: i * (duration / pulseCount),
          }}
          style={[
            StyleSheet.absoluteFillObject,
            {
              borderRadius: size / 2,
              borderWidth: 2,
              borderColor: color,
            },
          ]}
        />
      ))}
      <View style={[styles.innerContent, { width: size, height: size, borderRadius: size / 2 }]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerContent: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PulseRing;
