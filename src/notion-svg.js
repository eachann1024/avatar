import { NOTION_PATHS } from './notion-paths.js';
import { N_SKINS, lum, mixHex } from './catalog.js';

export const NOTION_VIEWBOX_SIZE = 1744;
export const NOTION_PORTRAIT_TRANSFORM =
  'translate(0 174.4) translate(872 872) scale(1.28) translate(-872 -872)';

export const NOTION_LAYER_POS = {
  head: [532, 491],
  clothes: [151, 1029],
  hair: [266, 222],
  mouth: [791, 872],
  beard: [653, 805],
  nose: [901, 669],
  eyes: [805, 733],
  glasses: [610, 681],
  eyebrows: [775, 657],
};

export const DARK_SKIN_FEATURE_INK = '#F3EAE0';
export const DARK_SKIN_BEARD_INK = '#9E8C7C';
export const DARK_SKIN_EYEWEAR_INK = '#DED3C4';

const SUNGLASSES_IDS = new Set(['variant01', 'variant09']);

export function resolveNotionPalette(nSkin, backdrop, lighting) {
  const basePaper = nSkin === 'duotone' ? mixHex('#FFFFFF', backdrop.d, 0.22) : '#FFFFFF';
  const paperColor = lighting === 'warm' ? mixHex(basePaper, '#FFF4E0', 0.14) : basePaper;
  const mstObj = N_SKINS.find((k) => k.id === nSkin);
  const skinColor = mstObj ? mstObj.hex : paperColor;
  const inkColor = lighting === 'warm' ? '#2B1F17' : '#181818';
  const darkSkin = lum(skinColor) < 0.25;
  const featureInk = darkSkin ? DARK_SKIN_FEATURE_INK : inkColor;
  return { paperColor, skinColor, inkColor, darkSkin, featureInk };
}

function renderPathList(comp, variantId, paperFill, inkFill) {
  if (!variantId || variantId === 'none') return '';
  const els = NOTION_PATHS[comp]?.[variantId];
  if (!els || !els.length) return '';
  let out = '';
  for (let i = 0; i < els.length; i++) {
    const e = els[i];
    const fill = e[1] === 'p' ? paperFill : e[1] === 'i' ? inkFill : 'none';
    const rule = e[2] ? ' fill-rule="evenodd" clip-rule="evenodd"' : '';
    out += `<path d="${e[0]}" fill="${fill}"${rule}/>`;
  }
  return out;
}

export function renderNotionPartGroup(comp, variantId, { ink, paper }) {
  const [x, y] = NOTION_LAYER_POS[comp];
  return `<g transform="translate(${x} ${y})">${renderPathList(comp, variantId, paper, ink)}</g>`;
}

export function renderNotionBody(notion, backdrop, lighting) {
  const { paperColor, skinColor, inkColor, darkSkin, featureInk } = resolveNotionPalette(
    notion.nSkin,
    backdrop,
    lighting
  );
  const beardInk = darkSkin ? DARK_SKIN_BEARD_INK : inkColor;
  const glassesInk =
    darkSkin && !SUNGLASSES_IDS.has(notion.nGlasses) ? DARK_SKIN_EYEWEAR_INK : inkColor;

  return (
    renderNotionPartGroup('head', 'variant01', { paper: skinColor, ink: inkColor }) +
    renderNotionPartGroup('clothes', notion.nClothes, { paper: paperColor, ink: inkColor }) +
    renderNotionPartGroup('hair', notion.nHair, { paper: paperColor, ink: inkColor }) +
    renderNotionPartGroup('mouth', notion.nMouth, { paper: paperColor, ink: featureInk }) +
    renderNotionPartGroup('beard', notion.nBeard, { paper: paperColor, ink: beardInk }) +
    renderNotionPartGroup('nose', notion.nNose, { paper: paperColor, ink: featureInk }) +
    renderNotionPartGroup('eyes', notion.nEyes, { paper: paperColor, ink: featureInk }) +
    renderNotionPartGroup('glasses', notion.nGlasses, { paper: paperColor, ink: glassesInk }) +
    renderNotionPartGroup('eyebrows', notion.nBrows, { paper: paperColor, ink: featureInk })
  );
}
