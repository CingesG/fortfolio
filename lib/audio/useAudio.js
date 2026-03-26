'use client';

import { useEffect, useRef } from 'react';
import { useStore } from '@/store/store';

// AUDIO PATH HERE — place files in public/audio/
const PATHS = {
  launch: '/audio/launch.mp3',
  engine: '/audio/engine.mp3',
  stage: '/audio/stage.mp3',
  space: '/audio/space.mp3',
};

export function useAudioProgress(muted) {
  const rocketProgress = useStore((s) => s.rocketProgress);
  const ctxRef = useRef(null);
  const sourcesRef = useRef({});

  useEffect(() => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current = ctx;
    return () => ctx.close();
  }, []);

  useEffect(() => {
    if (!ctxRef.current || muted) return;
    const p = rocketProgress;
    const launchGain = p < 0.25 ? Math.min(1, p / 0.1) : 0;
    const engineGain = p > 0.08 ? (p < 0.6 ? 0.6 : 0.3) : 0;
    const stageGain = p > 0.44 && p < 0.5 ? 1 : 0;
    const spaceGain = Math.max(0, (p - 0.5) / 0.3);
    Object.assign(sourcesRef.current, { launchGain, engineGain, stageGain, spaceGain });
  }, [rocketProgress, muted]);
}

export function getAudioGains(rocketProgress) {
  const p = rocketProgress;
  return {
    launch: p < 0.25 ? Math.min(1, p / 0.1) : 0,
    engine: p > 0.08 ? (p < 0.6 ? 0.6 : 0.3) : 0,
    stage: p > 0.44 && p < 0.5 ? 1 : 0,
    space: Math.max(0, (p - 0.5) / 0.3),
  };
}
