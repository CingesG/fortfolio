import { create } from 'zustand';

export const useStore = create((set) => ({
  rocketProgress: 0,
  rocketY: 0,
  masterProgress: 0,
  section: 'home',
  menuDrivenSection: null,
  uiFocus: null,
  uiGlow: 0.4,
  isMobile: false,
  theme: 'dark',
  selectedSkill: null,
  setSelectedSkill: (selectedSkill) => set({ selectedSkill }),
  setRocketProgress: (progress) => set({ rocketProgress: Math.min(Math.max(progress, 0), 1) }),
  setRocketY: (rocketY) => set({ rocketY }),
  setMaster: (v) => set({ masterProgress: v }),
  setSection: (section) => set({ section }),
  setMenuDrivenSection: (menuDrivenSection) => set({ menuDrivenSection }),
  setUiFocus: (uiFocus) => set({ uiFocus }),
  setUiGlow: (uiGlow) => set({ uiGlow }),
  setMobile: (isMobile) => set({ isMobile }),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
}));

import { SECTION_OPACITY_BANDS, isContactPhase } from '@/constants/sections';

export function useSectionPhase() {
  const p = useStore((s) => s.masterProgress);
  const { skills: s, projects: pr, about: a } = SECTION_OPACITY_BANDS;
  return {
    masterProgress: p,
    skills: p > s.low && p < s.high,
    projects: p > pr.low && p < pr.high,
    about: p > a.low && p < a.high,
    contact: isContactPhase(p),
  };
}
