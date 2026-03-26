import { Html } from '@react-three/drei'
import { useStore } from '../store/store'
import { userData } from '../data/userData'

const FADE_SPAN = 0.12
const OPACITY_TRANSITION = 0.6

function sectionOpacity(progress, center, span = FADE_SPAN) {
  const inStart = center - span
  const inEnd = center
  const outStart = center
  const outEnd = center + span
  if (progress < inStart) return 0
  if (progress <= inEnd) return (progress - inStart) / (inEnd - inStart)
  if (progress <= outStart) return 1
  if (progress <= outEnd) return 1 - (progress - outStart) / (outEnd - outStart)
  return 0
}

// USER DATA HERE — edit src/data/userData.js
function HomeContent() {
  return (
    <div className="glass rounded-3xl p-8 md:p-12 text-center max-w-2xl" style={{ minWidth: 280 }}>
      <h1 className="font-display text-3xl md:text-5xl text-white mb-3 tracking-tight">{userData.name}</h1>
      <p className="text-white/70 text-base md:text-lg font-body">{userData.tagline}</p>
      <p className="text-white/50 text-xs mt-4">Scroll to explore</p>
    </div>
  )
}

function SkillsContent() {
  return (
    <div className="glass rounded-2xl p-6 max-w-sm" style={{ minWidth: 260 }}>
      <h2 className="font-display text-2xl text-white mb-4 text-center">Skills</h2>
      <div className="flex flex-wrap justify-center gap-2">
        {userData.skills.map((s) => (
          <span key={s} className="glass rounded-lg px-3 py-2 text-white/90 text-sm">{s}</span>
        ))}
      </div>
    </div>
  )
}

function ProjectsContent() {
  return (
    <div className="glass rounded-2xl p-6 max-w-md" style={{ minWidth: 280 }}>
      <h2 className="font-display text-2xl text-white mb-4 text-center">Projects</h2>
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {userData.projects.map((p) => (
          <a key={p.title} href={p.link} target="_blank" rel="noopener noreferrer" className="block glass rounded-xl p-3 hover:border-white/20 transition-colors">
            <h3 className="font-display text-lg text-white">{p.title}</h3>
            <p className="text-white/60 text-xs">{p.description}</p>
          </a>
        ))}
      </div>
    </div>
  )
}

function AboutContent() {
  return (
    <div className="glass rounded-2xl p-6 max-w-sm text-right" style={{ minWidth: 260 }}>
      <h2 className="font-display text-2xl text-white mb-3">About Me</h2>
      <p className="text-white/80 text-sm font-body leading-relaxed whitespace-pre-line">{userData.about}</p>
    </div>
  )
}

function ContactContent() {
  return (
    <div className="glass rounded-3xl p-6 max-w-xs contact-curved" style={{ minWidth: 240, transform: 'perspective(1200px) rotateX(4deg)' }}>
      <h2 className="font-display text-2xl text-white mb-4 text-center">Contact</h2>
      <div className="flex flex-wrap justify-center gap-4 mb-3">
        {userData.socials.map(({ label, url }) => (
          <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-cyan-400 text-sm">
            {label}
          </a>
        ))}
      </div>
      <p className="text-white/50 text-xs text-center">Email: {userData.email}</p>
    </div>
  )
}

function Anchor({ position, opacity, children, distanceFactor = 6 }) {
  if (opacity <= 0) return null
  return (
    <group position={position}>
      <Html
        transform
        distanceFactor={distanceFactor}
        style={{
          opacity,
          transition: `opacity ${OPACITY_TRANSITION}s ease-out`,
          pointerEvents: opacity > 0.5 ? 'auto' : 'none',
        }}
      >
        {children}
      </Html>
    </group>
  )
}

export default function WorldUI() {
  const { rocketProgress, rocketY } = useStore()

  const homeOpacity = sectionOpacity(rocketProgress, 0.12, 0.1)
  const skillsOpacity = sectionOpacity(rocketProgress, 0.32, FADE_SPAN)
  const projectsOpacity = sectionOpacity(rocketProgress, 0.5, FADE_SPAN)
  const aboutOpacity = sectionOpacity(rocketProgress, 0.7, FADE_SPAN)
  const contactOpacity = sectionOpacity(rocketProgress, 0.88, FADE_SPAN)
  const contactRise = rocketProgress >= 0.82 ? Math.min(1, (rocketProgress - 0.82) / 0.12) : 0
  const contactY = 100 - 0.5 + contactRise * 1.2

  return (
    <>
      <Anchor position={[0, 0, 2]} opacity={homeOpacity}>
        <HomeContent />
      </Anchor>
      <Anchor position={[4, rocketY, 0.5]} opacity={skillsOpacity} distanceFactor={5}>
        <SkillsContent />
      </Anchor>
      <Anchor position={[8, 35, -4]} opacity={projectsOpacity} distanceFactor={5}>
        <ProjectsContent />
      </Anchor>
      <Anchor position={[-6, 75, -5]} opacity={aboutOpacity} distanceFactor={5}>
        <AboutContent />
      </Anchor>
      <Anchor position={[0, contactY, -2.5]} opacity={contactOpacity} distanceFactor={5}>
        <ContactContent />
      </Anchor>
    </>
  )
}
