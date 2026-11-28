import {
  BACKDROPS,
  FRAMES,
  LIGHTINGS,
  N_BEARDS,
  N_BROWS,
  N_CLOTHES,
  N_EYES,
  N_GLASSES,
  N_HAIRS,
  N_MOUTHS,
  N_NOSES,
  N_SKINS,
  RASTER_CATALOG,
  lum,
  mixHex,
} from '../catalog.js';
import { NOTION_PATHS } from '../notion-paths.js';

const ACCENT = '#0000FF';
const PAGE_SIZE = 24;
const ORIGIN = window.location.origin.includes('127.0.0.1') || window.location.origin.includes('localhost')
  ? window.location.origin
  : 'https://avatar.cooool.top';

const state = {
  style: 'muse',
  subject: RASTER_CATALOG.muse[0].id,
  filter: 'all',
  page: 0,
  lighting: 'softbox',
  bg: 'periwinkle',
  frame: 'squircle',
  nHair: 'variant17',
  nGlasses: 'variant03',
  nBeard: 'none',
  nMouth: 'variant03',
  nClothes: 'variant23',
  nEyes: 'variant01',
  nBrows: 'variant01',
  nNose: 'variant01',
  nSkin: 'duotone',
  copyStatus: 'idle',
};

let copyTimer = null;

// Kinetic Base-inspired edge spectrum & dot-wave canvas (plays once on initial load, then rests silently)
const bgCanvas = document.getElementById('bg-canvas');
const WAVE_DURATION = 1500;
let waves = [];
let rafId = null;
let bgAnimating = false;
let hasPlayedIntroWave = false;
let bgMetrics = null;

const reducedMotionQuery =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

function isReducedMotion() {
  return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
}

