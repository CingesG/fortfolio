'use client';

import { useState } from 'react';
import { useStore } from '@/store/store';

const ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Menu({ scrollContainerRef }) {
  const section = useStore((s) => s.section);
  const isMobile = useStore((s) => s.isMobile);
  const setSection = useStore((s) => s.setSection);
  const setMenuDrivenSection = useStore((s) => s.setMenuDrivenSection);
  const [overlayOpen, setOverlayOpen] = useState(false);

  const activeId = section ?? 'home';

  const handleNavClick = (id) => {
    setSection(id);
    setMenuDrivenSection(id);
    if (isMobile) setOverlayOpen(false);
  };

  if (isMobile) {
    return (
      <>
        <button
          type="button"
          onClick={() => setOverlayOpen((o) => !o)}
          className="fixed top-6 right-6 z-30 w-12 h-12 rounded-xl glass-nav flex items-center justify-center pointer-events-auto"
          aria-label="Menu"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {overlayOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
        <div
          className={`fixed inset-0 z-20 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center gap-6 transition-opacity duration-300 ${overlayOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
          aria-hidden={!overlayOpen}
        >
          {ITEMS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => handleNavClick(id)}
              className={`text-2xl font-body text-white/90 hover:text-white transition-colors ${activeId === id ? 'active' : ''}`}
              style={activeId === id ? { background: 'rgba(255,255,255,0.06)', padding: '12px 24px', borderRadius: 12 } : {}}
            >
              {label}
            </a>
          ))}
        </div>
      </>
    );
  }

  return (
    <nav className="fixed top-0 left-0 z-20 flex justify-start pl-6 pt-6 pointer-events-none">
      <div className="glass-nav rounded-2xl px-4 py-2 flex flex-wrap justify-center gap-2 pointer-events-auto opacity-90 backdrop-blur-xl">
        {ITEMS.map(({ id, label }) => {
          const isActive = activeId === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => handleNavClick(id)}
              className={`px-4 py-2 text-white/90 hover:text-white rounded-xl transition-colors font-body text-sm ${isActive ? 'active' : ''}`}
            >
              {label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
