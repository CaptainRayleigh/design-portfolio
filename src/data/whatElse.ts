import type { IgKind, IgPost } from '../lib/instagram';
import type { IgViewerPost } from '../components/IgViewer';

/* Shared by the desktop and phone versions of the "What else I do" folder and the socials. */

// Your own posts, hosted with the site (files in public/media). Always shown first in the folder.
export const FEATURED: IgViewerPost[] = [
  {
    key: 'gengar-keeb',
    kind: 'Reel',
    label: 'Gengar Keeb',
    video: '/media/gengar-keeb.mp4',
    image: '/media/gengar-keeb.jpg',
    alt: 'Gengar Keeb: a custom mechanical keyboard with purple, pink and black keycaps',
    aspect: '16 / 9',
    timestamp: '2026-11-11T00:44:00+05:30',
  },
  {
    key: 'keeb-stills',
    kind: 'Carousel',
    label: 'stills from the latest⌨',
    caption: 'stills from the latest⌨',
    image: '/media/keeb-stills-01.jpg',
    slides: [1, 2, 3, 4, 5, 6].map((n) => ({ image: `/media/keeb-stills-0${n}.jpg` })),
    alt: 'Stills from the Gengar keyboard build: the bare plate with switches, piles of green and clear switches, and the finished keyboard held up in front of the desk setup',
    timestamp: '2026-11-28T00:00:00+05:30',
  },
  {
    key: 'setup-makeover',
    kind: 'Reel',
    label: 'Never Recover · Setup Makeover',
    video: '/media/setup-makeover.mp4',
    image: '/media/setup-makeover.jpg',
    alt: 'Never Recover, a setup makeover: rebuilding the desk with a standing desk, dual monitors and the PC tower',
    aspect: '16 / 9',
    timestamp: '2026-09-09T01:48:00+05:30',
  },
  {
    key: 'day-in-life',
    kind: 'Reel',
    label: 'A day in life of a Designer',
    video: '/media/day-in-life.mp4',
    image: '/media/day-in-life.jpg',
    alt: 'A day in life of a Designer: camera gear, a Hot Wheels Fast & Furious car at the desk, and gaming on a handheld',
    aspect: '16 / 9',
    timestamp: '2026-03-25T22:31:00+05:30',
  },
];

export const SOCIALS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/adityaaurodipta', icon: '/assets/linkedin.svg' },
  { label: 'Instagram', href: 'https://www.instagram.com/theidlewireframer/', icon: '/assets/instagram.svg' },
  { label: 'X', href: 'https://x.com/onchainadi', icon: '/assets/x.svg' },
  { label: 'Behance', href: 'https://www.behance.net/adityaaurodipta', icon: '/assets/behance.svg' },
];

/** Folder filters → the post types each one shows. Carousels are mostly photos, so they live under Photos. */
export const FILTERS: { label: string; kinds?: IgKind[] }[] = [
  { label: 'All' }, { label: 'Photos', kinds: ['Photo', 'Carousel'] }, { label: 'Reels', kinds: ['Reel'] },
];

/** Whether a post of this type shows under the named filter. */
export function inFilter(filter: string, kind: IgKind) {
  const kinds = FILTERS.find((f) => f.label === filter)?.kinds;
  return !kinds || kinds.includes(kind);
}

/** Tile data for the folder: pinned posts first, then the Instagram feed once it's connected. No empty placeholder tiles. */
export function folderTiles(feed: { status: string; posts: IgPost[] }): IgViewerPost[] {
  return [...FEATURED, ...(feed.status === 'ready'
    ? feed.posts.map((p) => ({
      key: p.id, kind: p.kind, image: p.image, video: p.video, alt: p.alt, slides: p.slides,
      caption: p.fullCaption, timestamp: p.timestamp,
      label: p.caption || (p.timestamp ? new Date(p.timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Instagram post'),
    }))
    : [])];
}
