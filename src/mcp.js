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
  filterRasterPool,
  fnv1a,
  mulberry32,
  resolveAvatarRequest,
} from './catalog.js';

const SERVER_INFO = {
  name: 'avatar-cooool',
  version: '1.0.0',
};

const TOOLS = [
  {
    name: 'list_avatar_catalog',
    description:
      'Browse available styles (muse 3D, studio editorial, notion hand-drawn), filter raster portraits by kind/glasses/headwear/beard/skin, and inspect all backdrops, studio lightings, frames, and Notion trait slugs.',
    inputSchema: {
      type: 'object',
      properties: {
        style: { type: 'string', enum: ['muse', 'studio', 'notion'], description: 'Target style to inspect.' },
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
      'Build a deterministic, ready-to-use avatar image URL on avatar.cooool.top for muse (PNG), studio (PNG), or notion (SVG).',
    inputSchema: {
      type: 'object',
      properties: {
        style: { type: 'string', enum: ['muse', 'studio', 'notion'], default: 'muse' },
        seed: { type: 'string', description: 'Exact catalog portrait ID (e.g. cat-blue-eyes, m-h-001, s-h-001) or any deterministic seed string.' },
        light: { type: 'string', enum: ['softbox', 'rim', 'warm', 'porcelain'], default: 'softbox' },
        bg: { type: 'string', description: 'Named studio backdrop (porcelain, periwinkle, peach, butter, mint, sky, lavender, blush, coral, sage), transparent, or 6-digit hex.' },
        frame: { type: 'string', enum: ['circle', 'squircle', 'rounded'], default: 'squircle' },
        size: { type: 'integer', minimum: 32, maximum: 512, default: 512 },
        format: { type: 'string', enum: ['auto', 'png', 'svg'], default: 'auto' },
        hair: { type: 'string', description: 'Notion hair/headwear slug (e.g. short-quiff, medium-bob, cap, turban, headscarf-classic).' },
        eyes: { type: 'string', description: 'Notion eyes slug: v01..v05.' },
        brows: { type: 'string', description: 'Notion eyebrows slug: v01, v03, v05, v07, v09, v11.' },
        nose: { type: 'string', description: 'Notion nose slug: v01, v03, v06, v10, v12.' },
        glasses: { type: 'string', description: 'Notion glasses slug or raster filter (none, round, square, minimal, sunglasses-classic, sunglasses-round).' },
        beard: { type: 'string', description: 'Notion beard slug (none, stubble, mustache, goatee, short-beard, full-beard).' },
        mouth: { type: 'string', description: 'Notion mouth slug (smile-warm, smile-open, smile-bright, smirk, smile-gentle, smile-grin, calm, serious).' },
        clothes: { type: 'string', description: 'Notion clothes slug (sweater, jacket, varsity, rock-jacket, tie-shirt, collar, hoodie, pocket-shirt).' },
        skin: { type: 'string', description: 'Notion skin mode: paper, duotone, or mst-1..mst-10.' },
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
        style: { type: 'string', enum: ['muse', 'studio', 'notion'], default: 'muse' },
        kind: { type: 'string', enum: ['human', 'pet'] },
        glasses: { type: 'string', enum: ['none', 'glasses', 'sunglasses'] },
        headwear: { type: 'string' },
        beard: { type: 'string', enum: ['none', 'beard'] },
        light: { type: 'string', enum: ['softbox', 'rim', 'warm', 'porcelain'], default: 'softbox' },
        bg: { type: 'string' },
        frame: { type: 'string', enum: ['circle', 'squircle', 'rounded'], default: 'squircle' },
        size: { type: 'integer', minimum: 32, maximum: 512, default: 512 },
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
        style: { type: 'string', enum: ['muse', 'studio', 'notion'], default: 'muse' },
        light: { type: 'string', enum: ['softbox', 'rim', 'warm', 'porcelain'], default: 'softbox' },
        frame: { type: 'string', enum: ['circle', 'squircle', 'rounded'], default: 'squircle' },
        kind: { type: 'string', enum: ['all', 'human', 'pet'], default: 'all' },
        size: { type: 'integer', minimum: 32, maximum: 512, default: 512 },
      },
    },
  },
];

function executeTool(name, args = {}, origin) {
  if (name === 'list_avatar_catalog') {
    const style = args.style || 'muse';
    if (style === 'notion') {
      return {
        style: 'notion',
        format: 'svg',
        hairs: N_HAIRS.map((x) => ({ slug: x.slug, label: x.label, headwear: x.headwear })),
        glasses: N_GLASSES.map((x) => ({ slug: x.slug, label: x.label })),
        beards: N_BEARDS.map((x) => ({ slug: x.slug, label: x.label })),
        mouths: N_MOUTHS.map((x) => ({ slug: x.slug, label: x.label })),
        clothes: N_CLOTHES.map((x) => ({ slug: x.slug, label: x.label })),
        eyes: N_EYES.map((id) => id.replace('variant', 'v')),
        brows: N_BROWS.map((id) => id.replace('variant', 'v')),
        noses: N_NOSES.map((id) => id.replace('variant', 'v')),
        skins: ['paper', 'duotone', ...N_SKINS.map((k) => k.id)],
        lightings: LIGHTINGS.map((x) => x.id),
        backdrops: BACKDROPS.map((x) => x.id),
        frames: FRAMES.map((x) => x.id),
      };
    }
    const pool = filterRasterPool(style, args);
    const limit = Math.max(1, Math.min(120, Number(args.limit || 24)));
    return {
      style,
      format: 'png',
      totalMatched: pool.length,
      totalInStyle: (style === 'studio' ? RASTER_CATALOG.studio : RASTER_CATALOG.muse).length,
      lightings: LIGHTINGS.map((x) => x.id),
      backdrops: BACKDROPS.map((x) => x.id),
      frames: FRAMES.map((x) => x.id),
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
    const style = args.style === 'studio' || args.style === 'notion' ? args.style : 'muse';
    const light = args.light || 'softbox';
    const frame = args.frame || 'squircle';
    const size = args.size || 512;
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
            eyes: N_EYES[Math.floor(rng() * N_EYES.length)].replace('variant', 'v'),
            brows: N_BROWS[Math.floor(rng() * N_BROWS.length)].replace('variant', 'v'),
            nose: N_NOSES[Math.floor(rng() * N_NOSES.length)].replace('variant', 'v'),
            glasses: rng() < 0.35 ? N_GLASSES[1 + Math.floor(rng() * (N_GLASSES.length - 1))].slug : 'none',
            beard: rng() < 0.2 ? N_BEARDS[1 + Math.floor(rng() * (N_BEARDS.length - 1))].slug : 'none',
            mouth: N_MOUTHS[Math.floor(rng() * N_MOUTHS.length)].slug,
            clothes: N_CLOTHES[Math.floor(rng() * N_CLOTHES.length)].slug,
            skin: 'duotone',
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
