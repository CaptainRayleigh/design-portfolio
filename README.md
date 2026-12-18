# Aditya Aurodipta — portfolio

Production build of the design in `design-source/` (Vite + React + TypeScript, plain CSS).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Routes

| Route | Source |
| --- | --- |
| `/` | `Boot.dc.html` — lock screen (the design's boot loader is not used) |
| `/desktop` | `Main.dc.html` — desktop portfolio |
| `/work/dzap`, `/work/buildbear`, `/work/lms`, `/work/carpanda` | `CaseStudy.dc.html` |

It's a single-page app: configure your host to serve `index.html` for unknown paths.

## Where things live

- `src/styles/global.css` — helmet CSS shared by all pages (font overrides, text wipe, motion kit).
  Rules that differed between helmets are scoped with `:where(.page-*)`, which keeps source specificity.
- `src/pages/*.css` — helmet CSS specific to each page, copied verbatim.
- `src/pages/*.tsx` — each `Component` class ported to a function component; markup keeps the
  source's inline styles so the cascade matches the design exactly.
- `public/assets/` — files from `design-source/assets/`, renamed.

## Instagram posts ("What else I do")

The folder shows the posts hosted with the site ([src/data/whatElse.ts](src/data/whatElse.ts)). A live
Instagram feed is **off by default**: set `VITE_INSTAGRAM_FEED_URL` to turn it on, and its latest 8 posts
show after the hosted ones. Point it at `/api/instagram` ([api/instagram.ts](api/instagram.ts), a Vercel
Function that calls the official Instagram API with your token, so the token never reaches visitors) when
the site runs on Vercel, or at a Behold JSON feed. Responses are cached for an hour. If the feed fails, the
folder just shows the hosted posts.

### One-time setup

1. **Instagram:** make the account a *Professional* account (Creator or Business) and keep it public.
   In the Instagram app: Settings → Account type and tools → Switch to professional account.
2. **Meta app:** go to developers.facebook.com → My Apps → Create app, and pick the Instagram use case
   (*Instagram API with Instagram login*). The app can stay in Development mode for your own account.
3. **Token:** in the app, open *Instagram → API setup with Instagram login*, add your Instagram account
   under *Generate access tokens*, log in, and copy the token.
   If it's a short-lived token (valid 1 hour), exchange it for a 60-day one, using the *Instagram app
   secret* from the same page:
   ```bash
   curl "https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=APP_SECRET&access_token=SHORT_TOKEN"
   ```
4. **Vercel:** in the project's *Settings → Environment Variables*, add `IG_ACCESS_TOKEN`.
5. **Auto-renewal (recommended):** in the project's *Storage* tab, add **Upstash Redis** (free) from the
   Marketplace and connect it to the project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`,
   and the function then refreshes the token weekly and stores the new one. Without it, the token
   stops working after 60 days and you'd paste a new one into `IG_ACCESS_TOKEN`.
6. Redeploy.

**Locally:** copy `.env.example` to `.env.local`, fill in `IG_ACCESS_TOKEN` (and the Redis values if you
like), set `VITE_INSTAGRAM_FEED_URL=/api/instagram`, and restart `npm run dev`; the dev server serves
`/api/instagram` too.

**Checks:** `npm run test:api` tests the function against fake Instagram responses. To preview the
folder with sample posts (dev only): `/desktop?igfeed=/scripts/fixtures/instagram-behold-sample.json`.
`VITE_INSTAGRAM_FEED_URL` can point the folder at another source, such as a Behold JSON feed.

## Fidelity check

`scripts/compare.js` loads a design-source page and the matching route side by side (dev server only)
and diffs computed styles, layout boxes, text and attributes for every element. In the browser console
on the dev server:

```js
await import('/scripts/compare.js');
await fidelity('/design-source/Main.dc.html', '/desktop', '.grain', '.page-desktop');
```
