/**
 * Writes a Brotli (.br) copy next to every text file of the build, at the highest compression
 * level. The server in the Docker image sends these as they are, so nothing is compressed
 * while serving. Used by the Dockerfile:  bun scripts/precompress.ts dist
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

const TEXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg', '.txt', '.xml']);
/** Below this size a compressed copy saves nothing worth an extra file. */
const MIN_BYTES = 1024;

const root = process.argv[2] ?? 'dist';
let files = 0;
let before = 0;
let after = 0;

for (const name of readdirSync(root, { recursive: true }) as string[]) {
  if (!TEXT.has(extname(name))) continue;
  const path = join(root, name);
  const source = readFileSync(path);
  if (source.length < MIN_BYTES) continue;

  const compressed = brotliCompressSync(source, {
    params: {
      [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
      [constants.BROTLI_PARAM_SIZE_HINT]: source.length,
    },
  });
  if (compressed.length >= source.length) continue;

  writeFileSync(`${path}.br`, compressed);
  files += 1;
  before += source.length;
  after += compressed.length;
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(0)} kB`;
console.log(`Compressed ${files} files: ${kb(before)} -> ${kb(after)}`);
