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

// Kinetic Base-inspired edge spectrum & dot-wave canvas
const bgCanvas = document.getElementById('bg-canvas');
const mouse = { x: -999, y: -999 };
let waves = [{ x: 420, y: 310, t: performance.now() }];
let rafId = null;
let bgIdle = false;

function triggerWave(fx, fy) {
  if (!bgCanvas) return;
  waves.push({ x: bgCanvas.clientWidth * fx, y: bgCanvas.clientHeight * fy, t: performance.now() });
  if (waves.length > 3) waves.shift();
  if (bgIdle) startBg();
}

function startBg() {
  if (!bgCanvas) return;
  const ctx = bgCanvas.getContext('2d');
  if (!ctx) return;
  cancelAnimationFrame(rafId);

  const W = bgCanvas.clientWidth || 1440;
  const H = bgCanvas.clientHeight || 920;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  bgCanvas.width = W * dpr;
  bgCanvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palette = ['#0000FF', '#A7E66B', '#EBBA00', '#CD99FD'];
  const edge = Math.max(76, W * 0.11);
  bgIdle = false;

  const draw = (now) => {
    ctx.clearRect(0, 0, W, H);
    const sec = now * 0.001;
    const cols = Math.max(16, Math.round(W / 30));
    const colW = W / cols;

    for (let i = 0; i < cols; i++) {
      const cx = i * colW + colW * 0.5;
      const nx = Math.abs((cx - W * 0.5) / (W * 0.5));
      if (nx < 0.8) continue;
      const fade = Math.min(1, (nx - 0.8) / 0.2);
      const h1 = 68 + 48 * Math.sin(sec * 0.9 + i * 0.7);
      const h2 = 54 + 40 * Math.cos(sec * 0.7 + i * 1.1);
      ctx.globalAlpha = 0.15 * fade;
      ctx.fillStyle = palette[i % palette.length];
      ctx.beginPath();
      ctx.roundRect(cx - 4, 84, 8, h1, 4);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(cx - 4, H - 28 - h2, 8, h2, 4);
      ctx.fill();
    }

    const live = [];
    for (let w = 0; w < waves.length; w++) if (now - waves[w].t < 1500) live.push(waves[w]);
    waves = live;

    const step = 16;
    for (let y = 84; y < H - 32; y += step) {
      const fy = Math.min(1, Math.min((y - 72) / 80, (H - 24 - y) / 160));
      if (fy <= 0) continue;
      for (let x = 16; x < W - 8; x += step) {
        const d = Math.min(x, W - x);
        if (d > edge && live.length === 0) continue;
        const base = d < edge ? (1 - d / edge) * fy : 0;

        let dx = 0;
        let dy = 0;
        const mdx = x - mouse.x;
        const mdy = y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist > 0.5 && mdist < 140) {
          const push = (1 - mdist / 140) * 7;
          dx = (mdx / mdist) * push;
          dy = (mdy / mdist) * push;
        }

        let amt = 0;
        for (let w = 0; w < live.length; w++) {
          const age = (now - live[w].t) / 1400;
          const delta = age * 980 - Math.hypot(x - live[w].x, y - live[w].y);
          if (delta > -42 && delta < 140) {
            const bell = delta < 0 ? 1 + delta / 42 : 1 - delta / 140;
            amt = Math.max(amt, bell * (1 - age) * fy);
          }
        }
        const alpha = Math.max(base * 0.42, amt * 0.62);
        if (alpha <= 0.02) continue;
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, 0.9 + amt * 1.35, 0, Math.PI * 2);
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
    if (!reduced) rafId = requestAnimationFrame(draw);
    else bgIdle = true;
  };
  rafId = requestAnimationFrame(draw);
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

function buildNotionSvgMarkup(backdrop, size, isMain) {
  const basePaper = state.nSkin === 'duotone' ? mixHex('#FFFFFF', backdrop.d, 0.22) : '#FFFFFF';
  const paperColor = state.lighting === 'warm' ? mixHex(basePaper, '#FFF4E0', 0.14) : basePaper;
  const mstObj = N_SKINS.find((k) => k.id === state.nSkin);
  const skinColor = mstObj ? mstObj.hex : paperColor;
  const inkColor = state.lighting === 'warm' ? '#2B1F17' : '#181818';
  const darkSkin = lum(skinColor) < 0.25;
  const featureInk = darkSkin ? '#F3EAE0' : inkColor;

  const filter =
    state.lighting === 'rim'
      ? 'drop-shadow(0 14px 20px rgba(0, 0, 120, 0.20)) contrast(1.05)'
      : state.lighting === 'warm'
      ? 'drop-shadow(0 14px 20px rgba(120, 62, 20, 0.16)) sepia(0.08)'
      : state.lighting === 'porcelain'
      ? 'drop-shadow(0 12px 18px rgba(24, 24, 24, 0.10))'
      : 'drop-shadow(0 14px 20px rgba(24, 24, 24, 0.14))';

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

  const cls = isMain ? ' class="hero-portrait"' : '';
  const a11y = isMain ? 'role="img" aria-label="Notion 手绘头像"' : 'aria-hidden="true"';

  return (
    `<svg${cls} viewBox="0 0 1744 1744" width="${size}" height="${size}" ${a11y} style="position:relative;width:100%;height:100%;display:block;filter:${filter};">` +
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
    `</g></svg>`
  );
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

  const stylePool = isMuse ? RASTER_CATALOG.muse : RASTER_CATALOG.studio;
  const filters = [
    { id: 'all', label: '全部' },
    { id: 'human', label: '人物' },
    ...(isMuse ? [{ id: 'pet', label: '萌宠' }] : []),
    { id: 'glasses', label: '眼镜' },
    { id: 'sunglasses', label: '墨镜' },
    { id: 'headwear', label: '头饰' },
    { id: 'beard', label: '胡须' },
  ];
  const effFilter = filters.some((f) => f.id === state.filter) ? state.filter : 'all';
  const filteredPool = applyFilter(stylePool, effFilter);
  const safePool = filteredPool.length ? filteredPool : stylePool;
  const totalPages = Math.max(1, Math.ceil(safePool.length / PAGE_SIZE));
  const page = Math.min(state.page, totalPages - 1);
  const pagedItems = safePool.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const activeItem = safePool.find((x) => x.id === state.subject) || stylePool.find((x) => x.id === state.subject) || safePool[0];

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
      const cls = isMain ? ' class="hero-portrait"' : '';
      const alt = isMain ? activeItem.name.replace(/"/g, '&quot;') : '';
      container.innerHTML =
        `<div class="rim-layer" aria-hidden="true" style="background:${rimOverlay};"></div>` +
        `<img${cls} src="${activeItem.src}" alt="${alt}" width="${size}" height="${size}" style="position:relative;width:100%;height:100%;object-fit:cover;display:block;filter:${filterCss};">`;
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
          triggerWave(0.24, 0.34);
          render();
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
          triggerWave(0.24, 0.34);
          render();
        },
      }),
      el('button', {
        type: 'button',
        className: 'seg-tab',
        'aria-pressed': isNotion,
        text: 'Notion 手绘',
        onClick: () => {
          state.style = 'notion';
          triggerWave(0.24, 0.34);
          render();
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
          triggerWave(0.24, 0.34);
          render();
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
            triggerWave(0.24, 0.34);
            render();
          },
        },
        [
          el('img', {
            src: item.src,
            alt: '',
            width: 60,
            height: 60,
            loading: 'lazy',
            style: 'width:60px;height:60px;object-fit:cover;display:block;',
          }),
        ]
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
    const addNotionChipRow = (title, items, stateKey, compact, topAlign) => {
      stack.appendChild(
        el('div', { className: topAlign ? 'ctrl-row-top' : 'ctrl-row' }, [
          el('h2', { className: 'ctrl-label', style: topAlign ? 'line-height: 44px;' : undefined, text: title }),
          el(
            'div',
            { className: 'ctrl-body' },
            items.map((o) =>
              el('button', {
                type: 'button',
                className: compact ? 'chip-btn compact' : 'chip-btn',
                'aria-pressed': state[stateKey] === o.id,
                text: o.label,
                onClick: () => {
                  state[stateKey] = o.id;
                  triggerWave(0.24, 0.34);
                  render();
                },
              })
            )
          ),
        ])
      );
    };

    addNotionChipRow('发型', N_HAIRS, 'nHair', true, true);
    addNotionChipRow('眼镜', N_GLASSES, 'nGlasses', false, false);
    addNotionChipRow('胡须', N_BEARDS, 'nBeard', false, false);
    addNotionChipRow('表情', N_MOUTHS, 'nMouth', false, false);
    addNotionChipRow('衣着', N_CLOTHES, 'nClothes', true, false);

    // Paper & MST 1-10 skin tones
    const paperModes = [
      { id: 'paper', label: '纯白纸面' },
      { id: 'duotone', label: '22% 轻双色' },
    ];
    stack.appendChild(
      el('div', { className: 'ctrl-row-top' }, [
        el('h2', { className: 'ctrl-label', style: 'line-height: 44px;', text: '纸面肤色' }),
        el('div', { style: 'flex: 999 1 320px; display: flex; flex-direction: column; align-items: flex-start; gap: 8px;' }, [
          el(
            'div',
            { style: 'display: flex; flex-wrap: wrap; gap: 8px;' },
            paperModes.map((o) =>
              el('button', {
                type: 'button',
                className: 'chip-btn',
                'aria-pressed': state.nSkin === o.id,
                text: o.label,
                onClick: () => {
                  state.nSkin = o.id;
                  triggerWave(0.24, 0.34);
                  render();
                },
              })
            )
          ),
          el(
            'div',
            { style: 'display: flex; flex-wrap: wrap; gap: 4px;' },
            N_SKINS.map((o) =>
              el(
                'button',
                {
                  type: 'button',
                  className: 'swatch-btn',
                  'aria-label': o.label,
                  'aria-pressed': state.nSkin === o.id,
                  onClick: () => {
                    state.nSkin = o.id;
                    triggerWave(0.24, 0.34);
                    render();
                  },
                },
                [
                  el('span', {
                    'aria-hidden': 'true',
                    className: 'swatch-dot',
                    style: `width:26px;height:26px;background:${o.hex};box-shadow:inset 0 0 0 1px rgba(24,24,24,0.14),0 0 0 2px #FFFFFF,0 0 0 4px ${state.nSkin === o.id ? ACCENT : 'transparent'};`,
                  }),
                ]
              )
            )
          ),
        ]),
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
              triggerWave(0.24, 0.34);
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
                triggerWave(0.24, 0.34);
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
              triggerWave(0.24, 0.34);
              render();
            },
          })
        )
      ),
    ])
  );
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
  triggerWave(0.22, 0.56);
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
  triggerWave(0.24, 0.34);
  render();
});

document.getElementById('app').addEventListener('mousemove', (e) => {
  if (!bgCanvas) return;
  const rect = bgCanvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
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

window.addEventListener('resize', startBg);
render();
startBg();
