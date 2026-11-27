// Tests api/instagram.ts against fake Instagram + Redis responses. Run: node scripts/test-instagram-api.mjs
import assert from 'node:assert/strict';

const media = (n) => Array.from({ length: n }, (_, i) => ({
  id: String(i), caption: `post ${i}`, media_type: i % 3 ? 'IMAGE' : 'VIDEO',
  media_url: `https://cdn.example/${i}.jpg`, thumbnail_url: i % 3 ? undefined : `https://cdn.example/${i}-thumb.jpg`,
  permalink: `https://www.instagram.com/p/${i}/`, timestamp: `2026-11-${String(10 + i).padStart(2, '0')}T10:00:00+0000`,
}));

let calls, redisStore, ig;
globalThis.fetch = async (input, init) => {
  const url = String(input);
  calls.push(url.replace(/access_token=[^&]+/, (m) => m));
  if (url.startsWith('https://redis.example')) {
    const [cmd, key, value] = JSON.parse(init.body);
    if (cmd === 'GET') return Response.json({ result: redisStore[key] ?? null });
    if (cmd === 'SET') { redisStore[key] = value; return Response.json({ result: 'OK' }); }
  }
  if (url.includes('/refresh_access_token')) return ig.refresh(url);
  if (url.includes('/me/media')) return ig.media(url);
  throw new Error('unexpected fetch ' + url);
};
const tokenOf = (url) => new URL(url).searchParams.get('access_token');
const fields = (url) => new URL(url).searchParams.get('fields');
const ok = () => Response.json({ data: media(10) });

const { GET } = await import('../api/instagram.ts');
const run = async (envs) => {
  for (const k of ['IG_ACCESS_TOKEN', 'KV_REST_API_URL', 'KV_REST_API_TOKEN']) delete process.env[k];
  Object.assign(process.env, envs);
  calls = [];
  const res = await GET();
  return { status: res.status, cache: res.headers.get('cache-control'), body: await res.json() };
};
const withRedis = { KV_REST_API_URL: 'https://redis.example', KV_REST_API_TOKEN: 'r' };

// 1. Not connected
ig = {};
let r = await run({});
assert.equal(r.status, 503); assert.equal(r.cache, 'no-store');
console.log('✓ no token → 503, not cached');

// 2. Token only, no Redis: no refresh attempt, posts returned, token never leaked
redisStore = {};
ig = { media: (url) => { assert.equal(tokenOf(url), 'envtok'); return ok(); } };
r = await run({ IG_ACCESS_TOKEN: 'envtok' });
assert.equal(r.status, 200); assert.equal(r.body.data.length, 10);
assert.ok(!JSON.stringify(r.body).includes('envtok'));
assert.ok(r.cache.includes('s-maxage=3600'));
assert.ok(!calls.some((c) => c.includes('refresh_access_token')));
console.log('✓ env token without Redis → posts, edge-cached, token not exposed');

// 3. With Redis, first run: refresh and store the new token, use it for media
redisStore = {};
ig = {
  refresh: (url) => { assert.equal(tokenOf(url), 'envtok'); return Response.json({ access_token: 'newtok', token_type: 'bearer', expires_in: 5183944 }); },
  media: (url) => { assert.equal(tokenOf(url), 'newtok'); return ok(); },
};
r = await run({ IG_ACCESS_TOKEN: 'envtok', ...withRedis });
assert.equal(r.status, 200);
assert.equal(JSON.parse(redisStore['instagram:token']).token, 'newtok');
console.log('✓ refresh → new token stored and used');

// 4. Stored token refreshed recently: no refresh call
ig = { media: (url) => { assert.equal(tokenOf(url), 'newtok'); return ok(); } };
r = await run({ IG_ACCESS_TOKEN: 'envtok', ...withRedis });
assert.equal(r.status, 200); assert.ok(!calls.some((c) => c.includes('refresh_access_token')));
console.log('✓ recent token → no refresh');

