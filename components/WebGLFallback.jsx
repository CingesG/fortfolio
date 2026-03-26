'use client';

import { userData } from '@/data/userData';

export default function WebGLFallback() {
  return (
    <div className="min-h-screen bg-[#050508] text-white flex flex-col items-center justify-center p-8 font-body">
      <h1 className="font-display text-2xl mb-2">{userData.displayName}</h1>
      <p className="text-white/70 mb-6">{userData.tagline}</p>
      <p className="text-white/50 text-sm">WebGL is not supported. Please use a modern browser.</p>
      <div className="mt-8 flex gap-4">
        <a href={`mailto:${userData.email}`} className="text-cyan-400 hover:underline">Email</a>
        <a href={userData.socials.find((s) => s.label === 'GitHub')?.url} className="text-cyan-400 hover:underline">GitHub</a>
      </div>
    </div>
  );
}
