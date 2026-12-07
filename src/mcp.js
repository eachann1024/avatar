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
  N_GLASSES,
  N_HAIRS,
  N_MOUTHS,
  N_NOSES,
  N_SKINS,
  PUBLIC_STYLES,
  RASTER_CATALOG,
  filterRasterPool,
  fnv1a,
  mulberry32,
  resolveAvatarRequest,
  toVariantSlug,
} from './catalog.js';

const SERVER_INFO = {
  name: 'avatar-cooool',
  version: '1.0.0',
};

const LIGHTING_IDS = LIGHTINGS.map((x) => x.id);
const BACKDROP_IDS = BACKDROPS.map((x) => x.id);
const FRAME_IDS = FRAMES.map((x) => x.id);
const EYE_SLUGS = N_EYES.map(toVariantSlug);
const BROW_SLUGS = N_BROWS.map(toVariantSlug);
const NOSE_SLUGS = N_NOSES.map(toVariantSlug);

const TOOLS = [
  {
    name: 'list_avatar_catalog',
    description:
      `Browse available styles (${PUBLIC_STYLES.join(', ')}), filter raster portraits by kind/glasses/headwear/beard/skin, and inspect all backdrops, studio lightings, frames, and Notion trait slugs.`,
    inputSchema: {
      type: 'object',
      properties: {
        style: { type: 'string', enum: [...PUBLIC_STYLES], description: 'Target style to inspect.' },
        kind: { type: 'string', enum: ['all', 'human', 'pet'], description: 'Filter muse portraits by human or pet.' },
        glasses: { type: 'string', enum: ['all', 'none', 'glasses', 'sunglasses'] },
        headwear: { type: 'string', description: 'Filter headwear: all, any, none, cap, beanie, beret, headband, headscarf, turban.' },
        beard: { type: 'string', enum: ['all', 'none', 'beard'] },
        skin: { type: 'string', enum: ['all', 'light', 'medium', 'deep'] },
        limit: { type: 'integer', minimum: 1, maximum: 120, default: 24 },
      },
    },
  },
  {
    name: 'build_avatar_url',
    description:
      'Build a deterministic, ready-to-use avatar image URL on avatar.cooool.top for muse (PNG) or notion (SVG).',
    inputSchema: {
      type: 'object',
      properties: {
        style: { type: 'string', enum: [...PUBLIC_STYLES], default: DEFAULT_STYLE },
        seed: { type: 'string', description: 'Exact catalog portrait ID (e.g. cat-blue-eyes, m-h-001) or any deterministic seed string.' },
        light: { type: 'string', enum: LIGHTING_IDS, default: DEFAULT_LIGHTING },
        bg: { type: 'string', description: `Named studio backdrop (${BACKDROP_IDS.join(', ')}), transparent, or 6-digit hex.` },
        frame: { type: 'string', enum: FRAME_IDS, default: DEFAULT_FRAME },
        size: { type: 'integer', minimum: 32, maximum: 512, default: DEFAULT_SIZE },
        format: { type: 'string', enum: ['auto', 'png', 'svg'], default: 'auto' },
        hair: { type: 'string', description: 'Notion hair/headwear slug (e.g. short-quiff, medium-bob, cap, turban, headscarf-classic).' },
        eyes: { type: 'string', description: `Notion eyes slug: ${EYE_SLUGS.join(', ')}.` },
        brows: { type: 'string', description: `Notion eyebrows slug: ${BROW_SLUGS.join(', ')}.` },
        nose: { type: 'string', description: `Notion nose slug: ${NOSE_SLUGS.join(', ')}.` },
        glasses: { type: 'string', description: `Notion glasses slug or raster filter (${N_GLASSES.map((x) => x.slug).join(', ')}).` },
        beard: { type: 'string', description: `Notion beard slug (${N_BEARDS.map((x) => x.slug).join(', ')}).` },
        mouth: { type: 'string', description: `Notion mouth slug (${N_MOUTHS.map((x) => x.slug).join(', ')}).` },
        clothes: { type: 'string', description: `Notion clothes slug (${N_CLOTHES.map((x) => x.slug).join(', ')}).` },
        skin: { type: 'string', description: `Notion skin mode: paper, duotone, or ${N_SKINS[0].id}..${N_SKINS[N_SKINS.length - 1].id}.` },
        kind: { type: 'string', enum: ['human', 'pet'], description: 'Optional filter for muse when picking from a free-form seed.' },
        headwear: { type: 'string', description: 'Optional headwear filter when picking from a free-form seed.' },
      },
    },
  },
  {
    name: 'pick_avatar',
    description:
      'Pick a single tailored avatar for a person, persona, bot, or role and return the live image URL plus Markdown embed.',
    inputSchema: {
      type: 'object',
      required: ['seed'],
      properties: {
        seed: { type: 'string', description: 'Name, role, handle, or unique identifier.' },
        style: { type: 'string', enum: [...PUBLIC_STYLES], default: DEFAULT_STYLE },
        kind: { type: 'string', enum: ['human', 'pet'] },
        glasses: { type: 'string', enum: ['none', 'glasses', 'sunglasses'] },
        headwear: { type: 'string' },
        beard: { type: 'string', enum: ['none', 'beard'] },
        light: { type: 'string', enum: LIGHTING_IDS, default: DEFAULT_LIGHTING },
        bg: { type: 'string' },
        frame: { type: 'string', enum: FRAME_IDS, default: DEFAULT_FRAME },
        size: { type: 'integer', minimum: 32, maximum: 512, default: DEFAULT_SIZE },
      },
    },
  },
  {
    name: 'generate_team_avatars',
    description:
      'Generate distinct, visually harmonious avatars for a list of team members or AI agents with non-colliding backdrops and unique portraits/silhouettes.',
    inputSchema: {
      type: 'object',
      required: ['members'],
      properties: {
        members: {
          type: 'array',
          minItems: 1,
          maxItems: 24,
          items: { type: 'string' },
          description: 'List of member names or roles (e.g. ["Researcher", "Designer", "Engineer"]).',
        },
        style: { type: 'string', enum: [...PUBLIC_STYLES], default: DEFAULT_STYLE },
        light: { type: 'string', enum: LIGHTING_IDS, default: DEFAULT_LIGHTING },
        frame: { type: 'string', enum: FRAME_IDS, default: DEFAULT_FRAME },
        kind: { type: 'string', enum: ['all', 'human', 'pet'], default: 'all' },
        size: { type: 'integer', minimum: 32, maximum: 512, default: DEFAULT_SIZE },
      },
    },
  },
];

