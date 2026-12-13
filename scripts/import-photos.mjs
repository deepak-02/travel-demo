import { readFile, writeFile, mkdir, access, rename } from 'node:fs/promises';
import { resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = async name => JSON.parse(await readFile(resolve(root, 'data', name), 'utf8'));
const sources = await read('photo-sources.json');
const previous = await read('photo-credits.json');
const credits = new Map(previous.map(item => [item.path, item]));
const replace = process.argv.includes('--replace');
const strict = process.argv.includes('--strict-4k');
const userAgent = 'RoamwildTravelDemo/2.0 (https://github.com/travel-demo; polite local photo importer)';
const headers = { 'User-Agent': userAgent, 'Accept': '*/*' };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const failures = [];

async function request(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
      if (response.ok) return response;
      if (![429, 500, 502, 503, 504].includes(response.status)) {
        throw new Error(`HTTP ${response.status}: ${url}`);
      }
      const retryAfter = Number(response.headers.get('retry-after')) || (4 * (attempt + 1));
      await wait(Math.min(retryAfter, 20) * 1000);
      continue;
    } catch (error) {
      if (attempt === 3) throw error;
    }
    await wait(2000 * (attempt + 1));
  }
  throw new Error(`Repeated server errors: ${url}`);
}

// Commons provides attribution as HTML. Keep only human-readable text, never inject HTML.
function clean(value = '') {
  return value.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function accepted(info) {
  const name = info.extmetadata?.LicenseShortName?.value ?? '';
  const url = info.extmetadata?.LicenseUrl?.value ?? '';
  return /^(CC BY(?:-SA)? [234]\.\d|CC0(?: 1\.0)?|Public domain)$/i.test(name)
    && /^https?:\/\//i.test(url)
    && /^image\/(jpeg|png|webp)$/.test(info.mime)
    && info.width >= 1600 && info.height >= 1000;
}

async function candidates(source) {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query', format: 'json', prop: 'imageinfo',
    titles: source.files.map(name => `File:${name}`).join('|'),
    iiprop: 'url|size|mime|extmetadata', redirects: '1',
  }).toString();
  const data = await (await request(url)).json();
  const result = Object.values(data.query?.pages ?? {})
    .flatMap(page => page.imageinfo?.map(info => ({ ...info, title: page.title })) ?? [])
    .filter(accepted);
  return result.sort((a, b) => {
    const full = image => image.width >= 3840 && image.height >= 2160 ? 1 : 0;
    return full(b) - full(a) || b.width * b.height - a.width * a.height;
  });
}

async function importPhoto(source) {
  const destination = resolve(root, 'public', source.path);
  if (!destination.startsWith(resolve(root, 'public', 'assets') + sep)) {
    throw new Error(`Invalid asset path: ${source.path}`);
  }
  if (!replace) {
    try {
      await access(destination);
      const credit = credits.get(source.path);
      if (!credit) throw new Error(`Existing local file has no credit: ${source.path}; add a credit or use --replace`);
      if (strict && (credit.width < 3840 || credit.height < 2160)) throw new Error('Existing photo is below 4K; replace with a larger licensed source.');
      console.log(`SKIP ${source.path}`);
      return;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  const options = await candidates(source);
  if (!options.length) throw new Error('No permitted, usable photo found in the curated file list.');
  const info = options[0];
  if (strict && (info.width < 3840 || info.height < 2160)) throw new Error('No native 4K source in the curated file list.');
  const response = await request(info.url);
  const bytes = Buffer.from(await response.arrayBuffer());
  const metadata = await sharp(bytes).metadata();
  if (!metadata.width || !metadata.height) throw new Error('Image could not be decoded');
  await mkdir(dirname(destination), { recursive: true });
  // Retain a full-size image for lightboxes and generate efficient responsive derivatives.
  const master = await sharp(bytes).rotate().resize({ width: 3840, withoutEnlargement: true }).webp({ quality: 88 }).toBuffer({ resolveWithObject: true });
  await writeFile(`${destination}.tmp`, master.data);
  await rename(`${destination}.tmp`, destination);
  for (const width of [640, 1280, 1920]) {
    await sharp(master.data).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(destination.replace(/\.webp$/, `-${width}.webp`));
  }
  const ext = info.extmetadata;
  credits.set(source.path, {
    path: source.path, title: info.title.replace(/^File:/, ''),
    author: clean(ext.Artist?.value) || 'See source page', source: info.descriptionurl,
    license: clean(ext.LicenseShortName.value), licenseUrl: ext.LicenseUrl.value,
    width: master.info.width, height: master.info.height,
    originalWidth: info.width, originalHeight: info.height,
    changes: 'Converted to WebP and resized without enlargement; displayed with responsive cropping and visual overlays.',
    responsive: [640, 1280, 1920].filter(width => width < master.info.width),
  });
  const below4k = master.info.width < 3840 || master.info.height < 2160;
  console.log(`${below4k ? 'BELOW 4K' : '4K'} ${source.path} — ${master.info.width} × ${master.info.height}`);
}

for (const source of sources) {
  try { await importPhoto(source); }
  catch (error) { failures.push(`${source.path}: ${error.message}`); }
  await writeFile(resolve(root, 'data/photo-credits.json'), JSON.stringify([...credits.values()], null, 2) + '\n');
  await wait(1200);
}
if (failures.length) {
  console.error('\nPhoto imports requiring attention:\n' + failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`\nImported or retained ${sources.length} photos. Review images and their credits before deployment.`);
}
