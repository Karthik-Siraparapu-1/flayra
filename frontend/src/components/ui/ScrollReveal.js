import React, { useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { MotiView } from 'moti';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

/**
 * Bidirectional scroll-linked reveal animation.
 * Continuously tracks each element's position relative to the viewport (forward & backward)
 * for smooth Apple-style depth, opacity, translateY, and subtle scale interpolation.
 */
export default function ScrollReveal({
  children,
  delay = 0,
  distance = 28,
  duration = 520,
  style,
}) {
  const ref = useRef(null);
  const [progress, setProgress] = useState(Platform.OS !== 'web' ? 1 : 0);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return undefined;
    }

    let rafId = null;

    const update = () => {
      rafId = null;
      const el = ref.current;
      if (!el || typeof el.getBoundingClientRect !== 'function') return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Smoothly map element center/top entering from bottom (0) to settled in viewport (1)
      // and subtly easing back down if scrolled far past the top or back below the fold.
      const enterStart = vh * 0.98;
      const enterEnd = vh * 0.56;
      const enterP = clamp((enterStart - rect.top) / Math.max(enterStart - enterEnd, 1), 0, 1);

      const exitStart = -rect.height * 0.15;
      const exitEnd = -rect.height * 0.95;
      const exitP =
        rect.top < exitStart
          ? clamp((rect.top - exitEnd) / Math.max(exitStart - exitEnd, 1), 0.35, 1)
          : 1;

      setProgress(easeOutCubic(Math.min(enterP, exitP)));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true, capture: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate, { capture: true });
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  if (Platform.OS === 'web') {
    const p = clamp(progress, 0, 1);
    const translateY = (1 - p) * distance;
    const scale = 0.965 + 0.035 * p;
    const opacity = 0.15 + 0.85 * p;

    return (
      <View
        ref={ref}
        style={[
          style,
          {
            opacity,
            transform: [{ translateY }, { scale }],
            transition: 'transform 80ms linear, opacity 80ms linear',
            willChange: 'opacity, transform',
          },
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <MotiView
      from={{ opacity: 0, translateY: distance, scale: 0.97 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      transition={{ type: 'timing', duration, delay }}
      style={style}
    >
      {children}
    </MotiView>
  );
}
