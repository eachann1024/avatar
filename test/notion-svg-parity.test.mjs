import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BACKDROPS,
  N_BEARDS,
  N_BROWS,
  N_CLOTHES,
  N_EYES,
  N_GLASSES,
  N_HAIRS,
  N_MOUTHS,
  N_NOSES,
  resolveAvatarRequest,
} from '../src/catalog.js';
import {
  DARK_SKIN_BEARD_INK,
  DARK_SKIN_EYEWEAR_INK,
  DARK_SKIN_FEATURE_INK,
  NOTION_LAYER_POS,
  NOTION_PORTRAIT_TRANSFORM,
  renderNotionBody,
  renderNotionPartGroup,
} from '../src/notion-svg.js';
import { renderNotionSvg } from '../src/render-svg.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function walkJsFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJsFiles(full));
    else if (entry.name.endsWith('.js') || entry.name.endsWith('.mjs')) out.push(full);
  }
  return out;
}

function extractLayerGroup(svg, comp) {
  const [x, y] = NOTION_LAYER_POS[comp];
  const prefix = `<g transform="translate(${x} ${y})">`;
  const start = svg.indexOf(prefix);
  assert.notEqual(start, -1, `Expected layer "${comp}" at translate(${x} ${y})`);
  const end = svg.indexOf('</g>', start);
  return svg.slice(start + prefix.length, end);
}

test('only src/notion-svg.js imports notion-paths.js or defines Notion layer geometry and dark-skin ink', () => {
  const srcFiles = walkJsFiles(path.join(ROOT, 'src'));

  for (const fullPath of srcFiles) {
    const rel = path.relative(ROOT, fullPath);
    if (rel === 'src/notion-svg.js' || rel === 'src/notion-paths.js') continue;

    const code = fs.readFileSync(fullPath, 'utf8');
    assert.ok(
      !/notion-paths\.js/.test(code),
      `${rel} must not import notion-paths.js directly; render Notion SVG through src/notion-svg.js`
    );
    assert.ok(
      !code.includes('translate(532 491)') && !/\bPART_POS\b/.test(code),
      `${rel} duplicates Notion layer coordinates; import NOTION_LAYER_POS / renderNotionPartGroup from src/notion-svg.js`
    );
    for (const color of [DARK_SKIN_BEARD_INK, DARK_SKIN_EYEWEAR_INK, DARK_SKIN_FEATURE_INK]) {
      assert.ok(
        !code.includes(color),
        `${rel} duplicates Notion dark-skin ink color ${color}; delegate to renderNotionBody in src/notion-svg.js`
      );
    }
  }

  for (const consumer of ['src/render-svg.js', 'src/web/app.js']) {
    const code = fs.readFileSync(path.join(ROOT, consumer), 'utf8');
    assert.ok(
      code.includes('renderNotionBody'),
      `${consumer} must render Notion portraits via renderNotionBody from src/notion-svg.js`
    );
  }
});

test('renderNotionSvg embeds renderNotionBody verbatim inside the shared portrait transform', () => {
  const resolved = resolveAvatarRequest(
    new URLSearchParams({
      style: 'notion',
      hair: 'short-quiff',
      eyes: 'v05',
      brows: 'v09',
      nose: 'v06',
      glasses: 'round',
      beard: 'full-beard',
      mouth: 'smile-gentle',
      clothes: 'hoodie',
      skin: 'mst-9',
      light: 'warm',
      bg: 'periwinkle',
      frame: 'circle',
    })
  );

  const svg = renderNotionSvg(resolved);
  const body = renderNotionBody(resolved.notion, resolved.backdrop, resolved.lighting);

  assert.ok(
    svg.includes(`<g filter="url(#lift)" transform="${NOTION_PORTRAIT_TRANSFORM}">${body}</g>`),
    'renderNotionSvg must embed renderNotionBody output verbatim so edge API and web workbench stay identical'
  );
});

