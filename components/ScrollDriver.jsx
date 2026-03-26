'use client';

import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { useStore } from '@/store/store';
import { initScrollTimeline } from '@/animations/scrollTimeline';

const WHEEL_STEP_MIN = 20;
const WHEEL_STEP_MAX_PCT = 0.03;
const WHEEL_MULTIPLIER = 0.45;
const SCROLL_SYNC_THRESHOLD = 6;

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

const ScrollDriver = forwardRef(function ScrollDriver(_, ref) {
  const scrollerRef = useRef(null);
  const triggerRef = useRef(null);
  const setRocketProgress = useStore((s) => s.setRocketProgress);
  const rocketProgress = useStore((s) => s.rocketProgress);

  useImperativeHandle(ref, () => scrollerRef.current, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const trigger = triggerRef.current;
    if (!scroller || !trigger) return;
    return initScrollTimeline(scroller, trigger, setRocketProgress);
  }, [setRocketProgress]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) return;
    const target = rocketProgress * maxScroll;
    if (Math.abs(el.scrollTop - target) > SCROLL_SYNC_THRESHOLD) el.scrollTop = target;
  }, [rocketProgress]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (el.contains(e.target)) return;
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 0) return;
      const step = Math.sign(e.deltaY) * Math.min(
        maxScroll * WHEEL_STEP_MAX_PCT,
        Math.max(WHEEL_STEP_MIN, Math.abs(e.deltaY) * WHEEL_MULTIPLIER),
      );
      el.scrollTop = Math.max(0, Math.min(maxScroll, el.scrollTop + step));
    };
    document.addEventListener('wheel', onWheel, { passive: true });
    return () => document.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <div
      ref={scrollerRef}
      className="fixed inset-0 z-10 overflow-y-auto overflow-x-hidden touch-pan-y scroll-driver-full scroll-driver-pointer-pass"
      style={{ width: '100%', WebkitOverflowScrolling: 'touch' }}
      tabIndex={0}
      aria-hidden
    >
      <div ref={triggerRef} className="scroll-driver-trigger" style={{ position: 'relative', zIndex: 10, minHeight: '500vh' }}>
        {SECTIONS.map(({ id, label }) => (
          <section key={id} id={id} className="panel" aria-label={label} />
        ))}
      </div>
    </div>
  );
});

export default ScrollDriver;
