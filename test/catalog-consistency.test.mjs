import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BACKDROPS,
  DEFAULT_FRAME,
  DEFAULT_LIGHTING,
  DEFAULT_SIZE,
  DEFAULT_STYLE,
  FRAMES,
  LIGHTINGS,
  NOTION_DEFAULTS,
  N_BEARDS,
  N_BROWS,
  N_CLOTHES,
  N_EYES,
  N_EYE_OPTIONS,
  N_GLASSES,
  N_HAIRS,
  N_MOUTHS,
  N_NOSES,
  N_SKINS,
  PUBLIC_STYLES,
  RASTER_CATALOG,
  resolveAvatarRequest,
  toVariantSlug,
} from '../src/catalog.js';
import { buildLlmsTxt } from '../src/llms-txt.js';
import { handleMcpRequest } from '../src/mcp.js';
import { NOTION_PATHS } from '../src/notion-paths.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://avatar.cooool.top';

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function extractAvatarUrls(text) {
  const normalized = text.replace(/&amp;/g, '&');
  const matches = normalized.match(/(?:https:\/\/avatar\.cooool\.top)?\/v1\/a\.(?:png|svg)\?[^\s`"'<>)]+/g) || [];
  return matches.map((raw) => (raw.startsWith('http') ? raw : `${ORIGIN}${raw}`));
}

function assertExampleUrlCanonical(rawUrl, sourceLabel) {
  const parsed = new URL(rawUrl);
  const resolved = resolveAvatarRequest(parsed.searchParams, ORIGIN);
  const canonical = new URL(resolved.canonicalUrl);

  for (const [key, value] of parsed.searchParams.entries()) {
    if (resolved.style === 'notion' && key === 'seed') {
      assert.equal(
        resolved.seed,
        value,
        `${sourceLabel}: example URL ${rawUrl} lost seed=${value}`
      );
      continue;
    }

    if (resolved.style !== 'notion' && key === 'seed') {
      assert.equal(
        resolved.rasterItem.id,
        value,
        `${sourceLabel}: example URL ${rawUrl} has unknown catalog seed=${value}; update it to a valid ID in src/catalog-data.js`
      );
      continue;
    }

    const expected = canonical.searchParams.get(key);
    assert.equal(
      expected,
      value,
      `${sourceLabel}: example URL ${rawUrl} has stale or aliased param ${key}=${value} (resolved to ${key}=${expected}); update it to match src/catalog.js`
    );
  }
}

test('catalog defaults and trait pools are backed by NOTION_PATHS and assets/', () => {
  assert.ok(
    PUBLIC_STYLES.includes(DEFAULT_STYLE),
    `DEFAULT_STYLE (${DEFAULT_STYLE}) must be listed in PUBLIC_STYLES in src/catalog.js`
  );
  assert.ok(
    LIGHTINGS.some((x) => x.id === DEFAULT_LIGHTING),
    `DEFAULT_LIGHTING (${DEFAULT_LIGHTING}) must exist in LIGHTINGS in src/catalog.js`
  );
  assert.ok(
    FRAMES.some((x) => x.id === DEFAULT_FRAME),
    `DEFAULT_FRAME (${DEFAULT_FRAME}) must exist in FRAMES in src/catalog.js`
  );
  assert.ok(
    Number.isInteger(DEFAULT_SIZE) && DEFAULT_SIZE >= 32 && DEFAULT_SIZE <= 512,
    `DEFAULT_SIZE (${DEFAULT_SIZE}) must be an integer between 32 and 512`
  );

  assert.deepEqual(
    N_EYE_OPTIONS.map((x) => x.id),
    N_EYES,
    'N_EYE_OPTIONS ids must match N_EYES in src/catalog.js'
  );
  for (const eye of N_EYE_OPTIONS) {
    assert.equal(
      eye.slug,
      toVariantSlug(eye.id),
      `N_EYE_OPTIONS entry ${eye.id} must have slug ${toVariantSlug(eye.id)}`
    );
  }

  const notionPools = [
    ['hair', N_HAIRS.map((x) => x.id), NOTION_DEFAULTS.hair],
    ['glasses', N_GLASSES.map((x) => x.id), NOTION_DEFAULTS.glasses],
    ['beard', N_BEARDS.map((x) => x.id), NOTION_DEFAULTS.beard],
    ['mouth', N_MOUTHS.map((x) => x.id), NOTION_DEFAULTS.mouth],
    ['clothes', N_CLOTHES.map((x) => x.id), NOTION_DEFAULTS.clothes],
    ['eyes', N_EYES, NOTION_DEFAULTS.eyes],
    ['eyebrows', N_BROWS, NOTION_DEFAULTS.brows],
    ['nose', N_NOSES, NOTION_DEFAULTS.nose],
  ];

  for (const [comp, ids, defVal] of notionPools) {
    assert.ok(
      ids.includes(defVal),
      `NOTION_DEFAULTS for ${comp} (${defVal}) is not in the catalog pool; update NOTION_DEFAULTS in src/catalog.js`
    );
    for (const id of ids) {
      if (id === 'none') continue;
      assert.ok(
        NOTION_PATHS[comp]?.[id]?.length > 0,
        `Catalog ${comp} variant "${id}" is missing from src/notion-paths.js`
      );
    }
  }

  const validSkins = ['paper', 'duotone', ...N_SKINS.map((x) => x.id)];
  assert.ok(
    validSkins.includes(NOTION_DEFAULTS.skin),
    `NOTION_DEFAULTS.skin (${NOTION_DEFAULTS.skin}) is not a valid skin option in src/catalog.js`
  );

  const backdropIds = new Set(BACKDROPS.map((b) => b.id));
  for (const [style, items] of Object.entries(RASTER_CATALOG)) {
    for (const item of items) {
      assert.ok(
        backdropIds.has(item.bg),
        `RASTER_CATALOG.${style} item "${item.id}" references unknown backdrop "${item.bg}"`
      );
      const assetPath = path.join(ROOT, 'assets', style, `${item.id}.webp`);
      assert.ok(
        fs.existsSync(assetPath),
        `RASTER_CATALOG.${style} item "${item.id}" is missing asset file assets/${style}/${item.id}.webp`
      );
    }
  }
});

test('MCP tool schemas and runtime defaults stay in sync with src/catalog.js', async () => {
  const listReq = new Request(`${ORIGIN}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
  });
  const listRes = await handleMcpRequest(listReq, ORIGIN);
  const { result } = await listRes.json();
  const toolsByName = Object.fromEntries(result.tools.map((t) => [t.name, t]));

  const expectedLightings = LIGHTINGS.map((x) => x.id);
  const expectedFrames = FRAMES.map((x) => x.id);

  for (const tool of result.tools) {
    const props = tool.inputSchema.properties;
    if (props.style) {
      assert.deepEqual(
        props.style.enum,
        PUBLIC_STYLES,
        `MCP tool "${tool.name}" style.enum drifted from PUBLIC_STYLES in src/catalog.js`
      );
      if ('default' in props.style) {
        assert.equal(
          props.style.default,
          DEFAULT_STYLE,
          `MCP tool "${tool.name}" style.default drifted from DEFAULT_STYLE in src/catalog.js`
        );
      }
    }
    if (props.light) {
      assert.deepEqual(
        props.light.enum,
        expectedLightings,
        `MCP tool "${tool.name}" light.enum drifted from LIGHTINGS in src/catalog.js`
      );
      assert.equal(
        props.light.default,
        DEFAULT_LIGHTING,
        `MCP tool "${tool.name}" light.default drifted from DEFAULT_LIGHTING in src/catalog.js`
      );
    }
    if (props.frame) {
      assert.deepEqual(
        props.frame.enum,
        expectedFrames,
        `MCP tool "${tool.name}" frame.enum drifted from FRAMES in src/catalog.js`
      );
      assert.equal(
        props.frame.default,
        DEFAULT_FRAME,
        `MCP tool "${tool.name}" frame.default drifted from DEFAULT_FRAME in src/catalog.js`
      );
    }
    if (props.size) {
      assert.equal(
        props.size.default,
        DEFAULT_SIZE,
        `MCP tool "${tool.name}" size.default drifted from DEFAULT_SIZE in src/catalog.js`
      );
    }
  }

  const buildProps = toolsByName.build_avatar_url.inputSchema.properties;
  const expectedDescriptions = [
    ['bg', BACKDROPS.map((x) => x.id).join(', ')],
    ['eyes', N_EYES.map(toVariantSlug).join(', ')],
    ['brows', N_BROWS.map(toVariantSlug).join(', ')],
    ['nose', N_NOSES.map(toVariantSlug).join(', ')],
    ['glasses', N_GLASSES.map((x) => x.slug).join(', ')],
    ['beard', N_BEARDS.map((x) => x.slug).join(', ')],
    ['mouth', N_MOUTHS.map((x) => x.slug).join(', ')],
    ['clothes', N_CLOTHES.map((x) => x.slug).join(', ')],
  ];
  for (const [field, expectedList] of expectedDescriptions) {
    assert.ok(
      buildProps[field].description.includes(expectedList),
      `MCP build_avatar_url.${field} description ("${buildProps[field].description}") must list "${expectedList}" from src/catalog.js`
    );
  }

  const teamReq = new Request(`${ORIGIN}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'generate_team_avatars', arguments: { members: ['Alice'] } },
    }),
  });
  const teamRes = await handleMcpRequest(teamReq, ORIGIN);
  const teamData = (await teamRes.json()).result.structuredContent;
  assert.equal(teamData.frame, DEFAULT_FRAME, 'generate_team_avatars default frame must match DEFAULT_FRAME');
  assert.equal(teamData.light, DEFAULT_LIGHTING, 'generate_team_avatars default light must match DEFAULT_LIGHTING');
});

test('llms.txt matches src/catalog.js defaults, trait lists, and valid example URLs', () => {
  const txt = buildLlmsTxt(ORIGIN);

  assert.ok(
    txt.includes(`(default: \`${DEFAULT_LIGHTING}\`)`),
    `src/llms-txt.js must document default lighting "${DEFAULT_LIGHTING}"`
  );
  assert.ok(
    txt.includes(`default: \`${DEFAULT_FRAME}\``),
    `src/llms-txt.js must document default frame "${DEFAULT_FRAME}"`
  );
  assert.ok(
    txt.includes(`(default: \`${DEFAULT_SIZE}\`)`),
    `src/llms-txt.js must document default size "${DEFAULT_SIZE}"`
  );

  for (const slug of [
    ...LIGHTINGS.map((x) => x.id),
    ...BACKDROPS.map((x) => x.id),
    ...FRAMES.map((x) => x.id),
    ...N_HAIRS.map((x) => x.slug),
    ...N_EYES.map(toVariantSlug),
    ...N_BROWS.map(toVariantSlug),
    ...N_NOSES.map(toVariantSlug),
    ...N_GLASSES.map((x) => x.slug),
    ...N_BEARDS.map((x) => x.slug),
    ...N_MOUTHS.map((x) => x.slug),
    ...N_CLOTHES.map((x) => x.slug),
    ...N_SKINS.map((x) => x.id),
  ]) {
    assert.ok(
      txt.includes(`\`${slug}\``),
      `src/llms-txt.js is missing catalog value \`${slug}\``
    );
  }

  const urls = extractAvatarUrls(txt);
  assert.ok(urls.length >= 4, 'Expected example avatar URLs in src/llms-txt.js');
  for (const url of urls) {
    assertExampleUrlCanonical(url, 'src/llms-txt.js');
  }
});

