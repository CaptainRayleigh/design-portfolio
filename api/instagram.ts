/**
 * GET /api/instagram — latest Instagram posts for the "What else I do" folder.
 *
 * Runs as a Vercel Function (and through the Vite dev server locally). It calls the official
 * Instagram API with Instagram Login, so the access token never reaches the browser.
 *
 * Environment (set in Vercel → Project → Settings → Environment Variables, and in .env.local):
 *   IG_ACCESS_TOKEN   Long-lived token for your Instagram Professional account (60 days).
 *   Optional, so the token renews itself (Upstash Redis from the Vercel Marketplace):
 *   KV_REST_API_URL / KV_REST_API_TOKEN   (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)
 *
 * The token is refreshed about weekly; refreshed tokens are valid for 60 days and may be a new
 * string, so the newest one is stored in Redis. Responses are cached at the edge for an hour.
 */

const API = 'https://graph.instagram.com';
const VERSION = 'v27.0';
const BASE_FIELDS = ['id', 'media_type', 'media_url', 'thumbnail_url', 'permalink', 'timestamp'];
// Dropped one at a time if the API refuses them for this account/app.
const OPTIONAL_FIELDS = ['caption', 'children{media_type,media_url,thumbnail_url}'];
const LIMIT = 12; // a few extra; the site shows the newest 8
const TOKEN_KEY = 'instagram:token';
const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

type Stored = { token: string; refreshedAt: number };
type IgChild = { media_type: string; media_url?: string; thumbnail_url?: string };
type IgMedia = {
  id: string; caption?: string; media_type: string; media_url?: string;
  thumbnail_url?: string; permalink: string; timestamp: string;
  children?: { data?: IgChild[] };
};

const env = (k: string) => process.env[k] || '';

// ---- Optional token store (Upstash Redis REST API) ----
function redis() {
  const url = env('KV_REST_API_URL') || env('UPSTASH_REDIS_REST_URL');
  const token = env('KV_REST_API_TOKEN') || env('UPSTASH_REDIS_REST_TOKEN');
  if (!url || !token) return null;
  return async (command: string[]) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
    });
    if (!res.ok) throw new Error(`Redis ${res.status}`);
    return ((await res.json()) as { result: string | null }).result;
  };
}

async function loadToken(): Promise<{ stored: Stored | null; token: string }> {
  const db = redis();
  if (db) {
    try {
      const raw = await db(['GET', TOKEN_KEY]);
      const stored = raw ? (JSON.parse(raw) as Stored) : null;
      if (stored?.token) return { stored, token: stored.token };
    } catch (e) {
      console.warn('[instagram] could not read stored token:', (e as Error).message);
    }
  }
  return { stored: null, token: env('IG_ACCESS_TOKEN') };
}

/** Refreshes roughly weekly. Failures are non-fatal: the current token keeps being used. */
async function maybeRefresh(current: string, stored: Stored | null): Promise<string> {
  const db = redis();
  if (!db) return current; // nowhere to keep a new token; see README
  if (stored && Date.now() - stored.refreshedAt < REFRESH_AFTER_MS) return current;
  try {
    const res = await fetch(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(current)}`);
    const body = (await res.json()) as { access_token?: string; error?: { message?: string } };
    if (!res.ok || !body.access_token) throw new Error(body.error?.message || `HTTP ${res.status}`);
    await db(['SET', TOKEN_KEY, JSON.stringify({ token: body.access_token, refreshedAt: Date.now() } satisfies Stored)]);
    return body.access_token;
  } catch (e) {
    // e.g. the token is less than 24 hours old; try again on a later request.
    console.warn('[instagram] token refresh skipped:', (e as Error).message);
    return current;
  }
}

async function fetchMedia(token: string, optional = OPTIONAL_FIELDS) {
  const fields = [...BASE_FIELDS, ...optional].join(',');
  const url = `${API}/${VERSION}/me/media?fields=${fields}&limit=${LIMIT}&access_token=${encodeURIComponent(token)}`;
  const res = await fetch(url);
  const body = (await res.json()) as { data?: IgMedia[]; error?: { message?: string; code?: number } };
  const result = { ok: res.ok && Array.isArray(body.data), body };
  // If one optional field is refused (e.g. captions), retry without it rather than failing.
  const refused = !result.ok && optional.find((f) => (body.error?.message || '').includes(f.split('{')[0]));
  if (refused) return fetchMedia(token, optional.filter((f) => f !== refused));
  return result;
}

const json = (data: unknown, status: number, cache: string) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache },
  });

export async function GET(): Promise<Response> {
  const { stored, token: initial } = await loadToken();
  if (!initial) {
    return json({ error: 'Instagram is not connected: set IG_ACCESS_TOKEN.' }, 503, 'no-store');
  }
  const token = await maybeRefresh(initial, stored);

  let result = await fetchMedia(token);
  // A saved token can go stale (e.g. it expired and a new IG_ACCESS_TOKEN was set): fall back to it.
  const fresh = env('IG_ACCESS_TOKEN');
  if (!result.ok && result.body.error?.code === 190 && fresh && fresh !== token) {
    result = await fetchMedia(fresh);
    const db = redis();
    if (result.ok && db) {
      await db(['SET', TOKEN_KEY, JSON.stringify({ token: fresh, refreshedAt: Date.now() } satisfies Stored)]).catch(() => null);
    }
  }
  if (!result.ok) {
    console.error('[instagram] media request failed:', result.body.error?.message);
    return json({ error: 'Could not load Instagram posts.' }, 502, 'no-store');
  }

  const data = (result.body.data || [])
    .filter((m) => m.permalink && (m.media_url || m.thumbnail_url))
    .map(({ id, caption, media_type, media_url, thumbnail_url, permalink, timestamp, children }) => ({
      id, caption, media_type, media_url, thumbnail_url, permalink, timestamp,
      // Carousel slides, in order (only the fields the site uses).
      ...(children?.data?.length ? { children: { data: children.data.map(({ media_type, media_url, thumbnail_url }) => ({ media_type, media_url, thumbnail_url })) } } : {}),
    }));

  // Edge cache: at most ~1 Instagram call per hour; serve stale for a day if Instagram is down.
  return json({ data }, 200, 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
}
