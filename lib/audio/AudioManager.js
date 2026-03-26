'use client';

import { useRef, useEffect, useCallback } from 'react';
import { useStore } from '@/store/store';

function createPlaceholderTone(ctx, freq, type = 'sine', gain = 0.08) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(g);
  g.gain.value = gain;
  g.connect(ctx.destination);
  return { osc, gain: g };
}

export function useAudioManager(muted) {
  const ctxRef = useRef(null);
  const nodesRef = useRef({ idle: null, launch: null, space: null });
  const unlockedRef = useRef(false);
  const rocketProgress = useStore((s) => s.rocketProgress);

  const unlock = useCallback(() => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    ctxRef.current = ctx;
    const g = ctx.createGain();
    g.gain.value = 1;
    g.connect(ctx.destination);
    const idle = createPlaceholderTone(ctx, 55, 'sawtooth', 0.03);
    idle.gain.connect(g);
    const launch = createPlaceholderTone(ctx, 44, 'square', 0);
    launch.gain.connect(g);
    const space = createPlaceholderTone(ctx, 220, 'sine', 0);
    space.gain.connect(g);
    idle.osc.start(0);
    launch.osc.start(0);
    space.osc.start(0);
    nodesRef.current = { idle: idle.gain, launch: launch.gain, space: space.gain, master: g };
  }, []);

  useEffect(() => {
    if (!ctxRef.current || !nodesRef.current.idle) return;
    const p = rocketProgress;
    const m = muted ? 0 : 1;
    nodesRef.current.idle.gain.value = m * (p < 0.2 ? 0.04 + (p / 0.2) * 0.03 : p < 0.45 ? 0.05 : 0.02);
    nodesRef.current.launch.gain.value = m * (p > 0.18 && p < 0.28 ? 0.06 : 0);
    nodesRef.current.space.gain.value = m * Math.max(0, (p - 0.55) / 0.3) * 0.04;
  }, [rocketProgress, muted]);

  return { unlock };
}
