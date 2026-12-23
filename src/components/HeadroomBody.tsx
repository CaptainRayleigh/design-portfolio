import type { CSSProperties, ReactNode } from 'react';
import { balancedColumns } from '../lib/balancedGrid';
import { ANATOMY, CODE, CODE_STEPS, MOCKUPS, PROBLEM, PROCESS, PROVIDERS, RESEARCH, SETTINGS, SHOW_CODED_OUTPUT, WIREFRAMES } from '../data/headroom';

type Colors = { ink: string; hl: string; soft: string; color: string };

/* Shared looks, matching the other case-study sections (pages/CaseStudy.tsx, CarPandaBody). */
const SECTION: CSSProperties = { maxWidth: '1280px', margin: '0 auto', padding: '88px 32px 0', boxSizing: 'border-box' };
const CARD: CSSProperties = { background: '#FFFFFF', border: '1px solid #E3E4EE', borderRadius: '16px', padding: '24px' };
const H2: CSSProperties = { margin: '0', fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(28px, 2.6vw, 38px)', fontWeight: 600, lineHeight: 1.08, letterSpacing: '-0.02em' };
const LABEL: CSSProperties = { fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#4A4C5C' };
const BODY: CSSProperties = { margin: '0', fontSize: '18px', lineHeight: 1.65, color: '#2A2C3C' };
/* Headroom's own dark green and lime, for the panels that show the product itself. */
const DARK = '#121A17';
const LIME = '#C8F987';
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

function Section({ n, label, lead, word, sub, c, children }: { n: number; label: string; lead: string; word: string; sub?: string; c: Colors; children: ReactNode }) {
  return (
    <section className="reveal cp-sec" style={SECTION}>
      <div className="cp-sec-head" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: c.ink }}>{String(n).padStart(2, '0')} · {label}</span>
        <h2 style={H2}>
          {lead}
          <span style={{ color: c.hl, fontSize: '1.12em' }}>{word}</span>
        </h2>
        {sub && <p style={{ margin: '0', fontSize: '17px', lineHeight: 1.6, color: '#34364A' }}>{sub}</p>}
      </div>
      <div className="cp-sec-body">{children}</div>
    </section>
  );
}

/** Numbered rows: a step number, a title and a line of explanation. */
function Steps({ items, c, min = 220 }: { items: [string, string][]; c: Colors; min?: number }) {
  return (
    <ol style={{ margin: '0', padding: '0', listStyle: 'none', display: 'grid', gridTemplateColumns: balancedColumns(items.length, min, 12), gap: '12px' }}>
      {items.map(([t, b], i) => (
        <li key={t} className="reveal-pop lift" style={{ ...CARD, padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '26px', fontWeight: 600, color: c.ink }}>{'0' + (i + 1)}</span>
          <span style={{ fontSize: '17px', fontWeight: 700 }}>{t}</span>
          <span style={{ fontSize: '15px', lineHeight: 1.5, color: '#4A4C5C' }}>{b}</span>
        </li>
      ))}
    </ol>
  );
}

function Callout({ title, text }: { title: string; text: string }) {
  return (
    <div style={{ padding: '24px 28px', borderRadius: '16px', background: DARK, color: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: LIME }}>{title}</span>
      <p style={{ margin: '0', fontSize: '20px', lineHeight: 1.5, fontWeight: 600 }}>{text}</p>
    </div>
  );
}

function Shot({ src, w, h, alt, bg = '#EEF0F6' }: { src: string; w: number; h: number; alt: string; bg?: string }) {
  return <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" style={{ display: 'block', width: '100%', height: 'auto', borderRadius: '16px', background: bg }} />;
}