function syncCanvasSize() {
  if (!bgCanvas) return null;
  const ctx = bgCanvas.getContext('2d');
  if (!ctx) return null;
  const W = bgCanvas.clientWidth || 1440;
  const H = bgCanvas.clientHeight || 920;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (!bgMetrics || bgMetrics.W !== W || bgMetrics.H !== H || bgMetrics.dpr !== dpr) {
    bgCanvas.width = W * dpr;
    bgCanvas.height = H * dpr;
    bgMetrics = { ctx, W, H, dpr };
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return bgMetrics;
}

function drawBgFrame(now) {
  const metrics = syncCanvasSize();
  if (!metrics) return;
  const { ctx, W, H } = metrics;
  const reduced = isReducedMotion();
  const palette = ['#0000FF', '#A7E66B', '#EBBA00', '#CD99FD'];
  const edge = Math.max(76, W * 0.11);

  ctx.clearRect(0, 0, W, H);

  if (reduced) {
    waves = [];
  } else {
    waves = waves.filter((w) => now - w.t < WAVE_DURATION);
  }

  const isActive = waves.length > 0;
  // Complete one smooth 2*PI cycle across WAVE_DURATION so resting at sec=0 has zero visual jump
  const progress = isActive ? Math.min(1, Math.max(0, (now - waves[0].t) / WAVE_DURATION)) : 0;
  const sec = progress * Math.PI * 2;
  const cols = Math.max(16, Math.round(W / 30));
  const colW = W / cols;

  for (let i = 0; i < cols; i++) {
    const cx = i * colW + colW * 0.5;
    const nx = Math.abs((cx - W * 0.5) / (W * 0.5));
    if (nx < 0.8) continue;
    const fade = Math.min(1, (nx - 0.8) / 0.2);
    const h1 = 68 + 48 * Math.sin(sec + i * 0.7);
    const h2 = 54 + 40 * Math.cos(sec + i * 1.1);
    ctx.globalAlpha = 0.15 * fade;
    ctx.fillStyle = palette[i % palette.length];
    ctx.beginPath();
    ctx.roundRect(cx - 4, 84, 8, h1, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cx - 4, H - 28 - h2, 8, h2, 4);
    ctx.fill();
  }

  const step = 16;
  for (let y = 84; y < H - 32; y += step) {
    const fy = Math.min(1, Math.min((y - 72) / 80, (H - 24 - y) / 160));
    if (fy <= 0) continue;
    for (let x = 16; x < W - 8; x += step) {
      const d = Math.min(x, W - x);
      if (d > edge && !isActive) continue;
      const base = d < edge ? (1 - d / edge) * fy : 0;

      let amt = 0;
      for (let w = 0; w < waves.length; w++) {
        const age = (now - waves[w].t) / 1400;
        if (age >= 1) continue;
        const delta = age * 980 - Math.hypot(x - waves[w].x, y - waves[w].y);
        if (delta > -42 && delta < 140) {
          const bell = delta < 0 ? 1 + delta / 42 : 1 - delta / 140;
          amt = Math.max(amt, bell * (1 - age) * fy);
        }
      }
      const alpha = Math.max(base * 0.42, amt * 0.62);
      if (alpha <= 0.02) continue;
      ctx.beginPath();
      ctx.arc(x, y, 0.9 + amt * 1.35, 0, Math.PI * 2);
      if (amt > 0.08) {
        ctx.fillStyle = ACCENT;
        ctx.globalAlpha = Math.min(0.82, amt * 0.82);
      } else {
        ctx.fillStyle = '#A0A0A0';
        ctx.globalAlpha = alpha;
      }
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  if (isActive && !reduced) {
    bgAnimating = true;
    rafId = requestAnimationFrame(drawBgFrame);
  } else {
    bgAnimating = false;
    rafId = null;
  }
}

function playOpeningWaveOnce() {
  if (hasPlayedIntroWave) return;
  hasPlayedIntroWave = true;
  if (!bgCanvas || isReducedMotion()) {
    drawBgFrame(performance.now());
    return;
  }
  const canvasRect = bgCanvas.getBoundingClientRect();
  const heroEl = document.getElementById('hero-stage');
  const heroRect = heroEl ? heroEl.getBoundingClientRect() : null;
  const x =
    heroRect && heroRect.width > 0
      ? heroRect.left - canvasRect.left + heroRect.width * 0.5
      : (bgCanvas.clientWidth || 1440) * 0.35;
  const y =
    heroRect && heroRect.height > 0
      ? heroRect.top - canvasRect.top + heroRect.height * 0.5
      : (bgCanvas.clientHeight || 920) * 0.32;
  waves = [{ x, y, t: performance.now() }];
  cancelAnimationFrame(rafId);
  bgAnimating = true;
  rafId = requestAnimationFrame(drawBgFrame);
}

function handleBgResize() {
  if (!bgCanvas) return;
  if (bgAnimating) {
    syncCanvasSize();
  } else {
    drawBgFrame(performance.now());
  }
}

if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
  reducedMotionQuery.addEventListener('change', () => {
    if (isReducedMotion() && bgAnimating) {
      cancelAnimationFrame(rafId);
      rafId = null;
      bgAnimating = false;
      waves = [];
      drawBgFrame(performance.now());
    }
  });
}

// Priority image & Notion SVG preload manager (visible-first, strong decoded cache, zero starvation)
const PRELOAD_CONCURRENCY = 6;
const MAX_DECODED_CACHE = 72;
const PRELOAD_TIMEOUT_MS = 8000;
const RETRY_COOLDOWN_MS = 15000;
const decodedImageCache = new Map();
const fetchedUrls = new Set();
const inflightPreloads = new Map();
const failedPreloadAt = new Map();
let lastRasterStyle = 'muse';
let preloadState = { visibleUrls: [], backgroundUrls: [] };
let preloadStarted = false;
let activePreloadWorkers = 0;
let notionWarmed = false;

function touchDecodedCache(src, img) {
  if (decodedImageCache.has(src)) {
    decodedImageCache.delete(src);
  }
  decodedImageCache.set(src, img);
  while (decodedImageCache.size > MAX_DECODED_CACHE) {
    const oldestKey = decodedImageCache.keys().next().value;
    decodedImageCache.delete(oldestKey);
  }
}

function canRetryFailed(src, forceRetry = false) {
  const failedAt = failedPreloadAt.get(src);
  if (failedAt === undefined) return true;
  if (forceRetry) return true;
  return Date.now() - failedAt >= RETRY_COOLDOWN_MS;
}

function preloadImage(src, options = {}) {
  const { priority = 'background', forceRetry = false } = options;
  if (!src) return Promise.resolve(null);
  const cached = decodedImageCache.get(src);
  if (cached) {
    touchDecodedCache(src, cached);
    return Promise.resolve(cached);
  }
  if (priority !== 'visible' && fetchedUrls.has(src)) {
    return Promise.resolve(true);
  }
  const pending = inflightPreloads.get(src);
  if (pending) return pending;
  if (!canRetryFailed(src, forceRetry)) return Promise.resolve(null);

  const task = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      img.src = '';
      finish(false);
    }, PRELOAD_TIMEOUT_MS);

    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      if (!ok || img.naturalWidth <= 0) {
        failedPreloadAt.set(src, Date.now());
        inflightPreloads.delete(src);
        resolve(null);
        return;
      }
      failedPreloadAt.delete(src);
      fetchedUrls.add(src);
      const shouldKeepDecoded = priority === 'visible' || decodedImageCache.size < MAX_DECODED_CACHE;
      const commit = () => {
        if (shouldKeepDecoded) {
          touchDecodedCache(src, img);
        }
        inflightPreloads.delete(src);
        resolve(shouldKeepDecoded ? img : true);
      };
      if (shouldKeepDecoded && typeof img.decode === 'function') {
        Promise.race([
          img.decode().catch(() => {}),
          new Promise((r) => setTimeout(r, 2000)),
        ]).then(commit, commit);
      } else {
        commit();
      }
    };
    img.onload = () => finish(true);
    img.onerror = () => finish(false);
    img.src = src;
    if (img.complete) {
      finish(img.naturalWidth > 0);
    }
  });

  inflightPreloads.set(src, task);
  return task;
}

function isVisiblePending(url) {
  return !decodedImageCache.has(url) && !inflightPreloads.has(url) && canRetryFailed(url, false);
}

function isBgPending(url) {
  return !fetchedUrls.has(url) && !decodedImageCache.has(url) && !inflightPreloads.has(url) && canRetryFailed(url, false);
}

async function preloadWorkerLoop() {
  activePreloadWorkers++;
  try {
    while (true) {
      let nextVisible = null;
      for (const url of preloadState.visibleUrls) {
        if (isVisiblePending(url)) {
          nextVisible = url;
          break;
        }
      }
      if (nextVisible) {
        await preloadImage(nextVisible, { priority: 'visible' });
        continue;
      }

      // Pause background requests briefly while current visible tab/page images are still downloading
      const pendingVisible = [];
      for (const url of preloadState.visibleUrls) {
        const p = inflightPreloads.get(url);
        if (p) pendingVisible.push(p);
      }
      if (pendingVisible.length > 0) {
        await Promise.race([
          Promise.race(pendingVisible),
          new Promise((r) => setTimeout(r, 1500)),
        ]);
        continue;
      }

      let nextBg = null;
      for (const url of preloadState.backgroundUrls) {
        if (isBgPending(url)) {
          nextBg = url;
          break;
        }
      }
      if (!nextBg) break;
      await preloadImage(nextBg, { priority: 'background' });
    }
  } finally {
    activePreloadWorkers--;
  }
}

