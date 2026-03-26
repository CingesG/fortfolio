'use client';

/**
 * Reusable glassmorphism skill buttons UI — same style as main Skills section.
 * Used inside SkillsCodePanel for consistent look.
 */
export default function SkillsPanel({ skills, activeSkill, onSelectSkill }) {
  return (
    <div className="skills-code-buttons">
      {skills.map((name) => (
        <button
          key={name}
          type="button"
          className={`skills-code-tab glass rounded-xl px-3 py-2 text-white/90 text-sm ${activeSkill === name ? 'skills-code-tab-active' : ''}`}
          onClick={() => onSelectSkill(name)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
