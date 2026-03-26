export default function SectionHome() {
  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center px-4 py-20">
      <div className="glass rounded-3xl p-8 md:p-12 text-center max-w-2xl">
        {/* Insert user name here */}
        <h1 className="font-display text-4xl md:text-6xl lg:text-7xl text-white mb-4 tracking-tight">
          Hi there, I&apos;m Chinges!
        </h1>
        <p className="text-white/70 text-lg md:text-xl font-body">
          Creative Developer · 3D & Web
        </p>
        <p className="text-white/50 text-sm mt-6">Scroll to explore</p>
      </div>
    </div>
  );
}