test('dark-skin contrast rules hold for beard, inner face, optical eyewear, and sunglasses', () => {
  const darkOptical = resolveAvatarRequest(
    new URLSearchParams({
      style: 'notion',
      skin: 'mst-10',
      beard: 'full-beard',
      glasses: 'round',
      mouth: 'smile-gentle',
      eyes: 'v05',
      brows: 'v09',
      nose: 'v06',
      bg: 'periwinkle',
    })
  );
  const opticalSvg = renderNotionSvg(darkOptical);

  const beardGroup = extractLayerGroup(opticalSvg, 'beard');
  assert.ok(
    beardGroup.includes(`fill="${DARK_SKIN_BEARD_INK}"`),
    `Dark-skin beard must use ${DARK_SKIN_BEARD_INK} (warm espresso) for contrast; check src/notion-svg.js`
  );
  assert.ok(
    !beardGroup.includes(`fill="${DARK_SKIN_FEATURE_INK}"`),
    `Dark-skin beard must not inherit bright inner-face ink ${DARK_SKIN_FEATURE_INK}`
  );

  for (const innerComp of ['mouth', 'nose', 'eyes', 'eyebrows']) {
    assert.ok(
      extractLayerGroup(opticalSvg, innerComp).includes(`fill="${DARK_SKIN_FEATURE_INK}"`),
      `Dark-skin ${innerComp} must use ${DARK_SKIN_FEATURE_INK}`
    );
  }

  assert.ok(
    extractLayerGroup(opticalSvg, 'glasses').includes(`fill="${DARK_SKIN_EYEWEAR_INK}"`),
    `Dark-skin optical eyewear must use ${DARK_SKIN_EYEWEAR_INK}`
  );

  const darkSunglasses = resolveAvatarRequest(
    new URLSearchParams({
      style: 'notion',
      skin: 'mst-10',
      glasses: 'sunglasses-classic',
      bg: 'periwinkle',
    })
  );
  const sunglassesGroup = extractLayerGroup(renderNotionSvg(darkSunglasses), 'glasses');
  assert.ok(
    sunglassesGroup.includes('fill="#181818"') && !sunglassesGroup.includes(`fill="${DARK_SKIN_EYEWEAR_INK}"`),
    'Dark-skin sunglasses must keep dark ink (#181818), not light optical eyewear ink'
  );
});

test('all Notion layers render in canonical z-order and every catalog variant produces valid paths', () => {
  const expectedOrder = ['head', 'clothes', 'hair', 'mouth', 'beard', 'nose', 'eyes', 'glasses', 'eyebrows'];
  const resolved = resolveAvatarRequest(new URLSearchParams({ style: 'notion', beard: 'stubble', glasses: 'square' }));
  const body = renderNotionBody(resolved.notion, BACKDROPS[1], 'softbox');

  let prevIdx = -1;
  for (const comp of expectedOrder) {
    const [x, y] = NOTION_LAYER_POS[comp];
    const idx = body.indexOf(`<g transform="translate(${x} ${y})">`);
    assert.ok(idx > prevIdx, `Notion layer "${comp}" is missing or out of z-order in renderNotionBody`);
    prevIdx = idx;
  }

  const catalogVariants = [
    ['hair', N_HAIRS.map((x) => x.id)],
    ['glasses', N_GLASSES.map((x) => x.id)],
    ['beard', N_BEARDS.map((x) => x.id)],
    ['mouth', N_MOUTHS.map((x) => x.id)],
    ['clothes', N_CLOTHES.map((x) => x.id)],
    ['eyes', N_EYES],
    ['eyebrows', N_BROWS],
    ['nose', N_NOSES],
  ];

  for (const [comp, ids] of catalogVariants) {
    for (const id of ids) {
      const group = renderNotionPartGroup(comp, id, { ink: '#181818', paper: '#FFFFFF' });
      if (id === 'none') {
        assert.ok(!group.includes('<path '), `Variant "none" for ${comp} must not render paths`);
      } else {
        assert.ok(group.includes('<path d="'), `Catalog variant ${comp}/${id} rendered no SVG paths`);
      }
    }
  }
});
