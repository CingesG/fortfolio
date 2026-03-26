import { useRef, useEffect } from 'react'
import { initScrollTimeline } from '../animations/scrollTimeline'
import { useStore } from '../store/store'

/** Scroll driver: tall content so body (or container) scrolls; GSAP ScrollTrigger updates rocketProgress in store */
export default function ScrollOverlay() {
  const containerRef = useRef(null)
  const setRocketProgress = useStore((s) => s.setRocketProgress)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const kill = initScrollTimeline(el, setRocketProgress)
    return kill
  }, [setRocketProgress])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-y-auto overflow-x-hidden z-10 scroll-smooth pointer-events-auto"
      style={{ scrollSnapType: 'y mandatory' }}
    >
      <div data-section className="min-h-screen" />
      <div data-section className="min-h-screen" />
      <div data-section className="min-h-screen" />
      <div data-section className="min-h-screen" />
      <div data-section className="min-h-screen" />
    </div>
  )
}
