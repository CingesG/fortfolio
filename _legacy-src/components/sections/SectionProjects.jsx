import Image from 'next/image';

// User add project data here (title, description, image, link)
const PROJECTS = [
  {
    title: 'Project One',
    description: 'Short description of your project and tech stack.',
    image: 'https://placehold.co/400x240/1a1a2e/eee?text=Project+1',
    link: 'https://example.com',
  },
  {
    title: 'Project Two',
    description: 'Another project description.',
    image: 'https://placehold.co/400x240/1a1a2e/eee?text=Project+2',
    link: 'https://example.com',
  },
  {
    title: 'Project Three',
    description: 'Third project.',
    image: 'https://placehold.co/400x240/1a1a2e/eee?text=Project+3',
    link: 'https://example.com',
  },
]

export default function SectionProjects() {
  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center px-4 py-20">
      <h2 className="font-display text-3xl md:text-4xl text-white mb-10 text-center">
        Projects
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl">
        {PROJECTS.map((project) => (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            key={project.title}
            className="glass rounded-2xl overflow-hidden block hover:border-white/20 transition-colors"
          >
            <Image
              src={project.image}
              alt={project.title}
              width={400}
              height={240}
              className="w-full h-48 object-cover"
            />
            <div className="p-5">
              <h3 className="font-display text-xl text-white mb-2">{project.title}</h3>
              <p className="text-white/60 text-sm">{project.description}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
