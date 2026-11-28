import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(import.meta.dir, '..');
const SRC_ASSETS = path.join(ROOT, 'assets');
const PUB_ASSETS = path.join(ROOT, 'public/assets');
const PUB_RAW = path.join(ROOT, 'public/raw');

fs.mkdirSync(path.join(PUB_ASSETS, 'muse'), { recursive: true });
fs.mkdirSync(path.join(PUB_ASSETS, 'studio'), { recursive: true });
fs.mkdirSync(path.join(PUB_RAW, 'muse'), { recursive: true });
fs.mkdirSync(path.join(PUB_RAW, 'studio'), { recursive: true });

// 1. Bundle frontend app.js with Bun
const build = await Bun.build({
  entrypoints: [path.join(ROOT, 'src/web/app.js')],
  outdir: path.join(ROOT, 'public'),
  target: 'browser',
  minify: true,
});
if (!build.success) {
  console.error(build.logs);
  process.exit(1);
}

// 2. Copy WebPs + pre-bake 512x512 deflate-raw RGBA buffers for ultra-fast (<5ms) Worker PNG compositing
const jobs = [];
for (const style of ['muse', 'studio']) {
  const srcDir = path.join(SRC_ASSETS, style);
  for (const file of fs.readdirSync(srcDir).sort()) {
    if (!file.endsWith('.webp')) continue;
    const id = file.slice(0, -5);
    jobs.push({
      style,
      id,
      src: path.join(srcDir, file),
      pubWebp: path.join(PUB_ASSETS, style, file),
      pubRaw: path.join(PUB_RAW, style, `${id}.z`),
    });
  }
}

let built = 0;
let skipped = 0;
const CONCURRENCY = 8;
let cursor = 0;

async function worker() {
  while (cursor < jobs.length) {
    const job = jobs[cursor++];
    fs.copyFileSync(job.src, job.pubWebp);
    const srcMtime = fs.statSync(job.src).mtimeMs;
    if (fs.existsSync(job.pubRaw) && fs.statSync(job.pubRaw).mtimeMs >= srcMtime) {
      skipped++;
      continue;
    }
    const { stdout } = await execFileAsync('magick', [job.src, '-resize', '512x512!', '-depth', '8', 'rgba:-'], {
      encoding: 'buffer',
      maxBuffer: 8 * 1024 * 1024,
    });
    if (stdout.length !== 512 * 512 * 4) {
      throw new Error(`Unexpected RGBA byte count for ${job.src}: ${stdout.length}`);
    }
    const compressed = Bun.deflateSync(stdout, { level: 6 });
    fs.writeFileSync(job.pubRaw, compressed);
    built++;
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(JSON.stringify({ ok: true, total: jobs.length, built, skipped }));