/** The Headroom case study body, section by section from the Behance case study (data/headroom.ts). */
export default function HeadroomBody({ c }: { c: Colors }) {
  return (
    <>
      <Section n={1} label="Problem statement" lead="Three tools, three places to " word="check" c={c}>
        <p style={{ ...BODY, fontSize: '20px', color: '#15161C' }}>{PROBLEM.lead}</p>
        <div style={{ ...CARD, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ ...LABEL, margin: '0' }}>The repeated check</h3>
          <ol style={{ margin: '0', padding: '0', listStyle: 'none', display: 'grid', gridTemplateColumns: balancedColumns(PROBLEM.check.length, 200, 10), gap: '10px' }}>
            {PROBLEM.check.map((t, i) => (
              <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '14px 16px', borderRadius: '12px', background: '#F4F4F8' }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '8px', background: c.soft, color: c.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>{'0' + (i + 1)}</span>
                <span style={{ fontSize: '16px', fontWeight: 600, lineHeight: 1.4 }}>{t}</span>
              </li>
            ))}
          </ol>
        </div>
        <Callout title="Design question" text={PROBLEM.question} />
      </Section>

      <Section n={2} label="Design process" lead="From usage check to notch " word="widget" sub="Four steps guided the concept, from mapping the interruption to refining the widget." c={c}>
        <Steps items={PROCESS} c={c} min={200} />
      </Section>

      <Section n={3} label="Research" lead="What makes a budget easy to " word="read?" c={c}>
        <p style={{ margin: '0', display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '14px 16px', borderRadius: '12px', background: '#FFFFFF', border: '1px solid #E3E4EE', fontSize: '15px', lineHeight: 1.5, color: '#34364A' }}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: '2px' }}><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5v.01" /></svg>
          <span>{RESEARCH.note}</span>
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: balancedColumns(RESEARCH.hypotheses.length, 220, 12), gap: '12px' }}>
          {RESEARCH.hypotheses.map(([t, b], i) => (
            <div key={t} className="reveal-pop lift" style={{ ...CARD, display: 'flex', flexDirection: 'column', gap: '10px', borderTop: `4px solid ${c.color}` }}>
              <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: c.ink }}>Hypothesis {'0' + (i + 1)}</span>
              <span style={{ fontSize: '19px', fontWeight: 700, lineHeight: 1.3 }}>{t}</span>
              <span style={{ fontSize: '15px', lineHeight: 1.55, color: '#4A4C5C' }}>{b}</span>
            </div>
          ))}
        </div>
        <Callout title="To validate" text={RESEARCH.validate} />
      </Section>

      <Section n={4} label="Wireframes" lead="From a panel to the " word="notch" sub="Two low-fidelity layouts tested how much space a quick budget check needs." c={c}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '20px' }}>
          {WIREFRAMES.map((wf) => (
            <figure key={wf.src} className="reveal-pop" style={{ margin: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="lift"><Shot src={wf.src} w={wf.w} h={wf.h} alt={wf.alt} bg="#E3EBE3" /></div>
              <figcaption style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '17px', fontWeight: 700 }}>{wf.note}</span>
                <span style={{ alignSelf: 'flex-start', fontSize: '12px', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', padding: '5px 10px', borderRadius: '999px', background: wf.chosen ? c.soft : '#F4F4F8', color: wf.chosen ? c.ink : '#4A4C5C' }}>{wf.verdict}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section n={5} label="UI design" lead="One layout, three provider " word="states" sub="Compare all three budgets at a glance, then open a provider for exact usage and reset timing." c={c}>
        <figure className="reveal-pop" style={{ margin: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="lift"><Shot src="/media/headroom-widget-detail-v2.jpg" w={1410} h={594} bg={DARK} alt="Headroom widget detail on the ChatGPT tab: provider tabs with a mini meter each for Claude, ChatGPT and Perplexity, 1,232,000 of 2,000,000 tokens used, a 62% used badge, a progress bar, a 1 January reset and 768,000 remaining" /></div>
          <figcaption style={{ fontSize: '14px', color: '#4A4C5C' }}>ChatGPT · widget detail</figcaption>
        </figure>
        <Steps items={ANATOMY} c={c} />
        <div style={{ padding: '24px', borderRadius: '16px', background: DARK, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: LIME }}>Provider accents · example budgets</span>
          <ul style={{ margin: '0', padding: '0', listStyle: 'none', display: 'grid', gridTemplateColumns: balancedColumns(PROVIDERS.length, 200, 12), gap: '12px' }}>
            {PROVIDERS.map((p) => (
              <li key={p.name} style={{ padding: '18px', borderRadius: '12px', background: '#1C2722', border: '1px solid #2C3A33', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <span style={{ fontSize: '18px', fontWeight: 700, color: '#F3F2EA' }}>{p.name}</span>
                  <span style={{ fontFamily: MONO, fontSize: '14px', color: p.color }}>{p.used}% used</span>
                </span>
                <span role="img" aria-label={`${p.used}% of the example budget used`} style={{ height: '4px', borderRadius: '2px', background: '#33413A', overflow: 'hidden' }}>
                  <span style={{ display: 'block', width: p.used + '%', height: '100%', background: p.color }} />
                </span>
                <span style={{ fontFamily: MONO, fontSize: '14px', color: '#C9CEC6' }}>{p.remaining} remaining</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section n={6} label="Settings dialog" lead="The controls behind the " word="glance" sub="Manage token budgets, check usage sources, and see what changes in demo mode." c={c}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '28px 20px' }}>
          {SETTINGS.map((s) => (
            <figure key={s.src} className="reveal-pop" style={{ margin: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="lift"><Shot src={s.src} w={s.w} h={s.h} alt={s.alt} bg="#0E0F12" /></div>
              <figcaption style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: c.ink }}>{s.title}</span>
                <span style={{ fontSize: '17px', fontWeight: 700, lineHeight: 1.4 }}>{s.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      {SHOW_CODED_OUTPUT && (
        <Section n={7} label="Coded output" lead="How the widget would " word="work" sub="Illustrative implementation for the sample states. Live provider connections and a running macOS build are not shown." c={c}>
          <figure style={{ margin: '0', borderRadius: '16px', background: DARK, overflow: 'hidden' }}>
            <figcaption style={{ padding: '16px 24px', borderBottom: '1px solid #2C3A33', fontFamily: MONO, fontSize: '13px', letterSpacing: '0.06em', textTransform: 'uppercase', color: LIME }}>Swift · sample budget model</figcaption>
            {/* Focusable so keyboard users can scroll it sideways on narrow screens. */}
            <pre tabIndex={0} aria-label="Swift sample budget model" style={{ margin: '0', padding: 'clamp(16px, 4vw, 22px) clamp(16px, 4vw, 24px) clamp(18px, 4vw, 26px)', overflowX: 'auto', fontFamily: MONO, fontSize: 'clamp(13px, 3.4vw, 16px)', lineHeight: 1.6, color: '#F3F2EA' }}><code>{CODE}</code></pre>
          </figure>
          <Steps items={CODE_STEPS} c={c} />
        </Section>
      )}

      <Section n={SHOW_CODED_OUTPUT ? 8 : 7} label="macOS mockups" lead="Headroom on the " word="Mac" sub="Headroom in context, with three provider states and their corresponding budgets." c={c}>
        <div className="hr-mockups">
          {MOCKUPS.map((m) => (
            <figure key={m.src} className="reveal-pop" style={{ margin: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="lift"><Shot src={m.src} w={m.w} h={m.h} alt={m.alt} bg={DARK} /></div>
              <figcaption style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 10px', fontSize: '15px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}><span aria-hidden="true" style={{ width: '10px', height: '10px', borderRadius: '50%', background: m.color }} />{m.label}</span>
                <span style={{ color: '#4A4C5C' }}>{m.stat}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>
    </>
  );
}
