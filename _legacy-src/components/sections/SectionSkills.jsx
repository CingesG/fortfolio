// User edit skills list here
const SKILLS = [
  'React',
  'Tailwind CSS',
  'Node.js',
  'Three.js',
  'GSAP',
  'TypeScript',
  'Vite',
  'R3F',
]

export default function SectionSkills() {
  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center px-4 py-20">
      <h2 className="font-display text-3xl md:text-4xl text-white mb-8 text-center">
        Skills
      </h2>
      <div className="flex flex-wrap justify-center gap-4 max-w-3xl">
        {SKILLS.map((skill, i) => (
          <div
            key={skill}
            className="glass rounded-xl px-6 py-4 text-white/90 font-body text-lg animate-float"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            {skill}
          </div>
        ))}
      </div>
    </div>
  )
}
