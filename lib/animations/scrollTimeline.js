'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStore } from '@/store/store';

gsap.registerPlugin(ScrollTrigger);

const RANGES = [
  [0, 0.2, 'home'],
  [0.2, 0.4, 'skills'],
  [0.4, 0.6, 'projects'],
  [0.6, 0.8, 'about'],
  [0.8, 1, 'contact'],
];

function progressToSection(progress) {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < RANGES.length; i++) {
    const [lo, hi] = RANGES[i];
    if (p >= lo && (i === RANGES.length - 1 ? p <= 1 : p < hi)) return RANGES[i][2];
  }
  return 'contact';
}

export function initScrollTimeline(scroller, trigger, setRocketProgress) {
  if (!trigger || typeof setRocketProgress !== 'function') return () => {};
  const st = ScrollTrigger.create({
    trigger,
    scroller: scroller || (typeof window !== 'undefined' ? window : undefined),
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      setRocketProgress(p);
      useStore.getState().setMaster(p);
      const section = progressToSection(p);
      useStore.setState({ uiFocus: section, section });
    },
  });
  return () => st.kill();
}

const SECTION_TO_PERCENT = { home: 0.1, skills: 0.3, projects: 0.5, about: 0.7, contact: 0.9 };

export function goToSection(sectionId, setRocketProgress, scrollContainer = null) {
  const targetPercent = SECTION_TO_PERCENT[sectionId] ?? 0;
  const el = scrollContainer || (typeof window !== 'undefined' ? window.document.documentElement : null);
  if (!el) return;
  const isWindow = el === window || el === document.documentElement;
  const scrollHeight = isWindow ? document.body.scrollHeight : el.scrollHeight;
  const clientHeight = isWindow ? window.innerHeight : el.clientHeight;
  const maxScroll = Math.max(0, scrollHeight - clientHeight);
  const targetScroll = targetPercent * maxScroll;
  if (isWindow) {
    gsap.to(window, {
      scrollTo: { y: targetScroll, autoKill: false },
      duration: 1.4,
      ease: 'power3.inOut',
    });
  } else {
    gsap.to(el, {
      scrollTop: targetScroll,
      duration: 1.4,
      ease: 'power3.inOut',
    });
  }
}
