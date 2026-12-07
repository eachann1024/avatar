import {
  BACKDROPS,
  DEFAULT_FRAME,
  DEFAULT_LIGHTING,
  DEFAULT_SIZE,
  DEFAULT_STYLE,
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
  PUBLIC_STYLES,
  RASTER_CATALOG,
  resolveAvatarRequest,
  toVariantSlug,
} from './catalog.js';

export function buildLlmsTxt(origin = 'https://avatar.cooool.top') {
  const museCount = RASTER_CATALOG.muse.length;
  const musePets = RASTER_CATALOG.muse.filter((x) => x.kind === 'pet').length;
  const museExampleUrl = resolveAvatarRequest(
    { style: 'muse', seed: 'cat-blue-eyes', bg: 'periwinkle' },
    origin
  ).canonicalUrl;
  const notionExampleUrl = resolveAvatarRequest(
    { style: 'notion', hair: 'short-quiff', glasses: 'round', clothes: 'hoodie', bg: 'periwinkle' },
    origin
  ).canonicalUrl;
  const headscarfExampleUrl = resolveAvatarRequest(
    {
      style: 'notion',
      hair: 'headscarf-classic',
      eyes: 'v04',
      brows: 'v01',
      nose: 'v03',
      glasses: 'none',
      beard: 'none',
      mouth: 'smile-bright',
      clothes: 'sweater',
      bg: 'lavender',
    },
    origin
  ).canonicalUrl;
  const styleSummary = PUBLIC_STYLES.map((s) => (s === DEFAULT_STYLE ? `\`${s}\` (default)` : `\`${s}\``)).join(' | ');

  return `# Avatar (${origin})

> Open-source, permanently free, zero-auth avatar service with ${PUBLIC_STYLES.length} curated styles: Muse (${museCount} portraits incl. ${musePets} pets) and Notion (real-time layered CC0 vector SVG).

## Endpoints

- PNG Avatar (Muse): \`${museExampleUrl}\`
- SVG Avatar (Notion, also works for muse): \`${notionExampleUrl}\`
- Seeded Notion Avatar (auto-picks deterministic traits): \`${origin}/v1/a.svg?style=notion&seed=alice&bg=peach&frame=${DEFAULT_FRAME}\`
- Machine-readable Catalog: \`${origin}/v1/catalog.json\`
- Streamable HTTP MCP Server (zero-auth): \`${origin}/mcp\`
- Agent Skill: \`npx skills add eachann1024/avatar\`
- Interactive Workbench: \`${origin}/\`
- Source Code (MIT + CC0 artwork): \`https://github.com/eachann1024/avatar\`

## Query Parameters

### Shared Parameters (all styles)
- \`style\`: ${styleSummary}
- \`seed\`: exact catalog ID (e.g. \`cat-blue-eyes\`, \`m-h-001\`) OR any arbitrary string (deterministically hashed)
- \`light\`: ${LIGHTINGS.map((x) => `\`${x.id}\``).join(' | ')} (default: \`${DEFAULT_LIGHTING}\`)
- \`bg\`: ${BACKDROPS.map((x) => `\`${x.id}\``).join(' | ')} | \`transparent\` | 6-digit hex \`RRGGBB\`
- \`frame\`: ${FRAMES.map((x) => `\`${x.id}\``).join(' | ')} (alias \`square\` -> \`rounded\`; default: \`${DEFAULT_FRAME}\`)
- \`size\`: integer \`32\`–\`512\` (default: \`${DEFAULT_SIZE}\`)

### Raster Filtering (when using free-form \`seed\` with \`style=muse\`)
- \`kind\`: \`human\` | \`pet\` (\`pet\` available in \`muse\`)
- \`glasses\`: \`none\` | \`glasses\` | \`sunglasses\`
- \`headwear\`: \`none\` | \`any\` | \`cap\` | \`beanie\` | \`beret\` | \`headband\` | \`headscarf\` | \`turban\`
- \`beard\`: \`none\` | \`beard\`
- \`skin\`: \`light\` | \`medium\` | \`deep\`

### Notion Assembly Parameters (\`style=notion\`)
- \`hair\`: ${N_HAIRS.map((x) => `\`${x.slug}\``).join(', ')}
- \`eyes\`: ${N_EYES.map((x) => `\`${toVariantSlug(x)}\``).join(', ')}
- \`brows\`: ${N_BROWS.map((x) => `\`${toVariantSlug(x)}\``).join(', ')}
- \`nose\`: ${N_NOSES.map((x) => `\`${toVariantSlug(x)}\``).join(', ')}
- \`glasses\`: ${N_GLASSES.map((x) => `\`${x.slug}\``).join(', ')}
- \`beard\`: ${N_BEARDS.map((x) => `\`${x.slug}\``).join(', ')}
- \`mouth\`: ${N_MOUTHS.map((x) => `\`${x.slug}\``).join(', ')}
- \`clothes\`: ${N_CLOTHES.map((x) => `\`${x.slug}\``).join(', ')}
- \`skin\`: \`paper\` | \`duotone\` (22% backdrop tint) | ${N_SKINS.map((x) => `\`${x.id}\``).join(', ')}

## Ready-to-Use Examples

- Plush Blue-Eyed White Cat (Muse): \`${museExampleUrl}\`
- Notion with Headscarf: \`${headscarfExampleUrl}\`
- Transparent Cutout PNG: \`${origin}/v1/a.png?style=muse&seed=muse-red-panda&bg=transparent&frame=rounded\`

## Privacy & Telemetry

Only aggregate daily hit counts by endpoint, style, and HTTP status code are recorded. Zero IP addresses, zero Cookies, and zero raw seed strings are logged. Self-hosted deployments disable telemetry completely with \`TELEMETRY=0\`.
`;
}
