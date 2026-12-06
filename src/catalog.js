import { RASTER_CATALOG } from './catalog-data.js';

export { RASTER_CATALOG };

export const PUBLIC_STYLES = ['muse', 'notion'];
export const DEFAULT_STYLE = 'muse';
export const DEFAULT_LIGHTING = 'softbox';
export const DEFAULT_FRAME = 'circle';
export const DEFAULT_SIZE = 512;

export const BACKDROPS = [
  { id: 'porcelain', label: '极简白棚', l: '#FFFFFF', d: '#ECEEF2', sw: '#F5F5F7', glow: 'rgba(24,24,24,0.12)' },
  { id: 'periwinkle', label: '浅鸢尾蓝', l: '#EEF2FF', d: '#D2DDFF', sw: '#DCE5FF', glow: 'rgba(79,91,255,0.22)' },
  { id: 'peach', label: '暖蜜桃', l: '#FEF0DC', d: '#F8D4A8', sw: '#FDE6C4', glow: 'rgba(235,155,75,0.22)' },
  { id: 'butter', label: '奶油黄', l: '#FEF6D3', d: '#FAE293', sw: '#FEF0B8', glow: 'rgba(235,190,50,0.22)' },
  { id: 'mint', label: '薄荷绿', l: '#E3F8EC', d: '#BCEBD0', sw: '#D7F5E3', glow: 'rgba(56,178,116,0.22)' },
  { id: 'sky', label: '晴空蓝', l: '#E6F0FF', d: '#C3DAFE', sw: '#DBEAFE', glow: 'rgba(59,130,246,0.22)' },
  { id: 'lavender', label: '薰衣草', l: '#EFEBFF', d: '#D7CCFF', sw: '#E9E4FF', glow: 'rgba(139,92,246,0.22)' },
  { id: 'blush', label: '樱花粉', l: '#FDE9F2', d: '#F9C7DF', sw: '#FCE1EC', glow: 'rgba(236,72,153,0.20)' },
  { id: 'coral', label: '柔珊瑚', l: '#FFE9E5', d: '#FCC8BF', sw: '#FFE0DC', glow: 'rgba(244,106,86,0.22)' },
  { id: 'sage', label: '鼠尾草', l: '#EDF6E1', d: '#D2E7B8', sw: '#E5F2D6', glow: 'rgba(120,168,72,0.22)' },
];

export const LIGHTINGS = [
  { id: 'softbox', label: '柔光棚拍' },
  { id: 'rim', label: '轮廓逆光' },
  { id: 'warm', label: '暖调胶片' },
  { id: 'porcelain', label: '极简白棚' },
];

export const FRAMES = [
  { id: 'circle', label: '圆形', r: '50%' },
  { id: 'squircle', label: '超椭圆', r: '26%' },
  { id: 'rounded', label: '方角', r: '0px' },
];

export const N_HAIRS = [
  { id: 'variant01', slug: 'short-crop', label: '蓬松短发', headwear: 'none' },
  { id: 'variant06', slug: 'short-side-part', label: '复古侧分', headwear: 'none' },
  { id: 'variant17', slug: 'short-quiff', label: '飞机头', headwear: 'none' },
  { id: 'variant18', slug: 'short-slick', label: '利落偏分', headwear: 'none' },
  { id: 'variant21', slug: 'short-tousled', label: '微翘短发', headwear: 'none' },
  { id: 'variant60', slug: 'buzz', label: '极简寸头', headwear: 'none' },
  { id: 'variant04', slug: 'medium-bob', label: '波波头', headwear: 'none' },
  { id: 'variant36', slug: 'medium-straight', label: '优雅中发', headwear: 'none' },
  { id: 'variant43', slug: 'medium-flip', label: '微翘中发', headwear: 'none' },
  { id: 'variant02', slug: 'long-wavy', label: '微卷长发', headwear: 'none' },
  { id: 'variant10', slug: 'long-straight', label: '直顺长发', headwear: 'none' },
  { id: 'variant28', slug: 'long-layered', label: '飘逸长发', headwear: 'none' },
  { id: 'variant39', slug: 'long-ponytail', label: '高马尾', headwear: 'none' },
  { id: 'variant20', slug: 'medium-curls', label: '云朵卷发', headwear: 'none' },
  { id: 'variant40', slug: 'curly-top', label: '活力小卷', headwear: 'none' },
  { id: 'variant29', slug: 'bun-high', label: '丸子头', headwear: 'none' },
  { id: 'variant48', slug: 'bun-bangs', label: '齐刘海丸子', headwear: 'none' },
  { id: 'variant59', slug: 'twin-buns', label: '双丸子头', headwear: 'none' },
  { id: 'hat', slug: 'cap', label: '棒球帽', headwear: 'cap' },
  { id: 'variant14', slug: 'beanie', label: '毛线帽', headwear: 'beanie' },
  { id: 'variant08', slug: 'headband', label: '发带长发', headwear: 'headband' },
  { id: 'variant61', slug: 'turban', label: '文化缠头', headwear: 'turban' },
  { id: 'variant62', slug: 'headscarf-classic', label: '经典头巾', headwear: 'headscarf' },
  { id: 'variant63', slug: 'headscarf-draped', label: '轻盈头巾', headwear: 'headscarf' },
];