function executeTool(name, args = {}, origin) {
  if (name === 'list_avatar_catalog') {
    const style = args.style || DEFAULT_STYLE;
    if (style === 'notion') {
      return {
        style: 'notion',
        format: 'svg',
        hairs: N_HAIRS.map((x) => ({ slug: x.slug, label: x.label, headwear: x.headwear })),
        glasses: N_GLASSES.map((x) => ({ slug: x.slug, label: x.label })),
        beards: N_BEARDS.map((x) => ({ slug: x.slug, label: x.label })),
        mouths: N_MOUTHS.map((x) => ({ slug: x.slug, label: x.label })),
        clothes: N_CLOTHES.map((x) => ({ slug: x.slug, label: x.label })),
        eyes: EYE_SLUGS,
        brows: BROW_SLUGS,
        noses: NOSE_SLUGS,
        skins: ['paper', 'duotone', ...N_SKINS.map((k) => k.id)],
        lightings: LIGHTING_IDS,
        backdrops: BACKDROP_IDS,
        frames: FRAME_IDS,
      };
    }
    const pool = filterRasterPool(style, args);
    const limit = Math.max(1, Math.min(120, Number(args.limit || 24)));
    return {
      style,
      format: 'png',
      totalMatched: pool.length,
      totalInStyle: (style === 'studio' ? RASTER_CATALOG.studio : RASTER_CATALOG.muse).length,
      lightings: LIGHTING_IDS,
      backdrops: BACKDROP_IDS,
      frames: FRAME_IDS,
      items: pool.slice(0, limit).map(({ id, name: label, kind, headwear, glasses, beard, skin, bg }) => ({
        id,
        label,
        kind,
        headwear,
        glasses,
        beard,
        skin,
        defaultBg: bg,
      })),
    };
  }

  if (name === 'build_avatar_url' || name === 'pick_avatar') {
    const resolved = resolveAvatarRequest(args, origin);
    let url = resolved.canonicalUrl;
    if (args.format === 'svg' && resolved.style !== 'notion') {
      url = url.replace('/v1/a.png?', '/v1/a.svg?');
    }
    const label = resolved.rasterItem ? resolved.rasterItem.name : `Notion Avatar (${resolved.notion.hairSlug})`;
    return {
      url,
      markdown: `![${label}](${url})`,
      style: resolved.style,
      seed: resolved.rasterItem ? resolved.rasterItem.id : resolved.seed,
      light: resolved.lighting,
      bg: resolved.backdrop.id,
      frame: resolved.frame.id,
      size: resolved.size,
      ...(resolved.notion ? { traits: resolved.notion } : { portrait: resolved.rasterItem }),
    };
  }

  if (name === 'generate_team_avatars') {
    const members = Array.isArray(args.members) ? args.members.slice(0, 24) : [];
    const style = args.style === 'studio' || args.style === 'notion' ? args.style : DEFAULT_STYLE;
    const light = args.light || DEFAULT_LIGHTING;
    const frame = args.frame || DEFAULT_FRAME;
    const size = args.size || DEFAULT_SIZE;
    const bgPool = BACKDROPS.slice(1);
    const usedIds = new Set();

    const results = members.map((member, idx) => {
      const mStr = String(member).trim() || `member-${idx + 1}`;
      const bg = bgPool[idx % bgPool.length].id;

      if (style === 'notion') {
        const rng = mulberry32(fnv1a('team-notion|' + mStr));
        let hair = N_HAIRS[Math.floor(rng() * N_HAIRS.length)];
        for (let t = 0; t < N_HAIRS.length && usedIds.has(hair.slug); t++) {
          hair = N_HAIRS[(N_HAIRS.indexOf(hair) + 1) % N_HAIRS.length];
        }
        usedIds.add(hair.slug);
        const resolved = resolveAvatarRequest(
          {
            style: 'notion',
            seed: mStr,
            hair: hair.slug,
            eyes: EYE_SLUGS[Math.floor(rng() * EYE_SLUGS.length)],
            brows: BROW_SLUGS[Math.floor(rng() * BROW_SLUGS.length)],
            nose: NOSE_SLUGS[Math.floor(rng() * NOSE_SLUGS.length)],
            glasses: rng() < 0.35 ? N_GLASSES[1 + Math.floor(rng() * (N_GLASSES.length - 1))].slug : 'none',
            beard: rng() < 0.2 ? N_BEARDS[1 + Math.floor(rng() * (N_BEARDS.length - 1))].slug : 'none',
            mouth: N_MOUTHS[Math.floor(rng() * N_MOUTHS.length)].slug,
            clothes: N_CLOTHES[Math.floor(rng() * N_CLOTHES.length)].slug,
            skin: NOTION_DEFAULTS.skin,
            light,
            bg,
            frame,
            size,
          },
          origin
        );
        return { member: mStr, url: resolved.canonicalUrl, bg, style };
      }

      const pool = filterRasterPool(style, { kind: args.kind });
      let pickIdx = fnv1a(`team|${style}|${mStr}`) % pool.length;
      for (let t = 0; t < pool.length && usedIds.has(pool[pickIdx].id); t++) {
        pickIdx = (pickIdx + 1) % pool.length;
      }
      const chosen = pool[pickIdx];
      usedIds.add(chosen.id);
      const resolved = resolveAvatarRequest({ style, seed: chosen.id, light, bg, frame, size }, origin);
      return { member: mStr, id: chosen.id, label: chosen.name, url: resolved.canonicalUrl, bg, style };
    });

    return { style, light, frame, count: results.length, avatars: results };
  }

  throw new Error(`Unknown tool: ${name}`);
}

