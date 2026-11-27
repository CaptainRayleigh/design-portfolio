import type { CSSProperties } from 'react';
import type { IgKind } from '../lib/instagram';
import { useCarousel } from './useCarousel';
import { hideBroken } from './igMedia';
import Chevron from './Chevron';
import './IgTile.css';

export type IgTileProps = {
  kind: IgKind;
  label: string;
  delay: string;
  /** Opens this post in the folder's viewer. */
  onOpen: () => void;
  /** Cover image (photos and reels). Empty for placeholder tiles. */
  image?: string;
  alt?: string;
  /** Carousel slides; a placeholder slide has no image. */
  slides?: { image?: string }[];
};

const imgStyle: CSSProperties = { position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover' };

/** One post in the "What else I do" grid: a photo, a reel, or a swipeable carousel. */
export default function IgTile({ kind, label, delay, onOpen, image, alt, slides = [] }: IgTileProps) {
  const isCarousel = kind === 'Carousel' && slides.length > 0;
  const count = slides.length;
  const c = useCarousel(count);

  return (
    // The whole tile opens the post; the media button is the keyboard target.
    <div className="a-pop lift ig-tile" onClick={onOpen} style={{ "--d": delay, display: "flex", flexDirection: "column", gap: "8px", padding: "6px", borderRadius: "12px", color: "#15161C", cursor: "pointer" }}>
      <div className="ig-media">
        <button type="button" className="ig-open" aria-label={`Open ${kind.toLowerCase()}: ${label}`} onClick={(e) => { e.stopPropagation(); onOpen(); }}>
          <div className="ph" style={{ position: "relative", aspectRatio: "4 / 5", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {isCarousel ? (
              <div ref={c.track} className="ig-track" onScroll={c.onScroll}>
                {slides.map((s, i) => (
                  <div key={i} className="ig-slide" aria-hidden={i !== c.index}>
                    {s.image && <img src={s.image} alt={i === 0 ? alt : ''} loading="lazy" decoding="async" onError={hideBroken} style={imgStyle} />}
                  </div>
                ))}
              </div>
            ) : (
              image && <img src={image} alt={alt} loading="lazy" decoding="async" onError={hideBroken} style={imgStyle} />
            )}
            {kind === 'Reel' && (
              <span aria-hidden="true" className="float" style={{ position: "relative", width: "44px", height: "44px", borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 16px rgba(10,12,40,0.18)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" fill="#15161C" />
                </svg>
              </span>
            )}
            <span className="ig-kind" style={{ position: "absolute", top: "8px", left: "8px", fontSize: "11px", fontWeight: "600", padding: "3px 8px", borderRadius: "999px", background: "#FFFFFF", color: "#34364A" }}>{kind}</span>
            {isCarousel && <span className="ig-count" aria-hidden="true">{c.index + 1}/{count}</span>}
          </div>
        </button>
        {isCarousel && count > 1 && (
          <>
            <button type="button" className="ig-arrow ig-prev" aria-label={`Previous slide of ${label}`} disabled={c.isFirst} onClick={(e) => { e.stopPropagation(); c.go(c.index - 1); }}>
              <Chevron dir="prev" />
            </button>
            <button type="button" className="ig-arrow ig-next" aria-label={`Next slide of ${label}`} disabled={c.isLast} onClick={(e) => { e.stopPropagation(); c.go(c.index + 1); }}>
              <Chevron dir="next" />
            </button>
            <span className="ig-dots" aria-hidden="true">
              {slides.map((_, i) => <span key={i} className={i === c.index ? 'is-on' : ''} />)}
            </span>
          </>
        )}
      </div>
      <span aria-hidden="true" style={{ padding: "0 2px 2px", fontSize: "13px", fontWeight: "600", minWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
    </div>
  );
}
