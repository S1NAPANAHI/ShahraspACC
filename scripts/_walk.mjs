import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const IGNORED_DIRS = ['node_modules', '.git', 'dist', 'build', 'coverage', '.next'];

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.includes(entry.name)) continue;
      walk(join(dir, entry.name), out);
    } else if (entry.isFile()) {
      out.push(join(dir, entry.name));
    }
  }
  return out;
}

function toRel(filePath) {
  return relative(process.cwd(), filePath).split('\\').join('/');
}

export function walkFiles(root) {
  return walk(root).map(toRel).filter((f) => /\.(ts|tsx|js|jsx|mjs|cjs|md|mdx)$/.test(f));
}

export function isFile(p) {
  try {
    return readFileSync(p, 'utf-8');
  } catch {
    return null;
  }
}
