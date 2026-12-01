import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output);

// Only copy public game files; never publish the checkout or local credentials.
for (const entry of ['index.html', 'style.css', 'manifest.webmanifest', 'js', 'art', 'audio']) {
  await cp(join(root, entry), join(output, entry), { recursive: true });
}
console.log('靜態網站已建置至 dist/');