function runPreloadWorkers() {
  if (!preloadStarted) return;
  while (activePreloadWorkers < PRELOAD_CONCURRENCY) {
    const hasWork =
      preloadState.visibleUrls.some(isVisiblePending) ||
      preloadState.backgroundUrls.some(isBgPending);
    if (!hasWork) break;
    preloadWorkerLoop();
  }
}

function ensurePreloadStarted() {
  if (!preloadStarted) {
    preloadStarted = true;
    warmNotionResources();
  }
  runPreloadWorkers();
}

window.addEventListener('online', () => {
  if (failedPreloadAt.size > 0) {
    failedPreloadAt.clear();
    runPreloadWorkers();
  }
});

function waitForInitialVisibleImages() {
  const imgs = Array.from(document.querySelectorAll('#hero-stage img, #controls-stack .thumb-grid img'));
  const imgPromises = imgs.map(
    (img) =>
      new Promise((resolve) => {
        const done = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(resolve, resolve);
          } else {
            resolve();
          }
        };
        if (img.complete) {
          done();
          return;
        }
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', resolve, { once: true });
      })
  );
  const timeout = new Promise((resolve) => setTimeout(resolve, 1800));
  Promise.race([Promise.all(imgPromises), timeout]).then(() => {
    const schedule =
      typeof requestIdleCallback === 'function'
        ? (fn) => requestIdleCallback(fn, { timeout: 250 })
        : (fn) => setTimeout(fn, 0);
    schedule(ensurePreloadStarted);
  });
}

function makeStageBg(bd, light) {
  if (light === 'porcelain') {
    return `radial-gradient(circle at 50% 26%, #FFFFFF 0%, ${mixHex('#F7F7F9', bd.l, 0.25)} 68%, ${mixHex('#ECEEF2', bd.d, 0.22)} 100%)`;
  }
  return `radial-gradient(circle at 30% 18%, #FFFFFF 0%, ${bd.l} 52%, ${bd.d} 100%)`;
}

function makeRimOverlay(light) {
  if (light === 'rim') {
    return 'radial-gradient(circle at 82% 16%, rgba(0, 0, 255, 0.18) 0%, transparent 48%), radial-gradient(circle at 18% 88%, rgba(255, 255, 255, 0.6) 0%, transparent 46%)';
  }
  if (light === 'warm') {
    return 'radial-gradient(circle at 22% 14%, rgba(255, 206, 132, 0.42) 0%, transparent 58%)';
  }
  if (light === 'porcelain') {
    return 'radial-gradient(circle at 50% 10%, rgba(255, 255, 255, 0.82) 0%, transparent 55%)';
  }
  return 'radial-gradient(circle at 28% 12%, rgba(255, 255, 255, 0.65) 0%, transparent 52%)';
}

function applyFilter(pool, fid) {
  return pool.filter((item) => {
    if (fid === 'all') return true;
    if (fid === 'human') return item.kind === 'human';
    if (fid === 'pet') return item.kind === 'pet';
    if (fid === 'glasses') return item.glasses === 'glasses';
    if (fid === 'sunglasses') return item.glasses === 'sunglasses';
    if (fid === 'headwear') return item.headwear !== 'none';
    if (fid === 'beard') return item.beard !== 'none';
    return true;
  });
}

let notionMarkupCacheKey = '';
let notionMarkupCacheInner = '';

function getNotionInnerMarkup(backdrop) {
  const basePaper = state.nSkin === 'duotone' ? mixHex('#FFFFFF', backdrop.d, 0.22) : '#FFFFFF';
  const paperColor = state.lighting === 'warm' ? mixHex(basePaper, '#FFF4E0', 0.14) : basePaper;
  const mstObj = N_SKINS.find((k) => k.id === state.nSkin);
  const skinColor = mstObj ? mstObj.hex : paperColor;
  const inkColor = state.lighting === 'warm' ? '#2B1F17' : '#181818';
  const darkSkin = lum(skinColor) < 0.25;
  const featureInk = darkSkin ? '#F3EAE0' : inkColor;

  const key = [
    state.nHair,
    state.nGlasses,
    state.nBeard,
    state.nMouth,
    state.nClothes,
    state.nEyes,
    state.nBrows,
    state.nNose,
    skinColor,
    paperColor,
    inkColor,
    featureInk,
  ].join('|');

  if (key === notionMarkupCacheKey && notionMarkupCacheInner) {
    return notionMarkupCacheInner;
  }

  const layer = (comp, variantId, isInnerFace, isEyewear) => {
    if (!variantId || variantId === 'none') return '';
    const els = NOTION_PATHS[comp]?.[variantId];
    if (!els) return '';
    return els
      .map((e) => {
        let fill = 'none';
        if (e[1] === 'p') fill = comp === 'head' ? skinColor : paperColor;
        else if (e[1] === 'i') {
          if (comp === 'beard') fill = darkSkin ? '#9E8C7C' : inkColor;
          else if (isInnerFace) fill = featureInk;
          else if (isEyewear && darkSkin && state.nGlasses !== 'variant01' && state.nGlasses !== 'variant09') {
            fill = '#DED3C4';
          } else {
            fill = inkColor;
          }
        }
        const rule = e[2] ? ' fill-rule="evenodd" clip-rule="evenodd"' : '';
        return `<path d="${e[0]}" fill="${fill}"${rule}></path>`;
      })
      .join('');
  };

  notionMarkupCacheKey = key;
  notionMarkupCacheInner =
    `<g transform="translate(0 174.4) translate(872 872) scale(1.28) translate(-872 -872)">` +
    `<g transform="translate(532 491)">${layer('head', 'variant01', false, false)}</g>` +
    `<g transform="translate(151 1029)">${layer('clothes', state.nClothes, false, false)}</g>` +
    `<g transform="translate(266 222)">${layer('hair', state.nHair, false, false)}</g>` +
    `<g transform="translate(791 872)">${layer('mouth', state.nMouth, true, false)}</g>` +
    `<g transform="translate(653 805)">${layer('beard', state.nBeard, true, false)}</g>` +
    `<g transform="translate(901 669)">${layer('nose', state.nNose, true, false)}</g>` +
    `<g transform="translate(805 733)">${layer('eyes', state.nEyes, true, false)}</g>` +
    `<g transform="translate(610 681)">${layer('glasses', state.nGlasses, false, true)}</g>` +
    `<g transform="translate(775 657)">${layer('eyebrows', state.nBrows, true, false)}</g>` +
    `</g>`;
  return notionMarkupCacheInner;
}

