import React from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';

export interface MotionProviderProps {
  children: React.ReactNode;
}

/**
 * Provides lightweight Motion animations across the Robosa Sandbox
 * while automatically honoring the user's prefers-reduced-motion OS setting.
 */
export const MotionProvider: React.FC<MotionProviderProps> = ({ children }) => {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>{children}</LazyMotion>
    </MotionConfig>
  );
};