export async function handleMcpRequest(request, origin) {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }

  if (request.method === 'GET') {
    return new Response(
      JSON.stringify(
        {
          name: SERVER_INFO.name,
          version: SERVER_INFO.version,
          transport: 'streamable-http',
          endpoint: `${origin}/mcp`,
          llms: `${origin}/llms.txt`,
          tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
        },
        null,
        2
      ),
      {
        status: 200,
        headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }),
      { status: 400, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }

  const processOne = (msg) => {
    const id = msg?.id ?? null;
    const method = msg?.method;

    if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
      return null;
    }

    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: msg?.params?.protocolVersion || '2025-03-26',
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
          instructions:
            'Use list_avatar_catalog, build_avatar_url, pick_avatar, or generate_team_avatars to generate deterministic avatar URLs from avatar.cooool.top.',
        },
      };
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    }

    if (method === 'tools/call') {
      const toolName = msg?.params?.name;
      const toolArgs = msg?.params?.arguments || {};
      try {
        const result = executeTool(toolName, toolArgs, origin);
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
            structuredContent: result,
          },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: String(err?.message || err) }],
          },
        };
      }
    }

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  };

  if (Array.isArray(body)) {
    const responses = body.map(processOne).filter(Boolean);
    if (!responses.length) return new Response(null, { status: 202, headers: cors });
    return new Response(JSON.stringify(responses), {
      status: 200,
      headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const reply = processOne(body);
  if (!reply) return new Response(null, { status: 202, headers: cors });
  return new Response(JSON.stringify(reply), {
    status: 200,
    headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
  });
}