export const N_GLASSES = [
  { id: 'none', slug: 'none', label: '无' },
  { id: 'variant11', slug: 'round', label: '圆框', alias: ['minimal'] },
  { id: 'variant08', slug: 'square', label: '方框' },
  { id: 'variant01', slug: 'sunglasses-classic', label: '经典墨镜' },
  { id: 'variant09', slug: 'sunglasses-round', label: '圆墨镜' },
];

export const N_BEARDS = [
  { id: 'none', slug: 'none', label: '无' },
  { id: 'variant04', slug: 'stubble', label: '轻胡茬' },
  { id: 'variant07', slug: 'mustache', label: '八字胡' },
  { id: 'variant08', slug: 'goatee', label: '山羊胡' },
  { id: 'variant01', slug: 'short-beard', label: '短胡须' },
  { id: 'variant02', slug: 'full-beard', label: '络腮胡' },
];

export const N_MOUTHS = [
  { id: 'variant22', slug: 'smile-gentle', label: '微笑', alias: ['smile-warm', 'variant03'] },
  { id: 'variant14', slug: 'smile-bright', label: '开怀笑', alias: ['smile-open', 'variant05'] },
  { id: 'variant25', slug: 'smile-grin', label: '大笑' },
  { id: 'variant17', slug: 'smirk', label: '轻笑' },
  { id: 'variant13', slug: 'calm', label: '淡定', alias: ['serious', 'variant01'] },
];

export const N_CLOTHES = [
  { id: 'variant14', slug: 'sweater', label: '针织衫' },
  { id: 'variant16', slug: 'jacket', label: '翻领外套' },
  { id: 'variant17', slug: 'varsity', label: '拼色夹克' },
  { id: 'variant18', slug: 'rock-jacket', label: '机车夹克' },
  { id: 'variant20', slug: 'tie-shirt', label: '衬衫领带' },
  { id: 'variant21', slug: 'collar', label: '圆领衬衣' },
  { id: 'variant23', slug: 'hoodie', label: '连帽卫衣' },
  { id: 'variant25', slug: 'pocket-shirt', label: '工装衬衫' },
];

export const N_EYE_OPTIONS = [
  { id: 'variant05', slug: 'v05', label: '明亮豆豆眼' },
  { id: 'variant04', slug: 'v04', label: '灵动圆眼' },
  { id: 'variant03', slug: 'v03', label: '弯弯笑眼' },
];
export const N_EYES = N_EYE_OPTIONS.map((x) => x.id);
export const N_BROWS = ['variant09', 'variant01', 'variant05', 'variant07'];
export const N_NOSES = ['variant06', 'variant03', 'variant12'];

export const NOTION_DEFAULTS = {
  hair: 'variant01',
  eyes: 'variant05',
  brows: 'variant09',
  nose: 'variant06',
  glasses: 'none',
  beard: 'none',
  mouth: 'variant22',
  clothes: 'variant23',
  skin: 'duotone',
};

export function toVariantSlug(id) {
  return id.replace('variant', 'v');
}

