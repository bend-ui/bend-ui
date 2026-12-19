/* Guards the component pages: snippets stay pasteable and prose stays current. */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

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

// Names a snippet binds: variables (destructured too), functions, classes,
// parameters and imports, read from the parsed syntax tree.
const declaredNames = (code: string): Set<string> => {
  const names = new Set<string>();
  const addBinding = (binding: ts.BindingName): void => {
    if (ts.isIdentifier(binding)) {
      names.add(binding.text);
      return;
    }
    for (const element of binding.elements) {
      if (!ts.isOmittedExpression(element)) addBinding(element.name);
    }
  };
  const visit = (node: ts.Node): void => {
    if (
      ts.isVariableDeclaration(node) ||
      ts.isParameter(node) ||
      ts.isBindingElement(node)
    ) {
      addBinding(node.name);
    } else if (
      (ts.isFunctionDeclaration(node) ||
        ts.isFunctionExpression(node) ||
        ts.isClassDeclaration(node) ||
        ts.isImportClause(node) ||
        ts.isImportSpecifier(node) ||
        ts.isNamespaceImport(node)) &&
      node.name
    ) {
      names.add(node.name.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(
    ts.createSourceFile(
      'snippet.tsx',
      code,
      ts.ScriptTarget.Latest,
      false,
      ts.ScriptKind.TSX,
    ),
  );
  return names;
};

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
      const undeclared = codeBlocks(source).flatMap(({ line, code }) => {
        const declared = declaredNames(code);
        return [...code.matchAll(/(?:=|>)\{([a-z][A-Za-z0-9]*)\}/g)]
          .map(([, name]) => name)
          .filter((name) => !literals.has(name) && !declared.has(name))
          .map((name) => `${name} in code block at line ${line}`);
      });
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
