import type { SyntheticEvent } from 'react';

/** Hides an image whose URL failed (e.g. an expired Instagram CDN link) so the placeholder shows. */
export const hideBroken = (e: SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.display = 'none'; };
