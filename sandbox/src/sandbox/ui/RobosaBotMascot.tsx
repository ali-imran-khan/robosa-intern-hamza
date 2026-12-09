import React from 'react';
import { m } from 'motion/react';

export type RobosaBotMood =
  | 'idle'
  | 'thinking'
  | 'running'
  | 'error'
  | 'celebrating';

export interface RobosaBotMascotProps {
  mood?: RobosaBotMood;
  size?: number;
  className?: string;
  label?: string;
}

/**
 * Expressive illustrated vector Robosa Bot mascot.
 * Pure SVG animated with Motion so it stays crisp at any zoom and
 * dynamically adapts to Obsidian Dark and Daylight Light themes.
 */
export const RobosaBotMascot: React.FC<RobosaBotMascotProps> = ({
  mood = 'idle',
  size = 48,
  className,
  label,
}) => {
  const isError = mood === 'error';
  const isRunning = mood === 'running';
  const isThinking = mood === 'thinking';
  const isCelebrating = mood === 'celebrating';

  const visorAccent = isError
    ? 'var(--rb-coral)'
    : isThinking
      ? 'var(--rb-amber)'
      : isRunning || isCelebrating
        ? 'var(--rb-volt)'
        : 'var(--rb-mint)';

  const bodyMotion = isError
    ? {
        x: [0, -3.5, 3.5, -2.5, 2.5, 0],
        rotate: [0, -4, 4, -2, 2, 0],
        transition: { duration: 0.55, repeat: Infinity, repeatDelay: 1.8 },
      }
    : isCelebrating
      ? {
          y: [0, -5, 0, -3, 0],
          rotate: [0, -3, 3, -2, 0],
          transition: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' as const },
        }
      : isRunning
        ? {
            y: [0, -2.2, 0],
            transition: { duration: 0.65, repeat: Infinity, ease: 'easeInOut' as const },
          }
        : {
            y: [0, -1.8, 0],
            transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const },
          };

  const antennaMotion = isError
    ? {
        rotate: [-14, 18, -10],
        transition: { duration: 0.5, repeat: Infinity, repeatType: 'mirror' as const },
      }
    : isThinking
      ? {
          rotate: [-10, 10, -10],
          transition: { duration: 0.7, repeat: Infinity, ease: 'easeInOut' as const },
        }
      : {
          rotate: [-4, 4, -4],
          transition: { duration: 3.1, repeat: Infinity, ease: 'easeInOut' as const },
        };

  return (
    <div
      className={className}
      aria-label={label ?? `Robosa Bot is ${mood}`}
      role="img"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
      }}
    >
      <m.svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        animate={bodyMotion}
        style={{ overflow: 'visible' }}
      >
        {/* Ground shadow */}
        <ellipse
          cx="32"
          cy="59"
          rx={isCelebrating ? 13 : 16}
          ry="3"
          fill="rgba(0, 0, 0, 0.28)"
        />

        {/* Antenna assembly */}
        <m.g
          animate={antennaMotion}
          style={{ transformOrigin: '32px 16px' }}
        >
          <path
            d="M32 16V8"
            stroke="var(--rb-border-strong)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect
            x="28.5"
            y="4"
            width="7"
            height="5.5"
            rx="2.5"
            fill={visorAccent}
            stroke="var(--rb-bg-void)"
            strokeWidth="1.2"
          />
        </m.g>

        {/* Side ear pods */}
        <rect
          x="7"
          y="25"
          width="6"
          height="14"
          rx="3"
          fill="var(--rb-bg-card)"
          stroke="var(--rb-border-strong)"
          strokeWidth="2"
        />
        <rect
          x="51"
          y="25"
          width="6"
          height="14"
          rx="3"
          fill="var(--rb-bg-card)"
          stroke="var(--rb-border-strong)"
          strokeWidth="2"
        />

        {/* Celebrating waving micro-arms */}
        {isCelebrating && (
          <>
            <m.path
              d="M9 36L2 24"
              stroke="var(--rb-volt)"
              strokeWidth="3"
              strokeLinecap="round"
              animate={{ rotate: [-12, 16, -12] }}
              transition={{ duration: 0.45, repeat: Infinity }}
              style={{ transformOrigin: '9px 36px' }}
            />
            <m.path
              d="M55 36L62 24"
              stroke="var(--rb-volt)"
              strokeWidth="3"
              strokeLinecap="round"
              animate={{ rotate: [12, -16, 12] }}
              transition={{ duration: 0.45, repeat: Infinity }}
              style={{ transformOrigin: '55px 36px' }}
            />
          </>
        )}

        {/* Main robotic chassis */}
        <rect
          x="12"
          y="15"
          width="40"
          height="36"
          rx="11"
          fill="var(--rb-bg-card)"
          stroke={isError ? 'var(--rb-coral)' : 'var(--rb-border-olive)'}
          strokeWidth="2.4"
        />

        {/* Top chassis highlight plate */}
        <path
          d="M21 17.5H43"
          stroke="var(--rb-border-strong)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Dark glass LED visor */}
        <rect
          x="17"
          y="21"
          width="30"
          height="19"
          rx="6"
          fill="#070C08"
          stroke="var(--rb-border-strong)"
          strokeWidth="1.5"
        />

        {/* Expressive Visor Eyes per Mood */}
        {isError ? (
          <g stroke="var(--rb-coral)" strokeWidth="2.5" strokeLinecap="round">
            <path d="M22.5 27L28 32.5M28 27L22.5 32.5" />
            <path d="M36 27L41.5 32.5M41.5 27L36 32.5" />
          </g>
        ) : isCelebrating ? (
          <g
            stroke="var(--rb-volt)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          >
            <path d="M21.5 32.5L25.5 27.5L29.5 32.5" />
            <path d="M34.5 32.5L38.5 27.5L42.5 32.5" />
          </g>
        ) : isThinking ? (
          <g>
            <rect x="20" y="29" width="24" height="3.2" rx="1.6" fill="rgba(255,176,32,0.22)" />
            <m.rect
              y="28.3"
              width="9"
              height="4.6"
              rx="2"
              fill="var(--rb-amber)"
              animate={{ x: [20, 35, 20] }}
              transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>
        ) : (
          <m.g
            animate={{ scaleY: [1, 1, 0.14, 1, 1] }}
            transition={{
              duration: isRunning ? 2.4 : 3.8,
              repeat: Infinity,
              times: [0, 0.86, 0.91, 0.96, 1],
            }}
            style={{ transformOrigin: '32px 30.5px' }}
          >
            <rect
              x="22"
              y="26.5"
              width="6.5"
              height="8"
              rx="2.6"
              fill={visorAccent}
            />
            <rect
              x="35.5"
              y="26.5"
              width="6.5"
              height="8"
              rx="2.6"
              fill={visorAccent}
            />
          </m.g>
        )}

        {/* Friendly digital mouth / status bar */}
        {isError ? (
          <path
            d="M25 46Q32 42 39 46"
            stroke="var(--rb-coral)"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        ) : isRunning || isCelebrating ? (
          <path
            d="M25 43.5Q32 48.5 39 43.5"
            stroke="var(--rb-volt)"
            strokeWidth="2.3"
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <rect
            x="26"
            y="44"
            width="12"
            height="2.8"
            rx="1.4"
            fill="var(--rb-mint)"
            opacity="0.85"
          />
        )}

        {/* Comic electric error bolts when confused/error */}
        {isError && (
          <m.g
            animate={{ opacity: [0.25, 1, 0.25], scale: [0.9, 1.12, 0.9] }}
            transition={{ duration: 0.6, repeat: Infinity }}
            style={{ transformOrigin: '52px 14px' }}
          >
            <path
              d="M52 7L48.5 13H52.5L49.5 19L56 11.5H52L54.5 7H52Z"
              fill="var(--rb-amber)"
            />
            <path
              d="M11 9L14 14L9 15"
              stroke="var(--rb-coral)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </m.g>
        )}
      </m.svg>
    </div>
  );
};
