export default function SectionAbout() {
  return (
    <div className="w-full min-h-screen flex flex-col items-end justify-center px-4 py-20">
      <div className="glass rounded-3xl p-8 md:p-12 max-w-2xl text-right">
        <h2 className="font-display text-3xl md:text-4xl text-white mb-6">
          About Me
        </h2>
        {/* About Me text here */}
        <p className="text-white/80 font-body leading-relaxed">
          I&apos;m a creative developer who loves building immersive web experiences with 3D and animation.
          This portfolio takes you on a rocket journey from launch to the moon — scroll to follow the ride.
        </p>
        <p className="text-white/60 text-sm mt-4">
          Replace this block with your own bio, background, and what you do.
        </p>
      </div>
    </div>
  )
}
