import { useRef, useEffect } from 'react'
import { useStore } from '../store/scrollStore'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SectionHome from './sections/SectionHome'
import SectionSkills from './sections/SectionSkills'
import SectionProjects from './sections/SectionProjects'
import SectionAbout from './sections/SectionAbout'
import SectionContact from './sections/SectionContact'

gsap.registerPlugin(ScrollTrigger)

export default function ScrollView() {
  const containerRef = useRef(null)
  const { updateScroll } = useStore()

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el
      const total = scrollHeight - clientHeight
      const progress = total <= 0 ? 0 : Math.min(1, scrollTop / total)
      const section = Math.min(4, Math.floor(scrollTop / clientHeight))
      updateScroll(progress, section)
    }

    el.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => el.removeEventListener('scroll', onScroll)
  }, [updateScroll])

  return (
    <div
      id="scroll-container"
      ref={containerRef}
      className="fixed inset-0 overflow-y-auto overflow-x-hidden z-10 scroll-smooth"
      style={{ scrollSnapType: 'y mandatory' }}
    >
      <section className="min-h-screen w-full scroll-snap-align-start flex items-center justify-center" style={{ scrollSnapAlign: 'start' }}>
        <SectionHome />
      </section>
      <section className="min-h-screen w-full scroll-snap-align-start flex items-center justify-center" style={{ scrollSnapAlign: 'start' }}>
        <SectionSkills />
      </section>
      <section className="min-h-screen w-full scroll-snap-align-start flex items-center justify-center" style={{ scrollSnapAlign: 'start' }}>
        <SectionProjects />
      </section>
      <section className="min-h-screen w-full scroll-snap-align-start flex items-center justify-center" style={{ scrollSnapAlign: 'start' }}>
        <SectionAbout />
      </section>
      <section className="min-h-screen w-full scroll-snap-align-start flex items-center justify-center" style={{ scrollSnapAlign: 'start' }}>
        <SectionContact />
      </section>
    </div>
  )
}
