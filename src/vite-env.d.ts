/// <reference types="vite/client" />

import 'react';

declare module 'react' {
  // Allow CSS custom properties (e.g. --d) in inline style objects, as in the design source.
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}

declare global {
  interface ImportMetaEnv {
    /** Behold JSON feed URL, or an endpoint returning the Instagram API /me/media response. */
    readonly VITE_INSTAGRAM_FEED_URL?: string;
  }
}
