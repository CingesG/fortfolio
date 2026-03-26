'use client';

import { useMemo } from 'react';

const JS_KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
  'class', 'import', 'export', 'default', 'from', 'new', 'this', 'true', 'false',
  'undefined', 'null', 'typeof', 'async', 'await', 'try', 'catch', 'require',
]);
const PY_KEYWORDS = new Set(['def', 'return', 'if', 'else', 'for', 'in', 'print', 'class', 'self']);
const TS_EXTRA = new Set(['number', 'string', 'boolean', 'void', 'interface', 'type']);
const SQL_KEYWORDS = new Set(['SELECT', 'FROM', 'WHERE', 'ORDER', 'BY', 'LIMIT', 'AND', 'OR', 'INSERT', 'INTO', 'UPDATE', 'DELETE', 'CREATE', 'TABLE']);

function tokenize(code, lang) {
  const tokens = [];
  let i = 0;
  let keywords = new Set([...JS_KEYWORDS, ...TS_EXTRA]);
  if (lang === 'python') keywords = PY_KEYWORDS;
  else if (lang === 'sql') keywords = SQL_KEYWORDS;

  while (i < code.length) {
    if (code.slice(i, i + 2) === '//') {
      const end = code.indexOf('\n', i);
      const endIdx = end === -1 ? code.length : end;
      tokens.push({ type: 'comment', value: code.slice(i, endIdx) });
      i = endIdx;
      continue;
    }
    if (code.slice(i, i + 2) === '/*') {
      const end = code.indexOf('*/', i) + 2;
      tokens.push({ type: 'comment', value: code.slice(i, end) });
      i = end;
      continue;
    }
    if (code[i] === '#') {
      const end = code.indexOf('\n', i);
      const endIdx = end === -1 ? code.length : end;
      tokens.push({ type: 'comment', value: code.slice(i, endIdx) });
      i = endIdx;
      continue;
    }
    if (code[i] === '"' || code[i] === '`' || code[i] === "'") {
      const q = code[i];
      let j = i + 1;
      while (j < code.length && (code[j] !== q || (q !== '`' && code[j - 1] === '\\'))) j++;
      j++;
      tokens.push({ type: 'string', value: code.slice(i, j) });
      i = j;
      continue;
    }
    if (/[a-zA-Z_$]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[a-zA-Z0-9_$]/.test(code[j])) j++;
      const word = code.slice(i, j);
      const type = keywords.has(word) ? 'keyword' : 'plain';
      tokens.push({ type, value: word });
      i = j;
      continue;
    }
    if (/\d/.test(code[i])) {
      let j = i;
      while (j < code.length && /[\d.]/.test(code[j])) j++;
      tokens.push({ type: 'number', value: code.slice(i, j) });
      i = j;
      continue;
    }
    if (code[i] === '<' && /[a-zA-Z/]/.test(code[i + 1])) {
      let j = i + 1;
      if (code[j] === '/') j++;
      while (j < code.length && /[a-zA-Z0-9-]/.test(code[j])) j++;
      const tag = code.slice(i, j);
      tokens.push({ type: 'tag', value: tag });
      i = j;
      continue;
    }
    if (code[i] === '>') {
      tokens.push({ type: 'tag', value: '>' });
      i++;
      continue;
    }
    tokens.push({ type: 'plain', value: code[i] });
    i++;
  }
  return tokens;
}

export default function CodeBlock({ code, language = 'javascript', className = '' }) {
  const lang = language.toLowerCase();
  const highlighted = useMemo(() => {
    const tokens = tokenize(code, lang);
    return tokens.map((t, i) => {
      const k = `token-${i}-${t.type}`;
      if (t.type === 'comment') return <span key={k} className="code-comment">{t.value}</span>;
      if (t.type === 'string') return <span key={k} className="code-string">{t.value}</span>;
      if (t.type === 'keyword') return <span key={k} className="code-keyword">{t.value}</span>;
      if (t.type === 'number') return <span key={k} className="code-number">{t.value}</span>;
      if (t.type === 'tag') return <span key={k} className="code-tag">{t.value}</span>;
      return <span key={k}>{t.value}</span>;
    });
  }, [code, lang]);

  return (
    <pre className={`skills-code-block ${className}`}>
      <code>{highlighted}</code>
    </pre>
  );
}
