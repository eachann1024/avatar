// Privacy-first aggregate telemetry: counts ONLY (day, endpoint, style, status).
// Never reads or stores IP addresses, Cookies, User-Agent, or raw seed strings.
// Set TELEMETRY=0 in environment to disable completely.

let ensured = false;

async function ensureSchema(db) {
  if (ensured) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS daily_hits (
        day TEXT NOT NULL,
        endpoint TEXT NOT NULL,
        style TEXT NOT NULL,
        status INTEGER NOT NULL,
        hits INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (day, endpoint, style, status)
      )`
    )
    .run();
  ensured = true;
}

export function recordTelemetry(ctx, env, { endpoint, style, status }) {
  if (!env || env.TELEMETRY === '0' || !env.DB) return;
  const day = new Date().toISOString().slice(0, 10);
  const safeEndpoint = String(endpoint || 'other').slice(0, 32);
  const safeStyle = String(style || 'none').slice(0, 16);
  const safeStatus = Number(status) || 200;

  const task = (async () => {
    try {
      await ensureSchema(env.DB);
      await env.DB.prepare(
        `INSERT INTO daily_hits (day, endpoint, style, status, hits)
         VALUES (?, ?, ?, ?, 1)
         ON CONFLICT(day, endpoint, style, status)
         DO UPDATE SET hits = hits + 1`
      )
        .bind(day, safeEndpoint, safeStyle, safeStatus)
        .run();
    } catch {
      // Never block or break avatar responses on telemetry errors
    }
  })();

  if (ctx && typeof ctx.waitUntil === 'function') {
    ctx.waitUntil(task);
  }
}

export async function readPublicStats(env) {
  if (!env || env.TELEMETRY === '0' || !env.DB) {
    return { telemetryEnabled: false, totalHits: 0, byEndpoint: [], last30Days: [] };
  }
  await ensureSchema(env.DB);
  const totalRes = await env.DB.prepare(`SELECT COALESCE(SUM(hits), 0) AS total FROM daily_hits`).first();
  const byEndpointRes = await env.DB.prepare(
    `SELECT endpoint, style, status, SUM(hits) AS hits
     FROM daily_hits
     GROUP BY endpoint, style, status
     ORDER BY hits DESC
     LIMIT 50`
  ).all();
  const dailyRes = await env.DB.prepare(
    `SELECT day, SUM(hits) AS hits
     FROM daily_hits
     GROUP BY day
     ORDER BY day DESC
     LIMIT 30`
  ).all();

  return {
    telemetryEnabled: true,
    privacy: 'No IP, no Cookie, no raw seed recorded.',
    totalHits: Number(totalRes?.total || 0),
    byEndpoint: byEndpointRes.results || [],
    last30Days: dailyRes.results || [],
  };
}