function buildNotionSvgMarkup(backdrop, size, isMain) {
  const filter =
    state.lighting === 'rim'
      ? 'drop-shadow(0 14px 20px rgba(0, 0, 120, 0.20)) contrast(1.05)'
      : state.lighting === 'warm'
      ? 'drop-shadow(0 14px 20px rgba(120, 62, 20, 0.16)) sepia(0.08)'
      : state.lighting === 'porcelain'
      ? 'drop-shadow(0 12px 18px rgba(24, 24, 24, 0.10))'
      : 'drop-shadow(0 14px 20px rgba(24, 24, 24, 0.14))';

  const cls = isMain ? ' class="hero-portrait"' : '';
  const a11y = isMain ? 'role="img" aria-label="Notion 手绘头像"' : 'aria-hidden="true"';

  return (
    `<svg${cls} viewBox="0 0 1744 1744" width="${size}" height="${size}" ${a11y} style="position:relative;width:100%;height:100%;display:block;filter:${filter};">` +
    getNotionInnerMarkup(backdrop) +
    `</svg>`
  );
}

function warmNotionResources() {
  if (notionWarmed) return;
  notionWarmed = true;
  const activeBackdrop = BACKDROPS.find((b) => b.id === state.bg) || BACKDROPS[1];
  getNotionInnerMarkup(activeBackdrop);
}

function getRasterView(styleName, filterId, pageIndex, subjectId) {
  const stylePool = styleName === 'studio' ? RASTER_CATALOG.studio : RASTER_CATALOG.muse;
  const filters = [
    { id: 'all', label: '全部' },
    { id: 'human', label: '人物' },
    ...(styleName === 'muse' ? [{ id: 'pet', label: '萌宠' }] : []),
    { id: 'glasses', label: '眼镜' },
    { id: 'sunglasses', label: '墨镜' },
    { id: 'headwear', label: '头饰' },
    { id: 'beard', label: '胡须' },
  ];
  const effFilter = filters.some((f) => f.id === filterId) ? filterId : 'all';
  const filteredPool = applyFilter(stylePool, effFilter);
  const safePool = filteredPool.length ? filteredPool : stylePool;
  const totalPages = Math.max(1, Math.ceil(safePool.length / PAGE_SIZE));
  const page = Math.min(pageIndex, totalPages - 1);
  const pagedItems = safePool.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const activeItem =
    safePool.find((x) => x.id === subjectId) ||
    stylePool.find((x) => x.id === subjectId) ||
    safePool[0];
  return { stylePool, filters, effFilter, filteredPool, safePool, totalPages, page, pagedItems, activeItem };
}

function updatePreloadTargets(view) {
  if (state.style === 'muse' || state.style === 'studio') {
    lastRasterStyle = state.style;
  }
  const activeRasterStyle = state.style === 'notion' ? lastRasterStyle : state.style;
  const otherRasterStyle = activeRasterStyle === 'muse' ? 'studio' : 'muse';

  const visibleUrls = [];
  const seenVisible = new Set();
  const pushVisible = (src) => {
    if (src && !seenVisible.has(src)) {
      seenVisible.add(src);
      visibleUrls.push(src);
    }
  };

  if (state.style !== 'notion') {
    pushVisible(view.activeItem?.src);
    for (const item of view.pagedItems) pushVisible(item.src);
  }

  const backgroundUrls = [];
  const seenAll = new Set(seenVisible);
  const pushBg = (src) => {
    if (src && !seenAll.has(src)) {
      seenAll.add(src);
      backgroundUrls.push(src);
    }
  };

  // Tier 1a: remaining pages of active tab ordered by proximity (next/prev pages first)
  if (state.style === 'notion') {
    for (const item of RASTER_CATALOG[activeRasterStyle]) pushBg(item.src);
  } else {
    const pageOrder = [];
    for (let offset = 1; offset < view.totalPages; offset++) {
      if (view.page + offset < view.totalPages) pageOrder.push(view.page + offset);
      if (view.page - offset >= 0) pageOrder.push(view.page - offset);
    }
    for (const p of pageOrder) {
      const slice = view.safePool.slice(p * PAGE_SIZE, (p + 1) * PAGE_SIZE);
      for (const item of slice) pushBg(item.src);
    }
    // Tier 1b: any remaining items of current style tab when filtered
    for (const item of view.stylePool) pushBg(item.src);
  }

  // Tier 2: all items of the other raster style tab
  for (const item of RASTER_CATALOG[otherRasterStyle]) pushBg(item.src);

  preloadState = { visibleUrls, backgroundUrls };
  runPreloadWorkers();
}

