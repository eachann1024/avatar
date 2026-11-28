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
} from './catalog.js';

export function buildLlmsTxt(origin = 'https://avatar.cooool.top') {
  const museCount = RASTER_CATALOG.muse.length;
  const musePets = RASTER_CATALOG.muse.filter((x) => x.kind === 'pet').length;
  const studioCount = RASTER_CATALOG.studio.length;

  return `# Avatar (${origin})

> Open-source, permanently free, zero-auth avatar service with 3 curated styles: Muse 3D (${museCount} portraits incl. ${musePets} pets), Studio Editorial (${studioCount} portraits), and Notion Hand-Drawn (real-time layered CC0 vector SVG).

## Endpoints

- PNG Avatar (Muse 3D & Studio): \`${origin}/v1/a.png?style=muse&seed=cat-blue-eyes&light=softbox&bg=periwinkle&frame=squircle\`
- SVG Avatar (Notion Hand-Drawn, also works for muse/studio): \`${origin}/v1/a.svg?style=notion&hair=short-quiff&eyes=v01&brows=v01&nose=v01&glasses=round&beard=none&mouth=smile-warm&clothes=hoodie&skin=duotone&light=softbox&bg=periwinkle&frame=squircle\`
- Seeded Notion Avatar (auto-picks deterministic traits): \`${origin}/v1/a.svg?style=notion&seed=alice&bg=peach&frame=circle\`
- Machine-readable Catalog: \`${origin}/v1/catalog.json\`
- Streamable HTTP MCP Server (zero-auth): \`${origin}/mcp\`
- Agent Skill: \`npx skills add eachann1024/avatar\`
- Interactive Workbench: \`${origin}/\`
- Source Code (MIT + CC0 artwork): \`https://github.com/eachann1024/avatar\`

## Query Parameters

### Shared Parameters (all styles)
- \`style\`: \`muse\` (default) | \`studio\` | \`notion\`
- \`seed\`: exact catalog ID (e.g. \`cat-blue-eyes\`, \`m-h-001\`, \`s-h-001\`) OR any arbitrary string (deterministically hashed)
- \`light\`: ${LIGHTINGS.map((x) => `\`${x.id}\``).join(' | ')} (default: \`softbox\`)
- \`bg\`: ${BACKDROPS.map((x) => `\`${x.id}\``).join(' | ')} | \`transparent\` | 6-digit hex \`RRGGBB\`
- \`frame\`: ${FRAMES.map((x) => `\`${x.id}\``).join(' | ')} (alias \`square\` -> \`rounded\`; default: \`squircle\`)
- \`size\`: integer \`32\`–\`512\` (default: \`512\`)

### Raster Filtering (when using free-form \`seed\` with \`style=muse\` or \`style=studio\`)
- \`kind\`: \`human\` | \`pet\` (\`pet\` available in \`muse\`)
- \`glasses\`: \`none\` | \`glasses\` | \`sunglasses\`
- \`headwear\`: \`none\` | \`any\` | \`cap\` | \`beanie\` | \`beret\` | \`headband\` | \`headscarf\` | \`turban\`
- \`beard\`: \`none\` | \`beard\`
- \`skin\`: \`light\` | \`medium\` | \`deep\`

### Notion Hand-Drawn Assembly Parameters (\`style=notion\`)
- \`hair\`: ${N_HAIRS.map((x) => `\`${x.slug}\``).join(', ')}
- \`eyes\`: ${N_EYES.map((x) => `\`${x.replace('variant', 'v')}\``).join(', ')}
- \`brows\`: ${N_BROWS.map((x) => `\`${x.replace('variant', 'v')}\``).join(', ')}
- \`nose\`: ${N_NOSES.map((x) => `\`${x.replace('variant', 'v')}\``).join(', ')}
- \`glasses\`: ${N_GLASSES.map((x) => `\`${x.slug}\``).join(', ')}
- \`beard\`: ${N_BEARDS.map((x) => `\`${x.slug}\``).join(', ')}
- \`mouth\`: ${N_MOUTHS.map((x) => `\`${x.slug}\``).join(', ')}
- \`clothes\`: ${N_CLOTHES.map((x) => `\`${x.slug}\``).join(', ')}
- \`skin\`: \`paper\` | \`duotone\` (22% backdrop tint) | ${N_SKINS.map((x) => `\`${x.id}\``).join(', ')}

## Ready-to-Use Examples

- Plush Blue-Eyed White Cat (Muse 3D): \`${origin}/v1/a.png?style=muse&seed=cat-blue-eyes&light=softbox&bg=periwinkle&frame=squircle\`
- Editorial Portrait with Cap & Shades (Studio): \`${origin}/v1/a.png?style=studio&seed=studio-cap-shades&light=warm&bg=peach&frame=circle\`
- Notion Hand-Drawn with Headscarf: \`${origin}/v1/a.svg?style=notion&hair=headscarf-classic&eyes=v02&brows=v03&nose=v01&glasses=round&beard=none&mouth=smile-warm&clothes=sweater&skin=duotone&light=softbox&bg=lavender&frame=squircle\`
- Transparent Cutout PNG: \`${origin}/v1/a.png?style=muse&seed=muse-red-panda&bg=transparent&frame=rounded\`

## Privacy & Telemetry

Only aggregate daily hit counts by endpoint, style, and HTTP status code are recorded. Zero IP addresses, zero Cookies, and zero raw seed strings are logged. Self-hosted deployments disable telemetry completely with \`TELEMETRY=0\`.
`;
}
