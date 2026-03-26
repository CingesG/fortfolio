export default function FallbackMessage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0f0c29] to-[#16213e] p-6">
      <div className="glass-dark rounded-2xl p-8 max-w-md text-center">
        <h1 className="font-display text-2xl text-white mb-4">WebGL not supported</h1>
        <p className="text-white/70 text-sm">
          Your device or browser doesn’t support WebGL. Please try a modern browser (Chrome, Firefox, Safari, Edge) or enable hardware acceleration.
        </p>
        <p className="text-white/50 text-xs mt-6">
          You can still view a static version of the portfolio if we add a 2D fallback route.
        </p>
      </div>
    </div>
  )
}
