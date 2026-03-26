'use client';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#050508]">
      <div className="font-display text-xl text-white/80 animate-pulse">Loading…</div>
    </div>
  );
}
