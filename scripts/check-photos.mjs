import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const sources = JSON.parse(await readFile('data/photo-sources.json', 'utf8'));
const credits = JSON.parse(await readFile('data/photo-credits.json', 'utf8'));
let failures = 0;
for (const source of sources) {
  try {
    const file = resolve('public', source.path);
    await access(file);
    const credit = credits.find(item => item.path === source.path);
    if (!credit) throw new Error('missing attribution');
    const { width, height } = await sharp(file).metadata();
    console.log(`${source.path}: ${width} × ${height}${width < 3840 || height < 2160 ? ' (below 4K)' : ''}`);
    if (process.argv.includes('--strict-4k') && (width < 3840 || height < 2160)) failures++;
  } catch (error) { console.error(`${source.path}: ${error.message}`); failures++; }
}
if (failures) process.exitCode = 1;