test('README.md, skills/avatar/SKILL.md, and public/index.html stay in sync with src/catalog.js', () => {
  const readme = readRepoFile('README.md');
  const skill = readRepoFile('skills/avatar/SKILL.md');
  const html = readRepoFile('public/index.html');

  for (const [file, content] of [
    ['README.md', readme],
    ['skills/avatar/SKILL.md', skill],
    ['public/index.html', html],
  ]) {
    const urls = extractAvatarUrls(content);
    assert.ok(urls.length > 0, `Expected at least one example avatar URL in ${file}`);
    for (const url of urls) {
      assertExampleUrlCanonical(url, file);
    }
  }

  const defaultFrameObj = FRAMES.find((f) => f.id === DEFAULT_FRAME);
  assert.ok(
    readme.includes(`${defaultFrameObj.label}（默认）`),
    `README.md must document ${defaultFrameObj.label}（默认） to match DEFAULT_FRAME="${DEFAULT_FRAME}" in src/catalog.js`
  );
  assert.ok(
    skill.includes(`\`${DEFAULT_FRAME}\` (default)`),
    `skills/avatar/SKILL.md must document \`${DEFAULT_FRAME}\` (default) to match DEFAULT_FRAME="${DEFAULT_FRAME}" in src/catalog.js`
  );

  for (const stageId of ['hero-stage', 'preview-sm', 'preview-xs']) {
    const match = html.match(new RegExp(`id="${stageId}"[^>]*data-frame="([^"]+)"`));
    assert.ok(match, `public/index.html is missing data-frame attribute on #${stageId}`);
    assert.equal(
      match[1],
      DEFAULT_FRAME,
      `public/index.html #${stageId} has data-frame="${match[1]}", expected "${DEFAULT_FRAME}" from src/catalog.js`
    );
  }
});

test('src/web/app.js derives defaults, eye options, and URLs from src/catalog.js', () => {
  const appSource = readRepoFile('src/web/app.js');

  for (const symbol of [
    'DEFAULT_STYLE',
    'DEFAULT_LIGHTING',
    'DEFAULT_FRAME',
    'NOTION_DEFAULTS',
    'N_EYE_OPTIONS',
    'resolveAvatarRequest',
  ]) {
    assert.ok(
      appSource.includes(symbol),
      `src/web/app.js must import and use ${symbol} from ../catalog.js instead of hardcoding a duplicate copy`
    );
  }

  assert.ok(
    !appSource.includes('/v1/a.svg?'),
    'src/web/app.js must not hand-assemble /v1/a.svg? URLs; delegate to resolveAvatarRequest() from src/catalog.js'
  );
  assert.ok(
    !appSource.includes('/v1/a.png?'),
    'src/web/app.js must not hand-assemble /v1/a.png? URLs; delegate to resolveAvatarRequest() from src/catalog.js'
  );
  assert.ok(
    !/const\s+eyeItems\s*=/.test(appSource),
    'src/web/app.js must not hardcode a local eyeItems list; use N_EYE_OPTIONS from src/catalog.js'
  );
});
