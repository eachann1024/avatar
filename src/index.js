import { getPublicCatalogSummary, resolveAvatarRequest } from './catalog.js';
import { buildLlmsTxt } from './llms-txt.js';
import { handleMcpRequest } from './mcp.js';
import { renderRasterPng } from './render-png.js';
import { renderNotionSvg, renderRasterSvg } from './render-svg.js';
import { readPublicStats, recordTelemetry } from './telemetry.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id',
};

const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';

function withSecurityHeaders(headers, contentType, cacheControl) {
  return {
    ...CORS_HEADERS,
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;
    const origin = url.origin;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // Never expose internal pre-baked raw RGBA buffers publicly
    if (pathname.startsWith('/raw/')) {
      return new Response('Not Found', { status: 404 });
    }

    // Health check
    if (pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, service: 'avatar.cooool.top' }), {
        status: 200,
        headers: withSecurityHeaders({}, 'application/json; charset=utf-8', 'no-cache'),
      });
    }

    // llms.txt
    if (pathname === '/llms.txt') {
      recordTelemetry(ctx, env, { endpoint: 'llms', style: 'all', status: 200 });
      return new Response(buildLlmsTxt(origin), {
        status: 200,
        headers: withSecurityHeaders({}, 'text/plain; charset=utf-8', 'public, max-age=3600'),
      });
    }

    // Public catalog JSON
    if (pathname === '/v1/catalog.json') {
      recordTelemetry(ctx, env, { endpoint: 'catalog', style: 'all', status: 200 });
      return new Response(JSON.stringify(getPublicCatalogSummary()), {
        status: 200,
        headers: withSecurityHeaders({}, 'application/json; charset=utf-8', 'public, max-age=3600'),
      });
    }

    // Transparent aggregate stats
    if (pathname === '/v1/stats') {
      const stats = await readPublicStats(env);
      return new Response(JSON.stringify(stats, null, 2), {
        status: 200,
        headers: withSecurityHeaders({}, 'application/json; charset=utf-8', 'public, max-age=60'),
      });
    }

    // Streamable HTTP MCP server
    if (pathname === '/mcp') {
      const res = await handleMcpRequest(request, origin);
      recordTelemetry(ctx, env, { endpoint: 'mcp', style: 'all', status: res.status });
      return res;
    }

    // Avatar rendering endpoints: /v1/a.png, /v1/a.svg, /v1/a.webp (also /v1/avatar.svg, /v1/avatar.png aliases)
    const avatarMatch = pathname.match(/^\/v1\/(?:a|avatar)\.(png|svg|webp)$/);
    if (avatarMatch) {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', { status: 405, headers: CORS_HEADERS });
      }
      const ext = avatarMatch[1];
      const resolved = resolveAvatarRequest(url.searchParams, origin);

      // Edge cache lookup
      const cache = typeof caches !== 'undefined' ? caches.default : null;
      const cacheKey = new Request(url.toString(), { method: 'GET' });
      if (cache && request.method === 'GET') {
        const hit = await cache.match(cacheKey);
        if (hit) {
          recordTelemetry(ctx, env, { endpoint: `v1/${ext}`, style: resolved.style, status: hit.status });
          return hit;
        }
      }

      let response;
      if (ext === 'svg') {
        if (resolved.style === 'notion') {
          const svg = renderNotionSvg(resolved);
          response = new Response(svg, {
            status: 200,
            headers: withSecurityHeaders({}, 'image/svg+xml; charset=utf-8', IMMUTABLE_CACHE),
          });
        } else {
          const assetUrl = new URL(`/assets/${resolved.style}/${resolved.rasterItem.id}.webp`, origin);
          const assetRes = await env.ASSETS.fetch(new Request(assetUrl));
          if (!assetRes.ok) {
            recordTelemetry(ctx, env, { endpoint: `v1/${ext}`, style: resolved.style, status: 404 });
            return new Response('Asset Not Found', { status: 404, headers: CORS_HEADERS });
          }
          const webpBytes = await assetRes.arrayBuffer();
          const svg = renderRasterSvg(resolved, webpBytes);
          response = new Response(svg, {
            status: 200,
            headers: withSecurityHeaders({}, 'image/svg+xml; charset=utf-8', IMMUTABLE_CACHE),
          });
        }
      } else if (ext === 'png') {
        if (resolved.style === 'notion') {
          // Notion style is native crisp vector SVG; redirect cleanly so <img src> and curl -L always work
          const target = new URL(url.toString());
          target.pathname = '/v1/a.svg';
          recordTelemetry(ctx, env, { endpoint: 'v1/png', style: 'notion', status: 302 });
          return new Response(null, {
            status: 302,
            headers: {
              ...CORS_HEADERS,
              Location: target.toString(),
              'Cache-Control': 'public, max-age=86400',
              'X-Avatar-Format-Note': 'Notion style is native vector SVG',
            },
          });
        }
        const rawUrl = new URL(`/raw/${resolved.style}/${resolved.rasterItem.id}.z`, origin);
        const rawRes = await env.ASSETS.fetch(new Request(rawUrl));
        if (!rawRes.ok) {
          recordTelemetry(ctx, env, { endpoint: 'v1/png', style: resolved.style, status: 404 });
          return new Response('Asset Not Found', { status: 404, headers: CORS_HEADERS });
        }
        const pngBytes = await renderRasterPng(resolved, rawRes.body);
        response = new Response(pngBytes, {
          status: 200,
          headers: withSecurityHeaders({}, 'image/png', IMMUTABLE_CACHE),
        });
      } else {
        // /v1/a.webp: serve direct transparent WebP cutout for raster styles, or redirect Notion to SVG
        if (resolved.style === 'notion') {
          const target = new URL(url.toString());
          target.pathname = '/v1/a.svg';
          recordTelemetry(ctx, env, { endpoint: 'v1/webp', style: 'notion', status: 302 });
          return new Response(null, {
            status: 302,
            headers: { ...CORS_HEADERS, Location: target.toString(), 'Cache-Control': 'public, max-age=86400' },
          });
        }
        const assetUrl = new URL(`/assets/${resolved.style}/${resolved.rasterItem.id}.webp`, origin);
        const assetRes = await env.ASSETS.fetch(new Request(assetUrl));
        if (!assetRes.ok) {
          recordTelemetry(ctx, env, { endpoint: 'v1/webp', style: resolved.style, status: 404 });
          return new Response('Asset Not Found', { status: 404, headers: CORS_HEADERS });
        }
        response = new Response(assetRes.body, {
          status: 200,
          headers: withSecurityHeaders({}, 'image/webp', IMMUTABLE_CACHE),
        });
      }

      if (cache && request.method === 'GET' && response.status === 200) {
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
      }
      recordTelemetry(ctx, env, { endpoint: `v1/${ext}`, style: resolved.style, status: response.status });
      return request.method === 'HEAD'
        ? new Response(null, { status: response.status, headers: response.headers })
        : response;
    }

    // Static site & assets (index.html, app.js, /assets/{muse,studio}/*.webp)
    const assetResponse = await env.ASSETS.fetch(request);
    if (pathname === '/' || pathname === '/index.html') {
      recordTelemetry(ctx, env, { endpoint: 'home', style: 'web', status: assetResponse.status });
    }
    return assetResponse;
  },
};