function getCurrentUrl(activeItem) {
  if (state.style === 'notion') {
    const hSlug = (N_HAIRS.find((x) => x.id === state.nHair) || N_HAIRS[0]).slug;
    const gSlug = (N_GLASSES.find((x) => x.id === state.nGlasses) || N_GLASSES[0]).slug;
    const bSlug = (N_BEARDS.find((x) => x.id === state.nBeard) || N_BEARDS[0]).slug;
    const mSlug = (N_MOUTHS.find((x) => x.id === state.nMouth) || N_MOUTHS[0]).slug;
    const cSlug = (N_CLOTHES.find((x) => x.id === state.nClothes) || N_CLOTHES[0]).slug;
    const eSlug = state.nEyes.replace('variant', 'v');
    const brSlug = state.nBrows.replace('variant', 'v');
    const noSlug = state.nNose.replace('variant', 'v');
    return `${ORIGIN}/v1/a.svg?style=notion&hair=${hSlug}&eyes=${eSlug}&brows=${brSlug}&nose=${noSlug}&glasses=${gSlug}&beard=${bSlug}&mouth=${mSlug}&clothes=${cSlug}&skin=${state.nSkin}&light=${state.lighting}&bg=${state.bg}&frame=${state.frame}`;
  }
  return `${ORIGIN}/v1/a.png?style=${state.style}&seed=${activeItem.id}&light=${state.lighting}&bg=${state.bg}&frame=${state.frame}`;
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (k === 'className') node.className = v;
    else if (k === 'style') node.setAttribute('style', v);
    else if (k === 'text') node.textContent = v;
    else if (k === 'onClick') node.addEventListener('click', v);
    else if (k === 'disabled') node.disabled = Boolean(v);
    else node.setAttribute(k, String(v));
  }
  for (const child of children) {
    if (child) node.appendChild(child);
  }
  return node;
}

