import { Fragment } from 'react';
import type { CSSProperties } from 'react';
import { carPandaVisible } from '../data/carPanda';
import type { CPBlock, CPSection } from '../data/carPanda';
import { balancedColumns } from '../lib/balancedGrid';

type Colors = { ink: string; hl: string; soft: string; color: string };

/* Shared looks, matching the UX case-study sections in pages/CaseStudy.tsx. */
const SECTION: CSSProperties = { maxWidth: '1280px', margin: '0 auto', padding: '88px 32px 0', boxSizing: 'border-box' };
const CARD: CSSProperties = { background: '#FFFFFF', border: '1px solid #E3E4EE', borderRadius: '16px', padding: '24px' };
const H2: CSSProperties = { margin: '0', fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(28px, 2.6vw, 38px)', fontWeight: 600, lineHeight: 1.08, letterSpacing: '-0.02em' };
const SUB: CSSProperties = { margin: '0', fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#4A4C5C' };
const BODY: CSSProperties = { margin: '0', fontSize: '18px', lineHeight: 1.65, color: '#2A2C3C' };

/** "End users & assumptions" with hl "assumptions" → ["End users & ", "assumptions"] */
function splitTitle(s: CPSection): [string, string] {
  const word = s.hl ?? s.title.split(' ').pop()!;
  const i = s.title.lastIndexOf(word);
  return [s.title.slice(0, i), s.title.slice(i)];
}

function Block({ b, c }: { b: CPBlock; c: Colors }) {
  switch (b.type) {
    case 'text':
      return <p style={BODY}>{b.text}</p>;
    case 'lead':
      return <p style={{ margin: '0', fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(22px, 2.2vw, 30px)', fontWeight: 600, lineHeight: 1.3, letterSpacing: '-0.015em', color: '#15161C' }}>{b.text}</p>;
    case 'list':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {b.title && <h3 style={SUB}>{b.title}</h3>}
          <ol style={{ margin: '0', padding: '0', listStyle: 'none', display: 'grid', gridTemplateColumns: balancedColumns(b.items.length, b.items.length % 2 === 0 ? 420 : 260, 12), gap: '12px' }}>
            {b.items.map((t, i) => (
              <li key={i} className="reveal-pop lift" style={{ ...CARD, padding: '18px 20px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: '26px', height: '26px', borderRadius: '8px', background: c.soft, color: c.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>{b.numbered ? i + 1 : '→'}</span>
                <span style={{ fontSize: '16px', lineHeight: 1.5 }}>{t}</span>
              </li>
            ))}
          </ol>
        </div>
      );
    case 'cards':
      return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: '16px' }}>
          {b.items.map((card) => (
            <div key={card.title} className="lift" style={{ ...CARD, padding: '28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#4A4C5C' }}>{card.title}</span>
              <ul style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {card.items.map((t, i) => (
                  <li key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '17px', lineHeight: 1.5 }}>
                    <span aria-hidden="true" style={{ color: c.ink, fontWeight: 700 }}>→</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    case 'chips':
      return (
        <div style={{ ...CARD, padding: '28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px 16px' }}>
            <h3 style={{ margin: '0', fontSize: '20px', fontWeight: 700 }}>{b.title}</h3>
            {b.label && <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: c.ink }}>{b.label}</span>}
          </div>
          <ul style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {b.items.map((t, i) => <li key={i} style={{ fontSize: '14px', lineHeight: 1.4, padding: '7px 12px', borderRadius: '999px', background: '#F4F4F8', color: '#2A2C3C' }}>{t}</li>)}
          </ul>
        </div>
      );
    case 'channels':
      return (
        <ul style={{ margin: '0', padding: '0', listStyle: 'none', display: 'grid', gridTemplateColumns: balancedColumns(b.items.length, 200, 12), gap: '12px' }}>
          {b.items.map((ch, i) => (
            <li key={ch.name} className="reveal-pop lift" style={{ ...CARD, padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px', opacity: ch.note ? 0.75 : 1 }}>
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '26px', fontWeight: 600, color: c.hl }}>{'0' + (i + 1)}</span>
              <span style={{ fontSize: '17px', fontWeight: 700 }}>{ch.name}</span>
              {ch.note && <span style={{ fontSize: '13px', color: '#4A4C5C' }}>{ch.note}</span>}
            </li>
          ))}
        </ul>
      );
    case 'table':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ margin: '0', fontSize: '22px', fontWeight: 700 }}>{b.title}</h3>
          {b.intro && <p style={{ ...BODY, fontSize: '17px' }}>{b.intro}</p>}
          <div style={{ ...CARD, padding: '0', overflowX: 'auto' }}>
            {/* On phones (CaseStudy.css) the rows stack as cards with the column name above each list, instead of a table you swipe sideways. */}
            <table className="cp-table" style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse', fontSize: '15px', lineHeight: 1.5 }}>
              <thead>
                <tr>
                  {b.columns.map((h) => <th key={h} scope="col" style={{ textAlign: 'left', padding: '14px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#4A4C5C', background: '#F4F4F8' }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((row, ri) => (
                  <tr key={ri} style={{ borderTop: '1px solid #E3E4EE' }}>
                    {row.map((cell, ci) => {
                      const Tag = ci === 0 ? 'th' : 'td';
                      return (
                        <Tag key={ci} scope={ci === 0 ? 'row' : undefined} data-label={ci === 0 ? undefined : b.columns[ci]} style={{ textAlign: 'left', verticalAlign: 'top', padding: '16px 20px', fontWeight: ci === 0 ? 700 : 400, width: ci === 0 ? '18%' : undefined }}>
                          {ci === 0 ? cell[0] : (
                            <ul style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {cell.map((t, k) => <li key={k} style={{ display: 'flex', gap: '8px' }}><span aria-hidden="true" style={{ color: ci === 1 ? '#178F5A' : '#C0392B', fontWeight: 700 }}>{ci === 1 ? '+' : '–'}</span><span>{t}</span></li>)}
                            </ul>
                          )}
                        </Tag>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case 'callout':
      return (
        <div style={{ padding: '24px 28px', borderRadius: '16px', background: '#15161C', color: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#A6A2E1' }}>{b.title}</span>
          <p style={{ margin: '0', fontSize: '19px', lineHeight: 1.55 }}>{b.text}</p>
        </div>
      );
    case 'stats':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={SUB}>{b.title}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: balancedColumns(b.items.length, 220, 12), gap: '12px' }}>
            {b.items.map((st) => (
              <div key={st.v} className="reveal-pop lift" style={{ ...CARD, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '40px', fontWeight: 600, lineHeight: 1, color: c.hl }}>{st.v}</span>
                <span style={{ fontSize: '15px', lineHeight: 1.5, color: '#34364A' }}>{st.l}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case 'journey':
      return (
        <div style={{ ...CARD, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#4A4C5C' }}>{b.label}</span>
          <ol style={{ margin: '0', padding: '0', listStyle: 'none', display: 'grid', gridTemplateColumns: balancedColumns(b.stages.length, 200, 10), gap: '10px' }}>
            {b.stages.map(([stage, note], i) => (
              <li key={stage} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px', borderRadius: '12px', background: '#F4F4F8' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: c.ink }}>{'0' + (i + 1)}</span>
                <span style={{ fontSize: '16px', fontWeight: 700 }}>{stage}</span>
                <span style={{ fontSize: '14px', lineHeight: 1.5, color: '#4A4C5C' }}>{note}</span>
              </li>
            ))}
          </ol>
        </div>
      );
    case 'persona':
      return (
        <div className="lift" style={{ ...CARD, display: 'grid', gridTemplateColumns: balancedColumns(3, 220, 28), gap: '20px 28px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: c.ink }}>User persona</span>
            <span style={{ fontSize: '22px', fontWeight: 700 }}>{b.name}</span>
            <span style={{ fontSize: '14px', color: '#4A4C5C' }}>{b.role}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={SUB}>Goals</span>
            <span style={{ fontSize: '15px', lineHeight: 1.55 }}>{b.goals}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={SUB}>Frustrations</span>
            <span style={{ fontSize: '15px', lineHeight: 1.55 }}>{b.pains}</span>
          </div>
        </div>
      );
    case 'image':
      return (
        <figure className="reveal-pop" style={{ margin: '0', display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: b.maxW ? `${b.maxW}px` : undefined }}>
          {/* Opens full size in a new tab, since detailed boards are hard to read at column width. */}
          <a href={b.src} target="_blank" rel="noreferrer" className="lift" style={{ display: 'block', padding: 'clamp(12px, 2vw, 24px)', borderRadius: '16px', overflow: 'hidden', border: '1px solid #E3E4EE', background: '#FFFFFF' }}>
            <img src={b.src} alt={b.alt} width={b.w} height={b.h} loading="lazy" decoding="async" style={{ display: 'block', width: '100%', height: 'auto' }} />
          </a>
          {b.caption && <figcaption style={{ fontSize: '14px', color: '#4A4C5C' }}>{b.caption} · <a href={b.src} target="_blank" rel="noreferrer" style={{ color: c.ink, fontWeight: 600 }}>Open full size</a></figcaption>}
        </figure>
      );
    case 'links':
      return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {b.items.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="press" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', padding: '0 18px', borderRadius: '10px', border: '1px solid #DCDDE8', background: '#FFFFFF', color: '#15161C', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>
              {l.label}
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8" /></svg>
            </a>
          ))}
        </div>
      );
  }
}

/** The Car Panda case study body, section by section from the Notion doc (data/carPanda.ts). */
export default function CarPandaBody({ c }: { c: Colors }) {
  return (
    <>
      {carPandaVisible().map((s, i) => {
        const [lead, word] = splitTitle(s);
        return (
          <section key={s.title} className="reveal cp-sec" style={SECTION}>
            <div className="cp-sec-head" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: c.ink }}>{String(i + 1).padStart(2, '0')} · {s.title}</span>
              <h2 style={H2}>
                {lead}
                <span style={{ color: c.hl, fontSize: '1.12em' }}>{word}</span>
              </h2>
            </div>
            <div className="cp-sec-body">
            {s.blocks.map((b, k) => <Fragment key={k}><Block b={b} c={c} /></Fragment>)}
            {!!s.images?.length && (
              <div className="cs-gallery">
                {s.images.map((im) => (
                  <figure key={im.src} className="reveal-pop" style={{ margin: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <img src={im.src} alt={im.alt} width={im.w} height={im.h} loading="lazy" decoding="async" style={{ display: 'block', width: '100%', height: 'auto', borderRadius: '16px', background: '#EEF0F6' }} />
                    {im.caption && <figcaption style={{ fontSize: '14px', color: '#4A4C5C' }}>{im.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
            </div>
          </section>
        );
      })}
    </>
  );
}