// 5. Refresh fails (e.g. token < 24h old): keep serving with the current token
redisStore = {};
ig = {
  refresh: () => Response.json({ error: { message: 'token too new' } }, { status: 400 }),
  media: (url) => { assert.equal(tokenOf(url), 'envtok'); return ok(); },
};
r = await run({ IG_ACCESS_TOKEN: 'envtok', ...withRedis });
assert.equal(r.status, 200); assert.equal(redisStore['instagram:token'], undefined);
console.log('✓ refresh failure is non-fatal');

// 6. Caption field rejected: retry without it
redisStore = {};
ig = { media: (url) => fields(url).includes('caption')
  ? Response.json({ error: { message: 'Tried accessing nonexisting field (caption)', code: 100 } }, { status: 400 })
  : ok() };
r = await run({ IG_ACCESS_TOKEN: 'envtok' });
assert.equal(r.status, 200); assert.equal(calls.filter((c) => c.includes('/me/media')).length, 2);
console.log('✓ caption unavailable → retried without caption');

// 7. Stored token expired, new IG_ACCESS_TOKEN set: fall back and re-store
redisStore = { 'instagram:token': JSON.stringify({ token: 'oldtok', refreshedAt: Date.now() }) };
ig = { media: (url) => tokenOf(url) === 'oldtok'
  ? Response.json({ error: { message: 'Error validating access token', code: 190 } }, { status: 400 })
  : ok() };
r = await run({ IG_ACCESS_TOKEN: 'brandnew', ...withRedis });
assert.equal(r.status, 200); assert.equal(JSON.parse(redisStore['instagram:token']).token, 'brandnew');
console.log('✓ stale stored token → falls back to IG_ACCESS_TOKEN and stores it');

// 8. Instagram down / token invalid: 502, not cached, no token in body
redisStore = {};
ig = { media: () => Response.json({ error: { message: 'Error validating access token', code: 190 } }, { status: 400 }) };
r = await run({ IG_ACCESS_TOKEN: 'envtok' });
assert.equal(r.status, 502); assert.equal(r.cache, 'no-store'); assert.ok(!JSON.stringify(r.body).includes('envtok'));
console.log('✓ Instagram error → 502, not cached');

// 9. Response only carries the fields the site needs; items without media dropped
ig = { media: () => Response.json({ data: [...media(2), { id: 'x', media_type: 'VIDEO', permalink: 'https://www.instagram.com/reel/x/', timestamp: '2026-11-01T00:00:00+0000', like_count: 5 }] }) };
r = await run({ IG_ACCESS_TOKEN: 'envtok' });
assert.equal(r.body.data.length, 2); assert.ok(!('like_count' in r.body.data[0]));
console.log('✓ trims fields and drops posts without an image');

// 10. Carousel slides are requested and passed through in order
ig = { media: (url) => {
  assert.ok(fields(url).includes('children{media_type,media_url,thumbnail_url}'));
  return Response.json({ data: [{ id: 'c', media_type: 'CAROUSEL_ALBUM', media_url: 'https://cdn.example/c1.jpg', permalink: 'https://www.instagram.com/p/c/', timestamp: '2026-11-20T00:00:00+0000',
    children: { data: [{ id: 's1', media_type: 'IMAGE', media_url: 'https://cdn.example/c1.jpg' }, { id: 's2', media_type: 'VIDEO', media_url: 'https://cdn.example/c2.mp4', thumbnail_url: 'https://cdn.example/c2.jpg' }] } }] });
} };
r = await run({ IG_ACCESS_TOKEN: 'envtok' });
assert.deepEqual(r.body.data[0].children.data.map((c) => c.media_type), ['IMAGE', 'VIDEO']);
assert.ok(!('id' in r.body.data[0].children.data[0]));
console.log('✓ carousel slides requested and passed through');

// 11. Slides refused: retry without children, keep captions
ig = { media: (url) => fields(url).includes('children')
  ? Response.json({ error: { message: 'Tried accessing nonexisting field (children)', code: 100 } }, { status: 400 })
  : (assert.ok(fields(url).includes('caption')), ok()) };
r = await run({ IG_ACCESS_TOKEN: 'envtok' });
assert.equal(r.status, 200);
console.log('✓ slides unavailable → retried without them, captions kept');

console.log('\nAll Instagram API tests passed.');