function render() {
  const isMuse = state.style === 'muse';
  const isStudio = state.style === 'studio';
  const isNotion = state.style === 'notion';
  const activeBackdrop = BACKDROPS.find((b) => b.id === state.bg) || BACKDROPS[1];
  const activeFrame = FRAMES.find((f) => f.id === state.frame) || FRAMES[1];
  const stageBg = makeStageBg(activeBackdrop, state.lighting);
  const rimOverlay = makeRimOverlay(state.lighting);
  const stageShadow = `inset 0 1px 0 rgba(255,255,255,0.95), inset 0 0 0 1px rgba(24,24,24,0.06), 0 28px 64px -22px ${activeBackdrop.glow}, 0 8px 20px -12px rgba(24,24,24,0.10)`;

  const portraitFilter =
    state.lighting === 'rim'
      ? 'drop-shadow(0 18px 26px rgba(0, 0, 120, 0.18)) contrast(1.04) saturate(1.06)'
      : state.lighting === 'warm'
      ? 'drop-shadow(0 16px 24px rgba(120, 62, 20, 0.18)) sepia(0.08) saturate(1.08)'
      : 'drop-shadow(0 18px 26px rgba(24, 24, 24, 0.15))';

  const rasterStyle = isNotion ? lastRasterStyle : state.style;
  const view = getRasterView(rasterStyle, state.filter, state.page, state.subject);
  const { stylePool, filters, effFilter, filteredPool, safePool, totalPages, page, pagedItems, activeItem } = view;

  // Update preview boxes (320px, 48px, 28px)
  const heroStage = document.getElementById('hero-stage');
  const previewSm = document.getElementById('preview-sm');
  const previewXs = document.getElementById('preview-xs');

  const renderPreview = (container, size, isMain, filterCss) => {
    container.setAttribute('data-frame', activeFrame.id);
    container.style.borderRadius = activeFrame.r;
    container.style.background = stageBg;
    if (isMain) container.style.boxShadow = stageShadow;

    if (isNotion) {
      container.innerHTML =
        `<div class="rim-layer" aria-hidden="true" style="background:${rimOverlay};"></div>` +
        buildNotionSvgMarkup(activeBackdrop, size, isMain);
    } else {
      const alt = isMain ? activeItem.name : '';
      const existingRim = container.querySelector(':scope > .rim-layer');
      const existingImg = container.querySelector(':scope > img');
      if (existingRim && existingImg) {
        existingRim.style.background = rimOverlay;
        if (existingImg.getAttribute('src') !== activeItem.src) {
          existingImg.src = activeItem.src;
        }
        if (existingImg.alt !== alt) existingImg.alt = alt;
        existingImg.style.filter = filterCss;
      } else {
        const rim = el('div', {
          className: 'rim-layer',
          'aria-hidden': 'true',
          style: `background:${rimOverlay};`,
        });
        const img = el('img', {
          className: isMain ? 'hero-portrait' : undefined,
          src: activeItem.src,
          alt,
          width: size,
          height: size,
          decoding: 'async',
          fetchpriority: isMain ? 'high' : undefined,
          style: `position:relative;width:100%;height:100%;object-fit:cover;display:block;filter:${filterCss};`,
        });
        container.replaceChildren(rim, img);
      }
    }
  };

  renderPreview(heroStage, 320, true, portraitFilter);
  renderPreview(previewSm, 48, false, 'drop-shadow(0 4px 8px rgba(24, 24, 24, 0.14))');
  renderPreview(previewXs, 28, false, 'drop-shadow(0 2px 4px rgba(24, 24, 24, 0.12))');

  // Update URL box & download button
  const currentUrl = getCurrentUrl(activeItem);
  document.getElementById('url-box').textContent = currentUrl;
  const dl = document.getElementById('btn-download');
  dl.href = currentUrl;
  dl.download = isNotion ? `avatar-notion-${state.nHair}.svg` : `avatar-${state.style}-${activeItem.id}.png`;

  const copyLabel = document.getElementById('copy-label');
  copyLabel.textContent = state.copyStatus === 'ok' ? '已复制' : state.copyStatus === 'fail' ? '请手动复制' : '复制链接';

  // Rebuild controls cleanly
  const stack = document.getElementById('controls-stack');
  stack.innerHTML = '';

  // 1. Style switcher
  const styleRow = el('div', { className: 'ctrl-row' }, [
    el('h2', { className: 'ctrl-label', text: '画风' }),
    el('div', { className: 'seg-tabs', role: 'group', 'aria-label': '画风' }, [
      el('button', {
        type: 'button',
        className: 'seg-tab',
        'aria-pressed': isMuse,
        text: 'Muse 3D',
        onClick: () => {
          state.style = 'muse';
          state.filter = 'all';
          state.page = 0;
          state.subject = RASTER_CATALOG.muse[0].id;
          render();
          ensurePreloadStarted();
        },
      }),
      el('button', {
        type: 'button',
        className: 'seg-tab',
        'aria-pressed': isStudio,
        text: '原创插画',
        onClick: () => {
          state.style = 'studio';
          state.filter = 'all';
          state.page = 0;
          state.subject = RASTER_CATALOG.studio[0].id;
          render();
          ensurePreloadStarted();
        },
      }),
      el('button', {
        type: 'button',
        className: 'seg-tab',
        'aria-pressed': isNotion,
        text: 'Notion 手绘',
        onClick: () => {
          state.style = 'notion';
          render();
          ensurePreloadStarted();
        },
      }),
    ]),
  ]);
  stack.appendChild(styleRow);

  // 2. Style-specific controls
  if (!isNotion) {
    // Filter row
    const filterButtons = filters.map((f) =>
      el('button', {
        type: 'button',
        className: 'chip-btn',
        'aria-pressed': effFilter === f.id,
        text: f.label,
        onClick: () => {
          const nextPool = applyFilter(stylePool, f.id);
          const idx = nextPool.findIndex((x) => x.id === state.subject);
          state.filter = f.id;
          if (idx >= 0) {
            state.page = Math.floor(idx / PAGE_SIZE);
          } else if (nextPool.length > 0) {
            state.page = 0;
            state.subject = nextPool[0].id;
          } else {
            state.page = 0;
          }
          render();
          ensurePreloadStarted();
        },
      })
    );

    stack.appendChild(
      el('div', { className: 'ctrl-row' }, [
        el('h2', { className: 'ctrl-label', text: '筛选' }),
        el(
          'div',
          { style: 'flex: 999 1 320px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px;' },
          [
            el('div', { style: 'display: flex; flex-wrap: wrap; gap: 8px;' }, filterButtons),
            el('span', { className: 'mono', style: 'font-size: 12px; color: #6A6A6A;', text: `${filteredPool.length} / ${stylePool.length}` }),
          ]
        ),
      ])
    );

    // Subject grid + pagination
    const thumbs = pagedItems.map((item) => {
      const bd = BACKDROPS.find((b) => b.id === item.bg) || BACKDROPS[1];
      const on = activeItem.id === item.id;
      const ring = on
        ? `0 0 0 2px #FFFFFF, 0 0 0 4px ${ACCENT}`
        : 'inset 0 1px 0 rgba(255,255,255,0.9), inset 0 0 0 1px rgba(24,24,24,0.08)';
      const cachedImg = decodedImageCache.get(item.src);
      if (cachedImg) touchDecodedCache(item.src, cachedImg);
      const isReady = Boolean(cachedImg) || fetchedUrls.has(item.src);
      const thumbImg = el('img', {
        src: item.src,
        alt: '',
        width: 60,
        height: 60,
        decoding: isReady ? 'sync' : 'async',
        fetchpriority: isReady ? undefined : 'high',
        style: 'width:60px;height:60px;object-fit:cover;display:block;',
      });
      if (!isReady) {
        thumbImg.addEventListener(
          'load',
          () => {
            if (thumbImg.naturalWidth > 0) {
              fetchedUrls.add(item.src);
              failedPreloadAt.delete(item.src);
            }
          },
          { once: true }
        );
      }
      const btn = el(
        'button',
        {
          type: 'button',
          className: 'thumb-btn',
          'aria-label': item.name,
          'aria-pressed': on,
          style: `background:${makeStageBg(bd, 'softbox')};box-shadow:${ring};`,
          onClick: () => {
            state.subject = item.id;
            render();
          },
        },
        [thumbImg]
      );
      return btn;
    });

    const gridWrapChildren = [el('div', { className: 'thumb-grid' }, thumbs)];
    if (totalPages > 1) {
      gridWrapChildren.push(
        el('div', { style: 'display: flex; align-items: center; gap: 10px;' }, [
          el('button', {
            type: 'button',
            className: 'chip-btn',
            disabled: page === 0,
            style: `color:${page === 0 ? '#A0A0A0' : '#181818'};`,
            text: '上一页',
            onClick: () => {
              if (page > 0) {
                state.page = page - 1;
                render();
                ensurePreloadStarted();
              }
            },
          }),
          el('span', { className: 'mono', style: 'font-size: 12px; color: #6A6A6A; padding: 0 6px;', text: `${page + 1} / ${totalPages}` }),
          el('button', {
            type: 'button',
            className: 'chip-btn',
            disabled: page >= totalPages - 1,
            style: `color:${page >= totalPages - 1 ? '#A0A0A0' : '#181818'};`,
            text: '下一页',
            onClick: () => {
              if (page < totalPages - 1) {
                state.page = page + 1;
                render();
                ensurePreloadStarted();
              }
            },
          }),
        ])
      );
    }

    stack.appendChild(
      el('div', { className: 'ctrl-row-top' }, [
        el('h2', { className: 'ctrl-label', style: 'line-height: 60px;', text: '角色库' }),
        el('div', { style: 'flex: 999 1 320px; display: flex; flex-direction: column; gap: 14px;' }, gridWrapChildren),
      ])
    );
  } else {
    const notionPartLayer = (comp, variantId, ink = '#181818', paper = '#FFFFFF') => {
      if (!variantId || variantId === 'none') return '';
      const els = NOTION_PATHS[comp]?.[variantId];
      if (!els) return '';
      return els
        .map((e) => {
          const fill = e[1] === 'p' ? paper : e[1] === 'i' ? ink : 'none';
          const rule = e[2] ? ' fill-rule="evenodd" clip-rule="evenodd"' : '';
          return `<path d="${e[0]}" fill="${fill}"${rule}></path>`;
        })
        .join('');
    };

    const buildPartPreviewSvg = (comp, variantId) => {
      if (variantId === 'none') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="11" fill="none" stroke="#8C919C" stroke-width="2.2"/><line x1="16.2" y1="31.8" x2="31.8" y2="16.2" stroke="#8C919C" stroke-width="2.2" stroke-linecap="round"/></svg>`;
      }
      if (comp === 'hair') {
        return (
          `<svg viewBox="330 220 1000 1000" aria-hidden="true">` +
          `<g transform="translate(532 491)" opacity="0.28">${notionPartLayer('head', 'variant01', '#6A6A6A', '#FFFFFF')}</g>` +
          `<g transform="translate(266 222)">${notionPartLayer('hair', variantId, '#181818', '#FFFFFF')}</g>` +
          `</svg>`
        );
      }
      if (comp === 'glasses') {
        return (
          `<svg viewBox="640 650 510 340" aria-hidden="true">` +
          `<g transform="translate(610 681)">${notionPartLayer('glasses', variantId, '#181818', '#FFFFFF')}</g>` +
          `</svg>`
        );
      }
      if (comp === 'beard') {
        return (
          `<svg viewBox="680 790 480 390" aria-hidden="true">` +
          `<g transform="translate(532 491)" opacity="0.16">${notionPartLayer('head', 'variant01', '#6A6A6A', 'none')}</g>` +
          `<g transform="translate(653 805)">${notionPartLayer('beard', variantId, '#181818', '#FFFFFF')}</g>` +
          `</svg>`
        );
      }
      if (comp === 'mouth') {
        return (
          `<svg viewBox="800 855 250 175" aria-hidden="true">` +
          `<g transform="translate(791 872)">${notionPartLayer('mouth', variantId, '#181818', '#FFFFFF')}</g>` +
          `</svg>`
        );
      }
      if (comp === 'clothes') {
        return (
          `<svg viewBox="260 980 1200 680" aria-hidden="true">` +
          `<g transform="translate(151 1029)">${notionPartLayer('clothes', variantId, '#181818', '#FFFFFF')}</g>` +
          `</svg>`
        );
      }
      return '';
    };

    const addNotionVisualRow = (title, comp, items, stateKey, topAlign) => {
      stack.appendChild(
        el('div', { className: topAlign ? 'ctrl-row-top' : 'ctrl-row' }, [
          el('h2', { className: 'ctrl-label', style: topAlign ? 'line-height: 54px;' : undefined, text: title }),
          el(
            'div',
            { className: 'ctrl-body part-grid' },
            items.map((o) => {
              const btn = el('button', {
                type: 'button',
                className: 'part-btn',
                title: o.label,
                'aria-label': `${title}：${o.label}`,
                'aria-pressed': state[stateKey] === o.id,
                onClick: () => {
                  state[stateKey] = o.id;
                  render();
                },
              });
              btn.innerHTML = buildPartPreviewSvg(comp, o.id);
              return btn;
            })
          ),
        ])
      );
    };

    addNotionVisualRow('发型', 'hair', N_HAIRS, 'nHair', true);
    addNotionVisualRow('眼镜', 'glasses', N_GLASSES, 'nGlasses', false);
    addNotionVisualRow('胡须', 'beard', N_BEARDS, 'nBeard', false);
    addNotionVisualRow('表情', 'mouth', N_MOUTHS, 'nMouth', false);
    addNotionVisualRow('衣着', 'clothes', N_CLOTHES, 'nClothes', true);

    // Paper, duotone & MST 1-10 visual swatches (no text chips)
    const duotoneTint = mixHex('#FFFFFF', activeBackdrop.d, 0.28);
    const skinSwatches = [
      { id: 'paper', label: '纯白纸面', bg: '#FFFFFF' },
      { id: 'duotone', label: '22% 轻双色', bg: `linear-gradient(135deg, #FFFFFF 48%, ${duotoneTint} 52%)` },
      ...N_SKINS.map((o) => ({ id: o.id, label: o.label, bg: o.hex })),
    ];
    stack.appendChild(
      el('div', { className: 'ctrl-row' }, [
        el('h2', { className: 'ctrl-label', text: '纸面肤色' }),
        el(
          'div',
          { className: 'ctrl-body', style: 'gap: 4px;' },
          skinSwatches.map((o) =>
            el(
              'button',
              {
                type: 'button',
                className: 'swatch-btn',
                title: o.label,
                'aria-label': o.label,
                'aria-pressed': state.nSkin === o.id,
                onClick: () => {
                  state.nSkin = o.id;
                  render();
                },
              },
              [
                el('span', {
                  'aria-hidden': 'true',
                  className: 'swatch-dot',
                  style: `width:26px;height:26px;background:${o.bg};box-shadow:inset 0 0 0 1px rgba(24,24,24,0.18),0 0 0 2px #FFFFFF,0 0 0 4px ${state.nSkin === o.id ? ACCENT : 'transparent'};`,
                }),
              ]
            )
          )
        ),
      ])
    );
  }

  // 3. Shared Studio Controls: Lighting, Backdrop, Frame
  stack.appendChild(
    el('div', { className: 'ctrl-row' }, [
      el('h2', { className: 'ctrl-label', text: '光效' }),
      el(
        'div',
        { className: 'ctrl-body' },
        LIGHTINGS.map((l) =>
          el('button', {
            type: 'button',
            className: 'chip-btn lg',
            'aria-pressed': state.lighting === l.id,
            text: l.label,
            onClick: () => {
              state.lighting = l.id;
              render();
            },
          })
        )
      ),
    ])
  );

  stack.appendChild(
    el('div', { className: 'ctrl-row' }, [
      el('h2', { className: 'ctrl-label', text: '背景' }),
      el(
        'div',
        { style: 'flex: 999 1 320px; display: flex; flex-wrap: wrap; gap: 6px;' },
        BACKDROPS.map((b) =>
          el(
            'button',
            {
              type: 'button',
              className: 'swatch-btn',
              'aria-label': b.label,
              'aria-pressed': state.bg === b.id,
              onClick: () => {
                state.bg = b.id;
                render();
              },
            },
            [
              el('span', {
                'aria-hidden': 'true',
                className: 'swatch-dot',
                style: `width:28px;height:28px;background:${b.sw};box-shadow:inset 0 0 0 1px rgba(24,24,24,0.12),0 0 0 2px #FFFFFF,0 0 0 4px ${state.bg === b.id ? ACCENT : 'transparent'};`,
              }),
            ]
          )
        )
      ),
    ])
  );

  stack.appendChild(
    el('div', { className: 'ctrl-row' }, [
      el('h2', { className: 'ctrl-label', text: '画框' }),
      el(
        'div',
        { className: 'ctrl-body' },
        FRAMES.map((f) =>
          el('button', {
            type: 'button',
            className: 'chip-btn lg',
            'aria-pressed': state.frame === f.id,
            text: f.label,
            onClick: () => {
              state.frame = f.id;
              render();
            },
          })
        )
      ),
    ])
  );

  updatePreloadTargets(view);
}

// Static one-time wiring
document.getElementById('btn-copy').addEventListener('click', () => {
  const url = document.getElementById('url-box').textContent;
  const setStatus = (status) => {
    state.copyStatus = status;
    clearTimeout(copyTimer);
    render();
    copyTimer = setTimeout(() => {
      state.copyStatus = 'idle';
      render();
    }, 2000);
  };
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(url).then(() => setStatus('ok'), () => setStatus('fail'));
  } else {
    setStatus('fail');
  }
});

