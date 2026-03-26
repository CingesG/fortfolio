'use client';

import { useStore } from '@/store/store';

export const SECTIONS = Object.freeze({
  HOME: 'HOME',
  SKILLS: 'SKILLS',
  PROJECTS: 'PROJECTS',
  ABOUT: 'ABOUT',
  CONTACT: 'CONTACT',
});

const RANGES = [
  [0, 0.2, SECTIONS.HOME],
  [0.2, 0.4, SECTIONS.SKILLS],
  [0.4, 0.6, SECTIONS.PROJECTS],
  [0.6, 0.8, SECTIONS.ABOUT],
  [0.8, 1, SECTIONS.CONTACT],
];

export function getSectionFromProgress(progress) {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < RANGES.length; i++) {
    const [lo, hi] = RANGES[i];
    if (p >= lo && (i === RANGES.length - 1 ? p <= 1 : p < hi)) return RANGES[i][2];
  }
  return SECTIONS.CONTACT;
}

export function useSection() {
  return useStore((s) => s.section);
}

export function useScrollStore() {
  const rocketProgress = useStore((s) => s.rocketProgress);
  const section = useStore((s) => s.section);
  return { rocketProgress, section };
}
