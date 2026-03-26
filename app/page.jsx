'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect, useRef } from 'react';
import LayoutFix from '@/components/LayoutFix';
import Menu from '@/components/Menu';
import ScrollDriver from '@/components/ScrollDriver';
import LoadingScreen from '@/components/LoadingScreen';
import WebGLFallback from '@/components/WebGLFallback';
import AudioToggle from '@/components/AudioToggle';
import SkillsCodePanel from '@/components/SkillsCodePanel';
import ContactOverlay from '@/components/ContactOverlay';

const Scene = dynamic(() => import('@/components/Scene'), { ssr: false });

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [mounted, setMounted] = useState(false);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) setHasWebGL(false);
    } catch (_) {
      setHasWebGL(false);
    }
  }, []);

  if (!mounted) return null;
  if (!hasWebGL) return <WebGLFallback />;

  return (
    <>
      <LayoutFix />
      {loading && <LoadingScreen />}
      <div className="portfolio-layout">
        <div className="cinematic-grain" aria-hidden />
        <div className="portfolio-layout-background">
          <Scene onSceneReady={() => setLoading(false)} />
        </div>
        {!loading && (
          <>
            <ScrollDriver ref={scrollContainerRef} />
            <Menu scrollContainerRef={scrollContainerRef} />
            <ContactOverlay />
            <AudioToggle />
            <SkillsCodePanel />
          </>
        )}
      </div>
    </>
  );
}
