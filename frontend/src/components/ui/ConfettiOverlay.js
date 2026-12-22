import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../../theme/designSystem';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const CONFETTI_COLORS = [COLORS.gold, COLORS.rose, COLORS.accent, COLORS.goldLight, COLORS.accentPurple];
const PARTICLE_COUNT = 30;

export const ConfettiOverlay = ({ visible = false, onComplete, duration = 3000 }) => {
  const [active, setActive] = useState(visible);

  useEffect(() => {
    if (visible) {
      setActive(true);
      const timer = setTimeout(() => {
        setActive(false);
        if (onComplete) onComplete();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration, onComplete]);

  if (!active) return null;

  const particles = Array.from({ length: PARTICLE_COUNT }).map((_, index) => {
    const size = Math.random() * 10 + 6;
    const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
    const startX = Math.random() * SCREEN_WIDTH;
    const endX = startX + (Math.random() * 200 - 100);
    const rotation = Math.random() * 720;
    const delay = Math.random() * 400;

    return {
      id: index,
      size,
      color,
      startX,
      endX,
      rotation,
      delay,
    };
  });

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {particles.map((p) => (
        <MotiView
          key={p.id}
          from={{
            opacity: 1,
            translateY: -20,
            translateX: p.startX,
            rotate: '0deg',
            scale: 0.8,
          }}
          animate={{
            opacity: [1, 1, 0],
            translateY: SCREEN_HEIGHT + 50,
            translateX: p.endX,
            rotate: `${p.rotation}deg`,
            scale: [0.8, 1.2, 0.5],
          }}
          transition={{
            type: 'timing',
            duration: duration - p.delay,
            delay: p.delay,
          }}
          style={[
            styles.confetti,
            {
              width: p.size,
              height: p.size * 1.5,
              backgroundColor: p.color,
              borderRadius: p.size > 8 ? 2 : p.size / 2,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  confetti: {
    position: 'absolute',
    top: 0,
    elevation: 20,
    zIndex: 999,
  },
});

export default ConfettiOverlay;
