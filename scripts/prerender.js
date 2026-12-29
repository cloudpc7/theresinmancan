// The second half of "npm run build". Writes every page out as HTML in the folder that Vite built,
// together with robots.txt and the sitemap. src/entry-server.jsx decides what goes into the files.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const OUT_DIR = resolve(process.argv[2] ?? 'dist');
const SERVER_DIR = resolve('dist-ssr');

// Node can't read JSX or images, so Vite first turns the app into plain JavaScript. That is thrown away afterwards.
await build({ logLevel: 'warn', build: { ssr: 'src/entry-server.jsx', outDir: SERVER_DIR, copyPublicDir: false } });

try {
  const { getFiles } = await import(pathToFileURL(join(SERVER_DIR, 'entry-server.js')));
  const files = getFiles(await readFile(join(OUT_DIR, 'index.html'), 'utf8'));
  for (const [name, content] of files) {
    await mkdir(dirname(join(OUT_DIR, name)), { recursive: true });
    await writeFile(join(OUT_DIR, name), content);
  }
  console.log(`Wrote ${files.map(([name]) => name).join(', ')}`);
} finally {
  await rm(SERVER_DIR, { recursive: true, force: true });
}