document.getElementById('btn-shuffle').addEventListener('click', () => {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  state.bg = pick(BACKDROPS).id;
  state.lighting = pick(LIGHTINGS).id;
  if (state.style === 'notion') {
    const skinChoices = ['paper', 'duotone', ...N_SKINS.map((k) => k.id)];
    state.nHair = pick(N_HAIRS).id;
    state.nGlasses = Math.random() < 0.4 ? pick(N_GLASSES.slice(1)).id : 'none';
    state.nBeard = Math.random() < 0.25 ? pick(N_BEARDS.slice(1)).id : 'none';
    state.nMouth = pick(N_MOUTHS).id;
    state.nClothes = pick(N_CLOTHES).id;
    state.nEyes = pick(N_EYES);
    state.nBrows = pick(N_BROWS);
    state.nNose = pick(N_NOSES);
    state.nSkin = pick(skinChoices);
  } else {
    const pool = state.style === 'muse' ? RASTER_CATALOG.muse : RASTER_CATALOG.studio;
    const filtered = applyFilter(pool, state.filter);
    const safePool = filtered.length ? filtered : pool;
    const idx = Math.floor(Math.random() * safePool.length);
    state.subject = safePool[idx].id;
    state.page = Math.floor(idx / PAGE_SIZE);
  }
  render();
  ensurePreloadStarted();
});

// Bottom accent cascade strip
const cascade = document.getElementById('cascade-strip');
for (let i = 0; i < 24; i++) {
  cascade.appendChild(
    el('div', {
      className: 'cascade-bar',
      style: `background:${i >= 9 && i <= 14 ? ACCENT : '#EEF0F3'};`,
    })
  );
}

window.addEventListener('resize', handleBgResize);
render();
drawBgFrame(performance.now());
requestAnimationFrame(() => requestAnimationFrame(playOpeningWaveOnce));
waitForInitialVisibleImages();
