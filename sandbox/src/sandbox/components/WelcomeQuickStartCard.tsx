import React from 'react';
import { Compass, Hammer, X, Zap } from 'lucide-react';
import { m } from 'motion/react';
import { RoboButton, RobosaBotMascot, playSoundFx } from '../ui';

export const WELCOME_CARD_STORAGE_KEY = 'robosa_sandbox_welcome_seen_v1' as const;

export function hasSeenWelcomeCard(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return window.localStorage.getItem(WELCOME_CARD_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markWelcomeCardSeen(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(WELCOME_CARD_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

export interface WelcomeQuickStartCardProps {
  visible: boolean;
  onStartExample: () => void;
  onStartTour: () => void;
  onBuildFreely: () => void;
}

/**
 * Clean, zero-clutter 3-button quick-action card shown on first landing
 * or fresh blank mats so beginners never feel overwhelmed.
 */
export const WelcomeQuickStartCard: React.FC<WelcomeQuickStartCardProps> = ({
  visible,
  onStartExample,
  onStartTour,
  onBuildFreely,
}) => {
  if (!visible) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: '16px',
        right: '16px',
        bottom: '64px',
        zIndex: 46,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <m.div
        role="dialog"
        aria-label="Quick start choices for Robosa Sandbox"
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          pointerEvents: 'auto',
          width: '100%',
          maxWidth: '580px',
          backgroundColor: 'var(--rb-bg-panel)',
          border: '1px solid var(--rb-border-olive)',
          borderRadius: '12px',
          padding: '14px 16px',
          boxShadow: 'var(--rb-shadow-elevated)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <RobosaBotMascot mood="idle" size={44} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: '14.5px',
              fontWeight: 800,
              color: 'var(--rb-text-main)',
              lineHeight: 1.2,
            }}
          >
            Welcome to Robosa Sandbox
          </div>
          <div
            style={{
              fontSize: '12px',
              color: 'var(--rb-text-secondary)',
              marginTop: '3px',
              lineHeight: 1.4,
            }}
          >
            Choose how you would like to begin building your invention today.
          </div>
        </div>
        <button
          type="button"
          aria-label="Dismiss welcome card"
          title="Close this welcome card and start building on your workbench."
          onClick={() => {
            playSoundFx('tick');
            onBuildFreely();
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--rb-text-muted)',
            padding: '4px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={16} strokeWidth={2.2} />
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <RoboButton
          variant="hero"
          fastForward
          sfx="run"
          onClick={onStartExample}
          style={{ height: '35px', padding: '0 14px', fontSize: '11.5px' }}
        >
          <Zap size={13} strokeWidth={2.3} />
          <span>Start From a Fun Example</span>
        </RoboButton>

        <RoboButton
          variant="primary"
          sfx="tick"
          onClick={onStartTour}
          style={{ height: '35px', padding: '0 13px', fontSize: '12px' }}
        >
          <Compass size={14} strokeWidth={2.2} />
          <span>Follow a 30-Second Tour</span>
        </RoboButton>

        <RoboButton
          variant="secondary"
          sfx="click"
          onClick={onBuildFreely}
          style={{ height: '35px', padding: '0 13px', fontSize: '12px' }}
        >
          <Hammer size={14} strokeWidth={2.1} />
          <span>Build Freely</span>
        </RoboButton>
      </div>
      </m.div>
    </div>
  );
};
