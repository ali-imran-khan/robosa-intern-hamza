import { useEffect, useState } from 'react';

const SFX_MUTED_STORAGE_KEY = 'robosa_sandbox_sfx_muted_v1';

export type SoundFxName =
  | 'click'
  | 'snap'
  | 'drop'
  | 'run'
  | 'stop'
  | 'success'
  | 'error'
  | 'undo'
  | 'tick';

type MuteListener = (muted: boolean) => void;

let cachedMuted: boolean | null = null;
let sharedAudioCtx: AudioContext | null = null;
const muteListeners = new Set<MuteListener>();

function readInitialMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SFX_MUTED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function isSoundFxMuted(): boolean {
  if (cachedMuted === null) {
    cachedMuted = readInitialMuted();
  }
  return cachedMuted;
}

export function setSoundFxMuted(muted: boolean): void {
  cachedMuted = muted;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SFX_MUTED_STORAGE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }
  muteListeners.forEach((listener) => listener(muted));
}

export function toggleSoundFxMuted(): boolean {
  const next = !isSoundFxMuted();
  setSoundFxMuted(next);
  if (!next) {
    playSoundFx('click');
  }
  return next;
}

export function useSoundFxMuted(): [boolean, () => void] {
  const [muted, setMuted] = useState<boolean>(() => isSoundFxMuted());

  useEffect(() => {
    const listener: MuteListener = (next) => setMuted(next);
    muteListeners.add(listener);
    return () => {
      muteListeners.delete(listener);
    };
  }, []);

  return [muted, toggleSoundFxMuted];
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }

  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Browser autoplay gate: safely ignored until user gesture
    });
  }
  return sharedAudioCtx;
}

function scheduleTone(
  ctx: AudioContext,
  opts: {
    type: OscillatorType;
    startFreq: number;
    endFreq?: number;
    startOffsetSec: number;
    durationSec: number;
    gain: number;
  }
): void {
  const now = ctx.currentTime + opts.startOffsetSec;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.startFreq, now);
  if (opts.endFreq !== undefined && opts.endFreq !== opts.startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.endFreq),
      now + opts.durationSec
    );
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(opts.gain, now + Math.min(0.012, opts.durationSec * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + opts.durationSec);

  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + opts.durationSec + 0.015);
}

/**
 * Play a subtle procedural robotic micro-SFX via Web Audio API.
 * Safe in headless/SSR environments and automatically silenced when muted.
 */
export function playSoundFx(name: SoundFxName): void {
  if (isSoundFxMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (name) {
    case 'click': {
      // Crisp mechanical micro-switch click
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: 680,
        endFreq: 310,
        startOffsetSec: 0,
        durationSec: 0.045,
        gain: 0.065,
      });
      break;
    }
    case 'tick': {
      // Soft servo tick for subtle toggles and tabs
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: 920,
        endFreq: 740,
        startOffsetSec: 0,
        durationSec: 0.032,
        gain: 0.042,
      });
      break;
    }
    case 'snap': {
      // Magnetic breadboard / pin wire snap-in chirp
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: 520,
        endFreq: 980,
        startOffsetSec: 0,
        durationSec: 0.06,
        gain: 0.075,
      });
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: 1180,
        endFreq: 1320,
        startOffsetSec: 0.035,
        durationSec: 0.045,
        gain: 0.04,
      });
      break;
    }
    case 'drop': {
      // Tactile component thud onto circuit mat
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: 250,
        endFreq: 120,
        startOffsetSec: 0,
        durationSec: 0.07,
        gain: 0.08,
      });
      break;
    }
    case 'run': {
      // Fast-forward robotic turbine power-up triad
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: 392,
        endFreq: 440,
        startOffsetSec: 0,
        durationSec: 0.075,
        gain: 0.07,
      });
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: 523.25,
        endFreq: 587.33,
        startOffsetSec: 0.06,
        durationSec: 0.085,
        gain: 0.075,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: 783.99,
        endFreq: 880,
        startOffsetSec: 0.125,
        durationSec: 0.12,
        gain: 0.08,
      });
      break;
    }
    case 'stop': {
      // Clean power-down glide
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: 520,
        endFreq: 210,
        startOffsetSec: 0,
        durationSec: 0.11,
        gain: 0.065,
      });
      break;
    }
    case 'success': {
      // Joyful robotic chime for successful compile / celebration
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: 523.25,
        startOffsetSec: 0,
        durationSec: 0.09,
        gain: 0.075,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: 659.25,
        startOffsetSec: 0.075,
        durationSec: 0.1,
        gain: 0.08,
      });
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: 1046.5,
        startOffsetSec: 0.155,
        durationSec: 0.18,
        gain: 0.085,
      });
      break;
    }
    case 'error': {
      // Playful friendly cartoon-robot downward boop (never harsh)
      scheduleTone(ctx, {
        type: 'sawtooth',
        startFreq: 310,
        endFreq: 215,
        startOffsetSec: 0,
        durationSec: 0.11,
        gain: 0.05,
      });
      scheduleTone(ctx, {
        type: 'triangle',
        startFreq: 215,
        endFreq: 145,
        startOffsetSec: 0.11,
        durationSec: 0.16,
        gain: 0.065,
      });
      break;
    }
    case 'undo': {
      // Quick reverse step blip
      scheduleTone(ctx, {
        type: 'sine',
        startFreq: 580,
        endFreq: 410,
        startOffsetSec: 0,
        durationSec: 0.055,
        gain: 0.055,
      });
      break;
    }
  }
}
