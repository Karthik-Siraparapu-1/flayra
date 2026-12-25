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
  distance = 12,
  duration = 220,
  style,
}) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: distance }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        type: 'timing',
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
      }}
      style={style}
    >
      {children}
    </MotiView>
  );
}
