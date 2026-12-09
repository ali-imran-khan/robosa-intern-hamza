import React from 'react';
import { m, type HTMLMotionProps } from 'motion/react';
import { playSoundFx, type SoundFxName } from './soundFx';

export type RoboButtonVariant =
  | 'hero'
  | 'stop'
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'ghost'
  | 'icon';

export interface RoboButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: RoboButtonVariant;
  active?: boolean;
  /** Shows animated fast-forward robotic chevrons on hover (auto-enabled on 'hero'). */
  fastForward?: boolean;
  /** Micro-SFX to play on click, or false for silent buttons. */
  sfx?: SoundFxName | false;
  children?: React.ReactNode;
}

const SPRING_PRESS = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 24,
  mass: 0.7,
};

/**
 * Fast-forward animated robotic button following Robosa's mechanical aesthetic,
 * Disney anticipation wind-up, and tactile spring release.
 */
export const RoboButton = React.forwardRef<HTMLButtonElement, RoboButtonProps>(
  (
    {
      variant = 'secondary',
      active = false,
      fastForward,
      sfx = 'click',
      disabled = false,
      className = '',
      onClick,
      children,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const showFastForward = fastForward ?? variant === 'hero';

    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
      if (disabled) return;
      if (sfx !== false) {
        playSoundFx(sfx);
      }
      onClick?.(e);
    };

    const variantClass = `rb-robo-btn--${variant}`;
    const activeClass = active ? 'rb-robo-btn--active' : '';
    const ffClass = showFastForward ? 'rb-robo-btn--ff' : '';

    return (
      <m.button
        ref={ref}
        type={type}
        disabled={disabled}
        onClick={handleClick}
        whileHover={disabled ? undefined : { y: -1.5, scale: variant === 'hero' ? 1.015 : 1.01 }}
        whileTap={disabled ? undefined : { y: 1.5, scale: 0.96 }}
        transition={SPRING_PRESS}
        className={`rb-robo-btn ${variantClass} ${activeClass} ${ffClass} ${className}`.trim()}
        {...rest}
      >
        {/* Fast-forward diagonal metallic sheen sweep */}
        {!disabled && (variant === 'hero' || variant === 'stop' || variant === 'primary' || showFastForward) && (
          <span className="rb-robo-btn__sheen" aria-hidden="true" />
        )}

        <span className="rb-robo-btn__content">
          {children}
          {showFastForward && !disabled && (
            <span className="rb-robo-btn__ff-chevrons" aria-hidden="true">
              <svg width="13" height="12" viewBox="0 0 14 12" fill="none">
                <path
                  className="rb-ff-c1"
                  d="M2 2L6 6L2 10"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  className="rb-ff-c2"
                  d="M7.5 2L11.5 6L7.5 10"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          )}
        </span>
      </m.button>
    );
  }
);

RoboButton.displayName = 'RoboButton';
