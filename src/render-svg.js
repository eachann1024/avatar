import { mixHex } from './catalog.js';
import {
  NOTION_PORTRAIT_TRANSFORM,
  NOTION_VIEWBOX_SIZE,
  renderNotionBody,
} from './notion-svg.js';

function squirclePath(S) {
  // Smooth continuous Lamé n≈4 superellipse in 0..S coordinate space
  const k = +(S * 0.055).toFixed(2);
  const h = +(S * 0.5).toFixed(2);
  const m = +(S - k).toFixed(2);
  return `M 0 ${h} C 0 ${k} ${k} 0 ${h} 0 C ${m} 0 ${S} ${k} ${S} ${h} C ${S} ${m} ${m} ${S} ${h} ${S} C ${k} ${S} 0 ${m} 0 ${h} Z`;
}

function clipShape(frameId, S) {
  if (frameId === 'circle') {
    const r = S / 2;
    return `<circle cx="${r}" cy="${r}" r="${r}"/>`;
  }
  if (frameId === 'squircle') {
    return `<path d="${squirclePath(S)}"/>`;
  }
  return `<rect x="0" y="0" width="${S}" height="${S}"/>`;
}

function backdropDefsAndRect(backdrop, lighting, S) {
  if (backdrop.transparent) {
    return { defs: '', layer: '' };
  }
  const isPorcelain = lighting === 'porcelain';
  const cMid = isPorcelain ? mixHex('#F7F7F9', backdrop.l, 0.25) : backdrop.l;
  const cEnd = isPorcelain ? mixHex('#ECEEF2', backdrop.d, 0.22) : backdrop.d;
  const cx = isPorcelain ? '50%' : '30%';
  const cy = isPorcelain ? '26%' : '18%';
  const midStop = isPorcelain ? '68%' : '52%';

  let rimDefs = '';
  let rimRects = '';
  if (lighting === 'rim') {
    rimDefs =
      `<radialGradient id="rim1" cx="82%" cy="16%" r="48%"><stop offset="0%" stop-color="#0000FF" stop-opacity="0.18"/><stop offset="100%" stop-color="#0000FF" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="rim2" cx="18%" cy="88%" r="46%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.60"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`;
    rimRects = `<rect width="${S}" height="${S}" fill="url(#rim1)"/><rect width="${S}" height="${S}" fill="url(#rim2)"/>`;
  } else if (lighting === 'warm') {
    rimDefs = `<radialGradient id="rim1" cx="22%" cy="14%" r="58%"><stop offset="0%" stop-color="#FFCE84" stop-opacity="0.42"/><stop offset="100%" stop-color="#FFCE84" stop-opacity="0"/></radialGradient>`;
    rimRects = `<rect width="${S}" height="${S}" fill="url(#rim1)"/>`;
  } else if (lighting === 'porcelain') {
    rimDefs = `<radialGradient id="rim1" cx="50%" cy="10%" r="55%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.82"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`;
    rimRects = `<rect width="${S}" height="${S}" fill="url(#rim1)"/>`;
  } else {
    rimDefs = `<radialGradient id="rim1" cx="28%" cy="12%" r="52%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.65"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`;
    rimRects = `<rect width="${S}" height="${S}" fill="url(#rim1)"/>`;
  }

  const defs =
    `<radialGradient id="bg" cx="${cx}" cy="${cy}" r="85%">` +
    `<stop offset="0%" stop-color="#FFFFFF"/>` +
    `<stop offset="${midStop}" stop-color="${cMid}"/>` +
    `<stop offset="100%" stop-color="${cEnd}"/>` +
    `</radialGradient>` +
    rimDefs;

  const layer = `<rect width="${S}" height="${S}" fill="url(#bg)"/>` + rimRects;
  return { defs, layer };
}

export function renderNotionSvg(resolved) {
  const { backdrop, lighting, frame, size, notion } = resolved;
  const S = NOTION_VIEWBOX_SIZE;
  const { defs, layer } = backdropDefsAndRect(backdrop, lighting, S);

  const shadowColor =
    lighting === 'rim'
      ? 'rgba(0,0,120,0.20)'
      : lighting === 'warm'
      ? 'rgba(120,62,20,0.16)'
      : lighting === 'porcelain'
      ? 'rgba(24,24,24,0.10)'
      : 'rgba(24,24,24,0.14)';

  const body = renderNotionBody(notion, backdrop, lighting);

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${size}" height="${size}" role="img" aria-label="Notion 手绘头像">` +
    `<defs>` +
    `<clipPath id="frame">${clipShape(frame.id, S)}</clipPath>` +
    `<filter id="lift" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="40" stdDeviation="36" flood-color="${shadowColor}"/></filter>` +
    defs +
    `</defs>` +
    `<g clip-path="url(#frame)">` +
    layer +
    `<g filter="url(#lift)" transform="${NOTION_PORTRAIT_TRANSFORM}">` +
    body +
    `</g>` +
    `</g>` +
    `</svg>`
  );
}

function uint8ToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function renderRasterSvg(resolved, webpBytes) {
  const { backdrop, lighting, frame, size, rasterItem } = resolved;
  const S = 512;
  const { defs, layer } = backdropDefsAndRect(backdrop, lighting, S);
  const b64 = uint8ToBase64(new Uint8Array(webpBytes));
  const title = (rasterItem?.name || 'Avatar').replace(/[<>&"]/g, '');

  const filterDef =
    lighting === 'warm'
      ? `<filter id="grade"><feColorMatrix type="matrix" values="1.05 0.05 0.01 0 0  0.02 1.01 0.01 0 0  0.01 0.02 0.91 0 0  0 0 0 1 0"/></filter>`
      : lighting === 'rim'
      ? `<filter id="grade"><feComponentTransfer><feFuncR type="linear" slope="1.04" intercept="-0.02"/><feFuncG type="linear" slope="1.04" intercept="-0.02"/><feFuncB type="linear" slope="1.06" intercept="-0.02"/></feComponentTransfer></filter>`
      : '';
  const filterAttr = filterDef ? ' filter="url(#grade)"' : '';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${size}" height="${size}" role="img" aria-label="${title}">` +
    `<defs>` +
    `<clipPath id="frame">${clipShape(frame.id, S)}</clipPath>` +
    defs +
    filterDef +
    `</defs>` +
    `<g clip-path="url(#frame)">` +
    layer +
    `<image href="data:image/webp;base64,${b64}" x="0" y="0" width="${S}" height="${S}" preserveAspectRatio="xMidYMax slice"${filterAttr}/>` +
    `</g>` +
    `</svg>`
  );
}
