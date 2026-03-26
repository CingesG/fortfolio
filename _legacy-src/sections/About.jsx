import { userData } from '../data/userData'

// USER EDIT: about text in src/data/userData.js
export default function About() {
  return (
    <section data-section className="min-h-screen flex scroll-snap-align-start flex-col items-end justify-center px-4 py-20">
      <div className="glass rounded-3xl p-8 md:p-12 max-w-2xl text-right">
        <h2 className="font-display text-3xl md:text-4xl text-white mb-6">About Me</h2>
        <p className="text-white/80 font-body leading-relaxed whitespace-pre-line">{userData.about}</p>
      </div>
    </section>
  )
}
