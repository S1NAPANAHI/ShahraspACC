import { readFileSync } from 'node:fs';
import { walkFiles } from './_walk.mjs';
import { config } from '../config.mjs';

const LAYER_ORDER = ['domain', 'application', 'infrastructure', 'presentation'];

const LAYER_PATHS = config.layers;

function getLayer(filePath) {
  for (const [layer, paths] of Object.entries(LAYER_PATHS)) {
    if (paths.some((p) => filePath.startsWith(p))) return layer;
  }
  return null;
}

function checkFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  const errors = [];
  const currentLayer = getLayer(filePath);
  if (!currentLayer) return errors;

  const importRegex = /import\s+[^'"]*?from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g;
  let match;
  const importPaths = [];
  while ((match = importRegex.exec(content)) !== null) {
    const importPath = match[1] || match[2];
    importPaths.push(importPath);
  }

  for (const importPath of importPaths) {
    const resolved = importPath
      .replace(/^@\//, 'src/')
      .replace(/^(\.{1,2}\/)+/, '');
    const importedLayer = getLayer(resolved);
    if (!importedLayer) continue;

    const currentIdx = LAYER_ORDER.indexOf(currentLayer);
    const importedIdx = LAYER_ORDER.indexOf(importedLayer);

    if (importedIdx > currentIdx) {
      errors.push(`${filePath}: Forbidden import from ${importedLayer} (${importPath}) into ${currentLayer}`);
    }
    if (currentLayer === 'presentation' && importedLayer === 'domain') {
      errors.push(`${filePath}: Presentation cannot import Domain directly (${importPath})`);
    }
  }
  return errors;
}

async function main() {
  const files = walkFiles('src');
  let allErrors = [];
  for (const file of files) {
    allErrors = allErrors.concat(checkFile(file));
  }
  if (allErrors.length > 0) {
    console.error('Layer dependency violations:\n' + allErrors.join('\n'));
    process.exit(1);
  }
  console.log('✅ Layer dependencies OK');
}

main();
