import React, { useEffect, useState, useMemo } from 'react';
import { Text } from 'react-native';

/**
 * Smooth multi-segment typewriter heading with baseline-aligned blinking cursor.
 * segments: Array<{ text: string, color?: string }>
 */
export default function TypingText({
  segments = [],
  speed = 62,
  startDelay = 200,
  cursorColor = '#F43F5E',
  showCursor = true,
  loop = false,
  pauseMs = 3000,
  style,
}) {
  const fullText = useMemo(
    () => segments.map((s) => s.text).join(''),
    [segments]
  );

  const [count, setCount] = useState(0);
  const [cursorVisible, setCursorVisible] = useState(true);

  useEffect(() => {
    setCount(0);
    let cancelled = false;
    let timer = null;

    const tick = (idx) => {
      if (cancelled) return;
      if (idx <= fullText.length) {
        setCount(idx);
        const char = fullText[idx - 1];
        const delay =
          char === '\n'
            ? speed * 5
            : char === ',' || char === '.'
              ? speed * 3.5
              : speed;
        timer = setTimeout(() => tick(idx + 1), delay);
      } else if (loop) {
        timer = setTimeout(() => tick(0), pauseMs);
      }
    };

    timer = setTimeout(() => tick(1), startDelay);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [fullText, speed, startDelay, loop, pauseMs]);

  useEffect(() => {
    if (!showCursor) return undefined;
    const blink = setInterval(() => setCursorVisible((v) => !v), 540);
    return () => clearInterval(blink);
  }, [showCursor]);

  let remaining = count;
  const rendered = segments.map((seg, idx) => {
    if (remaining <= 0) return null;
    const slice = seg.text.slice(0, remaining);
    remaining -= slice.length;
    return (
      <Text key={idx} style={seg.color ? { color: seg.color } : undefined}>
        {slice}
      </Text>
    );
  });

  const isDone = count >= fullText.length;

  return (
    <Text style={style}>
      {rendered}
      {showCursor && (
        <Text
          style={{
            color: cursorColor,
            opacity: cursorVisible ? (isDone ? 0.78 : 1) : 0,
            fontWeight: '200',
            transform: [{ translateY: -2 }],
          }}
        >
          {'\u200A'}|
        </Text>
      )}
    </Text>
  );
}