export const N_SKINS = [
  { id: 'mst-1', hex: '#f6ede4', label: 'MST 1 象牙瓷' },
  { id: 'mst-2', hex: '#f3e7db', label: 'MST 2 浅米白' },
  { id: 'mst-3', hex: '#f7ead0', label: 'MST 3 暖象牙' },
  { id: 'mst-4', hex: '#eadaba', label: 'MST 4 柔杏色' },
  { id: 'mst-5', hex: '#d7bd96', label: 'MST 5 浅麦色' },
  { id: 'mst-6', hex: '#a07e56', label: 'MST 6 暖棕' },
  { id: 'mst-7', hex: '#825c43', label: 'MST 7 焦糖棕' },
  { id: 'mst-8', hex: '#604134', label: 'MST 8 浓咖' },
  { id: 'mst-9', hex: '#3a312a', label: 'MST 9 深褐' },
  { id: 'mst-10', hex: '#292420', label: 'MST 10 炭黑褐' },
];

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function mixHex(a, b, t) {
  const pa = hexToRgb(a);
  const pb = hexToRgb(b);
  return (
    '#' +
    [0, 1, 2]
      .map((i) => Math.max(0, Math.min(255, Math.round(pa[i] + (pb[i] - pa[i]) * t))).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function lum(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255;
}

export function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function mulberry32(seedInt) {
  let a = seedInt >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normVariant(val, pool, fallback) {
  if (!val) return fallback;
  const s = String(val).trim().toLowerCase();
  const mapped = /^v\d+$/.test(s) ? 'variant' + s.slice(1) : s;
  if (pool.includes(mapped)) return mapped;
  return fallback;
}

function findBySlugOrId(list, val) {
  if (!val) return null;
  const s = String(val).trim().toLowerCase();
  return list.find((x) => x.slug === s || x.id === s || (x.alias && x.alias.includes(s))) || null;
}

export function resolveBackdrop(bgParam, seed) {
  if (bgParam) {
    const raw = String(bgParam).trim().toLowerCase();
    if (raw === 'transparent' || raw === 'none') {
      return { id: 'transparent', label: '透明背景', l: '#FFFFFF', d: '#ECEEF2', sw: 'transparent', transparent: true };
    }
    const named = BACKDROPS.find((b) => b.id === raw);
    if (named) return { ...named, transparent: false };
    const hexMatch = raw.match(/^#?([0-9a-f]{6})$/);
    if (hexMatch) {
      const hex = '#' + hexMatch[1].toUpperCase();
      return {
        id: hexMatch[1].toLowerCase(),
        label: hex,
        l: mixHex('#FFFFFF', hex, 0.45),
        d: mixHex(hex, '#181818', 0.08),
        sw: hex,
        transparent: false,
      };
    }
  }
  if (seed) {
    const pool = BACKDROPS.slice(1); // vibrant studio pastels
    return { ...pool[fnv1a(seed + '|bg') % pool.length], transparent: false };
  }
  return { ...BACKDROPS[1], transparent: false };
}

export function filterRasterPool(style, filters = {}) {
  const base = style === 'studio' ? RASTER_CATALOG.studio : RASTER_CATALOG.muse;
  let pool = base;
  if (filters.kind && filters.kind !== 'all') {
    const k = String(filters.kind).toLowerCase();
    pool = pool.filter((x) => x.kind === k);
  }
  if (filters.glasses && filters.glasses !== 'all') {
    const g = String(filters.glasses).toLowerCase();
    pool = pool.filter((x) => x.glasses === g);
  }
  if (filters.headwear && filters.headwear !== 'all') {
    const hw = String(filters.headwear).toLowerCase();
    if (hw === 'any' || hw === 'true' || hw === 'yes') {
      pool = pool.filter((x) => x.headwear !== 'none');
    } else if (hw === 'none' || hw === 'false') {
      pool = pool.filter((x) => x.headwear === 'none');
    } else {
      pool = pool.filter((x) => x.headwear === hw);
    }
  }
  if (filters.beard && filters.beard !== 'all') {
    const b = String(filters.beard).toLowerCase();
    if (b === 'any' || b === 'true' || b === 'yes' || b === 'beard') {
      pool = pool.filter((x) => x.beard !== 'none');
    } else if (b === 'none' || b === 'false') {
      pool = pool.filter((x) => x.beard === 'none');
    }
  }
  if (filters.skin && filters.skin !== 'all') {
    const sk = String(filters.skin).toLowerCase();
    pool = pool.filter((x) => x.skin === sk);
  }
  return pool.length ? pool : base;
}

export function resolveAvatarRequest(params, origin = 'https://avatar.cooool.top') {
  const get = (k) => (typeof params.get === 'function' ? params.get(k) : params[k]);
  const rawStyle = String(get('style') || DEFAULT_STYLE).trim().toLowerCase();
  const style = rawStyle === 'studio' || rawStyle === 'notion' ? rawStyle : DEFAULT_STYLE;

  const rawLight = String(get('light') || DEFAULT_LIGHTING).trim().toLowerCase();
  const lighting = LIGHTINGS.some((l) => l.id === rawLight) ? rawLight : DEFAULT_LIGHTING;

  const rawFrame = String(get('frame') || DEFAULT_FRAME).trim().toLowerCase();
  const frameId =
    rawFrame === 'circle'
      ? 'circle'
      : rawFrame === 'rounded' || rawFrame === 'square'
      ? 'rounded'
      : rawFrame === 'squircle'
      ? 'squircle'
      : DEFAULT_FRAME;
  const frame = FRAMES.find((f) => f.id === frameId) || FRAMES.find((f) => f.id === DEFAULT_FRAME) || FRAMES[0];

  const rawSize = Number(get('size') || DEFAULT_SIZE);
  const size = Number.isFinite(rawSize) ? Math.max(32, Math.min(512, Math.round(rawSize))) : DEFAULT_SIZE;

  const seed = get('seed') ? String(get('seed')).trim() : '';
  const bgParam = get('bg') ? String(get('bg')).trim() : '';

  if (style === 'notion') {
    const hasExplicitTrait = Boolean(
      get('hair') || get('eyes') || get('brows') || get('nose') ||
      get('glasses') || get('beard') || get('mouth') || get('clothes') || get('skin') || get('headwear')
    );
    const rng = seed ? mulberry32(fnv1a('notion|' + seed)) : null;
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];

    let hairObj = findBySlugOrId(N_HAIRS, get('hair'));
    if (!hairObj && get('headwear')) {
      const hw = String(get('headwear')).toLowerCase();
      const hwPool = N_HAIRS.filter((h) => (hw === 'any' ? h.headwear !== 'none' : h.headwear === hw));
      if (hwPool.length) hairObj = rng ? pick(hwPool) : hwPool[0];
    }
    if (!hairObj) {
      hairObj = rng && !hasExplicitTrait ? pick(N_HAIRS) : N_HAIRS.find((h) => h.id === NOTION_DEFAULTS.hair) || N_HAIRS[0];
    }

    const glassesObj =
      findBySlugOrId(N_GLASSES, get('glasses')) ||
      (rng && !hasExplicitTrait
        ? rng() < 0.35
          ? pick(N_GLASSES.slice(1))
          : N_GLASSES[0]
        : N_GLASSES.find((g) => g.id === NOTION_DEFAULTS.glasses) || N_GLASSES[0]);

    const beardObj =
      findBySlugOrId(N_BEARDS, get('beard')) ||
      (rng && !hasExplicitTrait
        ? rng() < 0.22
          ? pick(N_BEARDS.slice(1))
          : N_BEARDS[0]
        : N_BEARDS.find((b) => b.id === NOTION_DEFAULTS.beard) || N_BEARDS[0]);

    const mouthObj =
      findBySlugOrId(N_MOUTHS, get('mouth')) ||
      (rng && !hasExplicitTrait ? pick(N_MOUTHS) : N_MOUTHS.find((m) => m.id === NOTION_DEFAULTS.mouth) || N_MOUTHS[0]);

    const clothesObj =
      findBySlugOrId(N_CLOTHES, get('clothes')) ||
      (rng && !hasExplicitTrait ? pick(N_CLOTHES) : N_CLOTHES.find((c) => c.id === NOTION_DEFAULTS.clothes) || N_CLOTHES[0]);

    const nEyes = normVariant(get('eyes'), N_EYES, rng && !hasExplicitTrait ? pick(N_EYES) : NOTION_DEFAULTS.eyes);
    const nBrows = normVariant(get('brows'), N_BROWS, rng && !hasExplicitTrait ? pick(N_BROWS) : NOTION_DEFAULTS.brows);
    const nNose = normVariant(get('nose'), N_NOSES, rng && !hasExplicitTrait ? pick(N_NOSES) : NOTION_DEFAULTS.nose);

    const rawSkin = String(get('skin') || '').trim().toLowerCase();
    const validSkins = ['paper', 'duotone', ...N_SKINS.map((k) => k.id)];
    const nSkin = validSkins.includes(rawSkin) ? rawSkin : NOTION_DEFAULTS.skin;

    const backdrop = resolveBackdrop(bgParam, seed || null);
    const eSlug = toVariantSlug(nEyes);
    const brSlug = toVariantSlug(nBrows);
    const noSlug = toVariantSlug(nNose);

    const qs = new URLSearchParams({
      style: 'notion',
      hair: hairObj.slug,
      eyes: eSlug,
      brows: brSlug,
      nose: noSlug,
      glasses: glassesObj.slug,
      beard: beardObj.slug,
      mouth: mouthObj.slug,
      clothes: clothesObj.slug,
      skin: nSkin,
      light: lighting,
      bg: backdrop.id,
      frame: frame.id,
    });
    if (size !== DEFAULT_SIZE) qs.set('size', String(size));

    return {
      style,
      lighting,
      backdrop,
      frame,
      size,
      seed: seed || null,
      rasterItem: null,
      notion: {
        nHair: hairObj.id,
        hairSlug: hairObj.slug,
        nEyes,
        eyesSlug: eSlug,
        nBrows,
        browsSlug: brSlug,
        nNose,
        noseSlug: noSlug,
        nGlasses: glassesObj.id,
        glassesSlug: glassesObj.slug,
        nBeard: beardObj.id,
        beardSlug: beardObj.slug,
        nMouth: mouthObj.id,
        mouthSlug: mouthObj.slug,
        nClothes: clothesObj.id,
        clothesSlug: clothesObj.slug,
        nSkin,
      },
      canonicalUrl: `${origin}/v1/a.svg?${qs.toString()}`,
    };
  }

  // Muse 3D or Studio Editorial
  const fullPool = style === 'studio' ? RASTER_CATALOG.studio : RASTER_CATALOG.muse;
  let item = seed ? fullPool.find((x) => x.id === seed) : null;
  if (!item) {
    const filtered = filterRasterPool(style, {
      kind: get('kind'),
      glasses: get('glasses'),
      headwear: get('headwear'),
      beard: get('beard'),
      skin: get('skin'),
    });
    item = seed ? filtered[fnv1a(style + '|' + seed) % filtered.length] : filtered[0];
  }

  const backdrop = resolveBackdrop(bgParam || (!seed ? item.bg : ''), bgParam ? null : seed || item.id);
  const qs = new URLSearchParams({
    style,
    seed: item.id,
    light: lighting,
    bg: backdrop.id,
    frame: frame.id,
  });
  if (size !== DEFAULT_SIZE) qs.set('size', String(size));

  return {
    style,
    lighting,
    backdrop,
    frame,
    size,
    seed: seed || item.id,
    rasterItem: item,
    notion: null,
    canonicalUrl: `${origin}/v1/a.png?${qs.toString()}`,
  };
}

export function getPublicCatalogSummary() {
  return {
    version: '1.0',
    license: {
      code: 'MIT',
      notionArtwork: 'CC0-1.0 (Notionists by Pablo Stanley)',
      rasterArtwork: 'CC0-1.0 / Public Open Avatar Library',
    },
    styles: ['muse', 'studio', 'notion'],
    counts: {
      muse: RASTER_CATALOG.muse.length,
      museHumans: RASTER_CATALOG.muse.filter((x) => x.kind === 'human').length,
      musePets: RASTER_CATALOG.muse.filter((x) => x.kind === 'pet').length,
      studio: RASTER_CATALOG.studio.length,
      notionHairs: N_HAIRS.length,
      notionGlasses: N_GLASSES.length,
      notionBeards: N_BEARDS.length,
      notionMouths: N_MOUTHS.length,
      notionClothes: N_CLOTHES.length,
      notionSkins: N_SKINS.length + 2,
    },
    lightings: LIGHTINGS,
    backdrops: BACKDROPS,
    frames: FRAMES,
    notion: {
      hairs: N_HAIRS.map(({ id, slug, label, headwear }) => ({ id, slug, label, headwear })),
      glasses: N_GLASSES,
      beards: N_BEARDS,
      mouths: N_MOUTHS,
      clothes: N_CLOTHES,
      eyes: N_EYES.map((id) => ({ id, slug: toVariantSlug(id) })),
      brows: N_BROWS.map((id) => ({ id, slug: toVariantSlug(id) })),
      noses: N_NOSES.map((id) => ({ id, slug: toVariantSlug(id) })),
      skins: [
        { id: 'paper', label: '纯白纸面' },
        { id: 'duotone', label: '22% 轻双色' },
        ...N_SKINS,
      ],
    },
    catalog: RASTER_CATALOG,
  };
}
