import { useEffect } from 'react'

export default function LoadingScreen({ progress, onComplete, setProgress }) {
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) {
          clearInterval(interval)
          return 95
        }
        return p + Math.random() * 8 + 2
      })
    }, 200)
    return () => clearInterval(interval)
  }, [setProgress])

  useEffect(() => {
    if (progress >= 95) {
      const t = setTimeout(onComplete, 400)
      return () => clearTimeout(t)
    }
  }, [progress, onComplete])

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050508] transition-opacity duration-500"
      style={{ opacity: progress >= 100 ? 0 : 1, pointerEvents: progress >= 100 ? 'none' : 'auto' }}
    >
      <div className="font-display text-2xl md:text-4xl text-white/90 tracking-widest mb-10">
        LIFTOFF
      </div>
      <div className="w-72 max-w-[85vw] h-2 bg-white/10 rounded-full overflow-hidden shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-5 text-white/60 text-sm font-mono">{Math.round(progress)}%</p>
    </div>
  )
}
