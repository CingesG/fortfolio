import { userData } from '../data/userData'

// USER EDIT: hero content in src/data/userData.js (name, tagline)
export default function Home() {
  return (
    <section data-section className="min-h-screen flex scroll-snap-align-start items-center justify-center px-4">
      <div className="glass rounded-3xl p-8 md:p-12 text-center max-w-2xl">
        <h1 className="font-display text-4xl md:text-6xl text-white mb-4 tracking-tight">
          {userData.name}
        </h1>
        <p className="text-white/70 text-lg md:text-xl font-body">
          {userData.tagline}
        </p>
        <p className="text-white/50 text-sm mt-6">Scroll to explore</p>
      </div>
    </section>
  )
}
