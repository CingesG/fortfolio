'use client';

import { useEffect } from 'react';

export default function LayoutFix() {
  useEffect(() => {
    const setHeight = (el, h) => {
      if (!el) return;
      el.style.overflow = 'hidden';
      el.style.height = h;
      el.style.minHeight = h;
    };
    const vh = '100vh';
    const dvh = '100dvh';
    document.body.style.overflow = 'hidden';
    document.body.style.height = vh;
    document.body.style.minHeight = vh;
    if (typeof CSS !== 'undefined' && CSS.supports?.('min-height', dvh)) {
      document.body.style.height = dvh;
      document.body.style.minHeight = dvh;
    }
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.height = vh;
    document.documentElement.style.minHeight = vh;
    if (typeof CSS !== 'undefined' && CSS.supports?.('min-height', dvh)) {
      document.documentElement.style.height = dvh;
      document.documentElement.style.minHeight = dvh;
    }

    const styleSections = () => {
      document.querySelectorAll('section').forEach((s) => {
        s.style.position = 'relative';
        s.style.zIndex = '10';
        s.style.minHeight = vh;
        s.style.height = vh;
        s.style.pointerEvents = 'auto';
        if (typeof CSS !== 'undefined' && CSS.supports?.('min-height', dvh)) {
          s.style.minHeight = dvh;
          s.style.height = dvh;
        }
      });
    };

    styleSections();
    const t = setTimeout(styleSections, 200);

    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.style.position = 'fixed';
      canvas.style.inset = '0';
      canvas.style.zIndex = '0';
      canvas.style.pointerEvents = 'none';
    }

    return () => clearTimeout(t);
  }, []);

  return null;
}
