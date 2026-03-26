import Image from 'next/image';
import { userData } from '../data/userData';

// USER EDIT: projects in src/data/userData.js
export default function Projects() {
  return (
    <section data-section className="min-h-screen flex scroll-snap-align-start flex-col items-center justify-center px-4 py-20">
      <h2 className="font-display text-3xl md:text-4xl text-white mb-10 text-center">Projects</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl">
        {userData.projects.map((project) => (
          <a
            key={project.title}
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="glass rounded-2xl overflow-hidden block hover:border-white/20 transition-colors"
          >
            <Image src={project.image} alt={project.title} width={400} height={240} className="w-full h-48 object-cover" />
            <div className="p-5">
              <h3 className="font-display text-xl text-white mb-2">{project.title}</h3>
              <p className="text-white/60 text-sm">{project.description}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
