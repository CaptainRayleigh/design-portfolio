import { useEffect, useRef, useState } from 'react';

/**
 * Latest Instagram posts for the "What else I do" folder.
 *
 * Only used when VITE_INSTAGRAM_FEED_URL is set: /api/instagram (api/instagram.ts, which calls the
 * Instagram API server-side) or another source such as a Behold JSON feed. If the request fails,
 * the folder shows just the hosted posts.
 */
// Off unless a feed is configured: the folder shows the posts hosted with the site (data/whatElse.ts).
// The site is on Netlify, which has no /api/instagram function, so asking for it by default only cost each
// visitor a failed request and a flash of loading tiles. Set VITE_INSTAGRAM_FEED_URL=/api/instagram (on a
// host that runs api/instagram.ts) or to a Behold feed URL to show live posts after the hosted ones.
export const FEED_URL: string = import.meta.env.VITE_INSTAGRAM_FEED_URL || '';
export const POST_LIMIT = 8;
const CACHE_MS = 60 * 60 * 1000; // one hour: each Behold request counts as a "view"

export type IgKind = 'Photo' | 'Reel' | 'Carousel';
export type IgSlide = { image: string; isVideo: boolean; video?: string };

export type IgPost = {
  id: string;
  href: string;
  kind: IgKind;
  isVideo: boolean;
  image: string;
  /** Video file for reels (played in the folder's viewer). */
  video: string;
  /** Carousel posts only: every slide in order (the first is the cover). */
  slides: IgSlide[];
  /** First line of the caption (tile label). */
  caption: string;
  /** Whole caption (viewer). */
  fullCaption: string;
  alt: string;
  timestamp: string;
};

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' ? v : '');

/** Best display image for a post or carousel slide (Behold sizes first, then API URLs). */
function imageOf(raw: Raw, isVideo: boolean) {
  const sizes = (raw.sizes || {}) as Record<string, { mediaUrl?: string }>;
  return str(sizes.medium?.mediaUrl) || str(sizes.small?.mediaUrl)
    || str(raw.thumbnailUrl || raw.thumbnail_url)
    || (isVideo ? '' : str(raw.mediaUrl || raw.media_url));
}

const typeOf = (raw: Raw) => str(raw.mediaType || raw.media_type).toUpperCase();

function normalize(raw: Raw): IgPost | null {
  // Behold uses camelCase (mediaType, mediaUrl); the Instagram API uses snake_case.
  const type = typeOf(raw);
  const href = str(raw.permalink);
  const isVideo = type === 'VIDEO';
  // Carousel slides: Behold sends `children: [...]`, the Instagram API `children: { data: [...] }`.
  const kids = raw.children as Raw[] | { data?: Raw[] } | undefined;
  const slides = (Array.isArray(kids) ? kids : kids?.data || [])
    .map((c) => { const v = typeOf(c) === 'VIDEO'; return { image: imageOf(c, v), isVideo: v, video: v ? str(c.mediaUrl || c.media_url) : undefined }; })
    .filter((c) => c.image);
  const image = imageOf(raw, isVideo) || slides[0]?.image || '';
  if (!href || !image) return null;
  const caption = (str(raw.prunedCaption) || str(raw.caption)).trim();
  const kind: IgKind = isVideo ? 'Reel' : type === 'CAROUSEL_ALBUM' ? 'Carousel' : 'Photo';
  return {
    id: str(raw.id) || href,
    href,
    kind,
    isVideo,
    image,
    video: isVideo ? str(raw.mediaUrl || raw.media_url) : '',
    slides: kind === 'Carousel' ? (slides.length ? slides : [{ image, isVideo: false }]) : [],
    caption: caption.split('\n')[0],
    fullCaption: caption,
    alt: str(raw.altText) || (caption ? 'Instagram post: ' + caption.replace(/\s+/g, ' ').slice(0, 120) : 'Instagram post'),
    timestamp: str(raw.timestamp),
  };
}

export function parseFeed(json: unknown): IgPost[] {
  const list = Array.isArray(json) ? json
    : (json as Raw)?.posts ?? (json as Raw)?.data ?? [];
  return (Array.isArray(list) ? list : [])
    .map((p) => normalize(p as Raw))
    .filter((p): p is IgPost => !!p)
    .sort((a, b) => Date.parse(b.timestamp || '0') - Date.parse(a.timestamp || '0'))
    .slice(0, POST_LIMIT);
}

async function loadFeed(url: string): Promise<IgPost[]> {
  const key = 'ig-feed:v3:' + url;
  try {
    const hit = JSON.parse(localStorage.getItem(key) || 'null');
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.posts;
  } catch { /* storage unavailable */ }
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Instagram feed responded ' + res.status);
  const posts = parseFeed(await res.json());
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), posts })); } catch { /* ignore */ }
  return posts;
}

export type FeedState = { status: 'off' | 'idle' | 'loading' | 'ready' | 'error'; posts: IgPost[] };

/** Fetches the feed the first time `active` becomes true (i.e. when the folder is opened). */
export function useInstagramFeed(active: boolean): FeedState {
  // Dev-only override for testing: /desktop?igfeed=/path/to/sample.json
  const url = (import.meta.env.DEV && new URLSearchParams(location.search).get('igfeed')) || FEED_URL;
  const [state, setState] = useState<FeedState>({ status: url ? 'idle' : 'off', posts: [] });
  const started = useRef(false);
  useEffect(() => {
    if (!url || !active || started.current) return;
    started.current = true;
    setState({ status: 'loading', posts: [] });
    loadFeed(url)
      .then((posts) => setState({ status: posts.length ? 'ready' : 'error', posts }))
      .catch(() => setState({ status: 'error', posts: [] }));
  }, [active, url]);
  return state;
}
