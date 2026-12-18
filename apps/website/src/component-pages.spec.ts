/* Guards the component pages: snippets stay pasteable and prose stays current. */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const componentsDir = path.resolve(__dirname, '../content/docs/components');

const pages = readdirSync(componentsDir)
  .filter((name) => name.endsWith('.mdx'))
  .sort()
  .map((name) => ({
    name,
    source: readFileSync(path.join(componentsDir, name), 'utf8'),
  }));

const codeBlocks = (source: string): { line: number; code: string }[] => {
  const blocks: { line: number; code: string }[] = [];
  const fence = /^```(?:tsx|jsx)\b[^\n]*\n([\s\S]*?)^```\s*$/gm;
  for (const match of source.matchAll(fence)) {
    const line = source.slice(0, match.index).split('\n').length;
    blocks.push({ line, code: match[1] });
  }
  return blocks;
};

// Prose with its code blocks removed.
const prose = (source: string): string =>
  source.replace(/^```[\s\S]*?^```\s*$/gm, '');

const historyPhrasing = [
  /\bformerly\b/i,
  /\bthe former (top-level|fixed|always)\b/i,
  /\bformer [\w-]+ demo\b/i,
  /\bno longer\b/i,
  /\bpreviously\b/i,
  /\bv0 reference contract\b/i,
  /\bdemo default\b/i,
  /\bit now\b/i,
  /\bnow (aliases|forwards|renders|accepts)\b/i,
  /\bis removed\b/i,
];

const literals = new Set(['true', 'false', 'null', 'undefined']);

// A name is declared by const/let/function or as an arrow-function parameter.
const isDeclared = (code: string, name: string): boolean =>
  new RegExp(`\\b(const|let|function)\\s+${name}\\b`).test(code) ||
  new RegExp(`\\([^)]*\\b${name}\\b[^)]*\\)\\s*=>`).test(code);

describe('component pages', () => {
  it('finds component pages to check', () => {
    expect(pages.length).toBeGreaterThan(10);
  });

  it.each(pages)(
    '$name: every snippet using a component imports it',
    ({ source }) => {
      const missing = codeBlocks(source)
        .filter(({ code }) => /<[A-Z]/.test(code) && !/^import\s/m.test(code))
        .map(({ line }) => `code block at line ${line}`);
      expect(missing).toEqual([]);
    },
  );

  it.each(pages)(
    '$name: every snippet declares the values it passes',
    ({ source }) => {
      const undeclared = codeBlocks(source).flatMap(({ line, code }) =>
        [...code.matchAll(/(?:=|>)\{([a-z][A-Za-z0-9]*)\}/g)]
          .map(([, name]) => name)
          .filter((name) => !literals.has(name) && !isDeclared(code, name))
          .map((name) => `${name} in code block at line ${line}`),
      );
      expect(undeclared).toEqual([]);
    },
  );

  it.each(pages)(
    '$name: prose describes current behavior only',
    ({ source }) => {
      const text = prose(source);
      const hits = historyPhrasing
        .filter((pattern) => pattern.test(text))
        .map(String);
      expect(hits).toEqual([]);
    },
  );
});
