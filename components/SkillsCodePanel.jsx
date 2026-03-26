"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/store";
import {
  CODE_PANEL_VISIBLE_START,
  CODE_PANEL_VISIBLE_END,
} from "@/constants/sections";
import CodeBlock from "./CodeBlock";

const SKILL_SNIPPETS = {
  HTML: `<div class="card">
  <h1>Hello</h1>
  <p>Content</p>
</div>`,
  CSS: `.card {
  padding: 1rem;
  border-radius: 8px;
  background: rgba(255,255,255,0.08);
}`,
  JavaScript: `const greet = (name) => {
  return \`Hello, \${name}\`;
};
console.log(greet("World"));`,
  "React.js": `function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(c => c + 1)}>
      Count: \${'{count}'}
    </button>
  );
}`,
  "Next.js": `export default function Page() {
  return (
    <main>
      <h1>Hello Next.js</h1>
    </main>
  );
}`,
  TypeScript: `function add(a: number, b: number): number {
  return a + b;
}
const sum = add(1, 2);`,
  "Node.js": `const http = require('http');
http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Hello');
}).listen(3000);`,
  Python: `def greet(name):
    return f"Hello, \${'{name}'}"

print(greet("World"))`,
  TailwindCSS: `<div class="p-4 rounded-lg
  bg-white/10 backdrop-blur">
  <h2 class="text-xl font-bold">Card</h2>
</div>`,
  "Three.js": `const geometry = new BoxGeometry(1, 1, 1);
const material = new MeshStandardMaterial({
  color: 0x4488ff
});
const cube = new Mesh(geometry, material);
scene.add(cube);`,
  Git: `git add .
git commit -m "feat: add feature"
git push origin main`,
  MySQL: `SELECT * FROM users
WHERE status = 'active'
ORDER BY created_at DESC
LIMIT 10;`,
};

const SKILL_LANG = {
  HTML: "html",
  CSS: "css",
  JavaScript: "javascript",
  "React.js": "javascript",
  "Next.js": "javascript",
  TypeScript: "typescript",
  "Node.js": "javascript",
  Python: "python",
  TailwindCSS: "html",
  "Three.js": "javascript",
  Git: "plain",
  MySQL: "sql",
};

const DEFAULT_SNIPPET =
  "// Click a skill in the Skills panel to see a code example";
const DEFAULT_LANG = "javascript";

export default function SkillsCodePanel() {
  const masterProgress = useStore((s) => s.masterProgress);
  const selectedSkill = useStore((s) => s.selectedSkill);

  const snippet =
    selectedSkill && SKILL_SNIPPETS[selectedSkill] != null
      ? SKILL_SNIPPETS[selectedSkill]
      : DEFAULT_SNIPPET;

  const language = selectedSkill
    ? SKILL_LANG[selectedSkill] || "javascript"
    : DEFAULT_LANG;

  const codePanelVisible =
    masterProgress >= CODE_PANEL_VISIBLE_START &&
    masterProgress <= CODE_PANEL_VISIBLE_END;

  return (
    <AnimatePresence mode="wait">
      {codePanelVisible && (
        <motion.div
          key="skills-code-panel"
          className="skills-code-panel"
          initial={{ opacity: 0, x: -20, y: 70 }}
          animate={{ opacity: 1, x: 0, y: 30 }}
          exit={{ opacity: 0, x: -60, y: 70 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="skills-code-panel-inner glass rounded-2xl p-4 section-skills skills-code-viewer"
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
          >
            <div
              className="scanlines absolute inset-0 pointer-events-none opacity-[0.05]"
              aria-hidden
            />
            <h2 className="skills-code-panel-title font-display text-lg text-white mb-3 text-center">
              Code
            </h2>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedSkill || "default"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="skills-code-wrapper"
              >
                <CodeBlock code={snippet} language={language} />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
