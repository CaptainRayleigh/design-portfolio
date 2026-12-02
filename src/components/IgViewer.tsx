import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { SPRING } from '../lib/motion';
import type { KeyboardEvent } from 'react';
import type { IgKind } from '../lib/instagram';
import { useCarousel } from './useCarousel';
import { hideBroken } from './igMedia';
import Chevron from './Chevron';
import './IgViewer.css';

export type IgViewerPost = {
  key: string;
  kind: IgKind;
  label: string;
  caption?: string;
  timestamp?: string;
  image?: string;
  video?: string;
  alt?: string;
  slides?: { image?: string; isVideo?: boolean; video?: string }[];
  /** Media aspect ratio when it isn't Instagram's default (e.g. '16 / 9' for a landscape video). */
  aspect?: string;
};

type Props = {
  posts: IgViewerPost[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
};

/** '16 / 9' → 1.777…, used to cap a wide video's width by the available height. */
const ratioOf = (aspect: string) => { const [w, h] = aspect.split('/').map(Number); return w && h ? String(w / h) : '1'; };

const formatDate = (iso?: string) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? '' : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

/** A post opened inside the "What else I do" folder: large media, caption and post-to-post navigation. */
export default function IgViewer({ posts, index, onIndex, onClose }: Props) {
  const post = posts[index];
  const root = useRef<HTMLDivElement | null>(null);
  const hasPrev = index > 0;
  const hasNext = index < posts.length - 1;

  // Move focus into the viewer when it opens, so Esc and the arrow keys work straight away.
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (tag !== 'VIDEO' && e.key === 'ArrowLeft' && hasPrev) { e.preventDefault(); onIndex(index - 1); }
    else if (tag !== 'VIDEO' && e.key === 'ArrowRight' && hasNext) { e.preventDefault(); onIndex(index + 1); }
  };

  if (!post) return null;
  const date = formatDate(post.timestamp);
  const text = post.caption || post.label;

  return (
    <div ref={root} className="ig-viewer" tabIndex={-1} onKeyDown={onKeyDown} role="region" aria-label={`${post.kind}: ${post.label}`}>
      <div className="ig-viewer-bar">
        <button type="button" className="press ig-back" onClick={onClose}>
          <Chevron dir="prev" size={16} />All posts
        </button>
        <div className="ig-viewer-nav">
          <span className="ig-viewer-pos">{index + 1} of {posts.length}</span>
          <button type="button" className="press ig-step" aria-label="Previous post" disabled={!hasPrev} onClick={() => onIndex(index - 1)}><Chevron dir="prev" size={16} /></button>
          <button type="button" className="press ig-step" aria-label="Next post" disabled={!hasNext} onClick={() => onIndex(index + 1)}><Chevron dir="next" size={16} /></button>
        </div>
      </div>

      {/* Keyed by post so the swap animation replays and carousel/video state resets. */}
      <motion.div key={post.key} className="ig-viewer-body" initial={{ opacity: 0, x: 18, filter: 'blur(4px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} transition={SPRING.swap}>
        <div className={'ig-viewer-media ph' + (post.kind === 'Reel' ? (post.aspect ? ' is-wide' : ' is-reel') : '')} style={post.aspect ? { aspectRatio: post.aspect, '--r': ratioOf(post.aspect) } : undefined}>
          {post.kind === 'Carousel' && post.slides?.length ? (
            <ViewerCarousel slides={post.slides} alt={post.alt} label={post.label} />
          ) : post.kind === 'Reel' && post.video ? (
            <video src={post.video} poster={post.image} controls autoPlay muted loop playsInline preload="metadata" aria-label={post.alt || post.label} />
          ) : post.image ? (
            <img src={post.image} alt={post.alt || ''} decoding="async" onError={hideBroken} />
          ) : null}
        </div>
        <div className="ig-viewer-info">
          <span className="ig-viewer-kind">{post.kind}</span>
          {date && <time dateTime={post.timestamp} className="ig-viewer-date">{date}</time>}
          <p className="ig-viewer-caption">{text}</p>
        </div>
      </motion.div>
    </div>
  );
}

function ViewerCarousel({ slides, alt, label }: { slides: NonNullable<IgViewerPost['slides']>; alt?: string; label: string }) {
  const c = useCarousel(slides.length);
  return (
    <>
      <div ref={c.track} className="ig-track" onScroll={c.onScroll}>
        {slides.map((s, i) => (
          <div key={i} className="ig-slide" aria-hidden={i !== c.index} aria-label={`Slide ${i + 1} of ${slides.length}`}>
            {s.isVideo && s.video ? (
              // Only the visible slide's video is mounted to play.
              i === c.index ? <video src={s.video} poster={s.image} controls autoPlay muted loop playsInline preload="metadata" /> : s.image && <img src={s.image} alt="" onError={hideBroken} />
            ) : s.image ? (
              <img src={s.image} alt={i === 0 ? (alt || '') : ''} decoding="async" onError={hideBroken} />
            ) : null}
          </div>
        ))}
      </div>
      <span className="ig-count" aria-live="polite">{c.index + 1}/{slides.length}</span>
      {slides.length > 1 && (
        <>
          <button type="button" className="ig-arrow ig-prev is-shown" aria-label={`Previous slide of ${label}`} disabled={c.isFirst} onClick={() => c.go(c.index - 1)}><Chevron dir="prev" /></button>
          <button type="button" className="ig-arrow ig-next is-shown" aria-label={`Next slide of ${label}`} disabled={c.isLast} onClick={() => c.go(c.index + 1)}><Chevron dir="next" /></button>
          <span className="ig-dots" aria-hidden="true">
            {slides.map((_, i) => <span key={i} className={i === c.index ? 'is-on' : ''} />)}
          </span>
        </>
      )}
    </>
  );
}
