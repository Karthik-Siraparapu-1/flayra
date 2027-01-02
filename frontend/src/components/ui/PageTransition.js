import React from 'react';
import { MotiView } from 'moti';
import { Easing } from 'react-native-reanimated';

/**
 * Shared linear, fast, consistent entrance transition for Flayra screens and sections.
 * Keeps every page moving smoothly without jarring bounce or heavy lag.
 */
export default function PageTransition({
  children,
  delay = 0,
  distance = 16,
  duration = 360,
  style,
}) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: distance, scale: 0.985 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      transition={{
        type: 'timing',
        duration,
        delay,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      }}
      style={style}
    >
      {children}
    </MotiView>
  );
}
