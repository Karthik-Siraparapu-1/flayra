import React, { useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { MotiView } from 'moti';

/**
 * Scroll-triggered reveal animation (IntersectionObserver on web + smooth spring fallback on native).
 */
export default function ScrollReveal({
  children,
  delay = 0,
  distance = 22,
  duration = 520,
  style,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(Platform.OS !== 'web');

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !ref.current) {
      setVisible(true);
      return undefined;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  if (Platform.OS === 'web') {
    return (
      <View
        ref={ref}
        style={[
          style,
          {
            opacity: visible ? 1 : 0,
            transform: [
              { translateY: visible ? 0 : distance },
              { scale: visible ? 1 : 0.985 },
            ],
            transition: `opacity ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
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
      from={{ opacity: 0, translateY: distance, scale: 0.985 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      transition={{ type: 'timing', duration, delay }}
      style={style}
    >
      {children}
    </MotiView>
  );
}
