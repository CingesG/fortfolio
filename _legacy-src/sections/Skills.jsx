import { userData } from '../data/userData'

// USER EDIT: skills list in src/data/userData.js
export default function Skills() {
  return (
    <section data-section className="min-h-screen flex scroll-snap-align-start flex-col items-center justify-center px-4 py-20">
      <h2 className="font-display text-3xl md:text-4xl text-white mb-8 text-center">Skills</h2>
      <div className="flex flex-wrap justify-center gap-4 max-w-3xl">
        {userData.skills.map((skill) => (
          <div key={skill} className="glass rounded-xl px-6 py-4 text-white/90 font-body text-lg">
            {skill}
          </div>
        ))}
      </div>
    </section>
  )
}
