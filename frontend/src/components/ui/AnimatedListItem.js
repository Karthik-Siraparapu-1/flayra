import React from 'react';
import { MotiView } from 'moti';
import { ANIMATION } from '../../theme/designSystem';

export const AnimatedListItem = ({ index = 0, children, style, delayStep = 60 }) => {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 30, scale: 0.95 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 180,
        damping: 14,
        delay: index * delayStep,
      }}
      style={style}
    >
      {children}
    </MotiView>
  );
};

export default AnimatedListItem;
