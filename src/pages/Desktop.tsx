import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import MotionRoot from '../components/MotionRoot';
import { AnimatePresence, animate, motion } from 'motion/react';
import type { Variants } from 'motion/react';
import { EXIT, SPRING, parseOrigin, prefersReducedMotion } from '../lib/motion';
import type { KeyboardEvent, MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { formatIST, useNow, useTitle } from '../lib/ist';
import { POST_LIMIT, useInstagramFeed } from '../lib/instagram';
import IgTile from '../components/IgTile';
import FolderIcon from '../components/FolderIcon';
import { FEATURED, FILTERS, SOCIALS, folderTiles, inFilter } from '../data/whatElse';
import { COVERS } from '../data/covers';
import { HEADROOM_TAGS } from '../data/headroom';
import { loadCaseStudy, prefetchWhenIdle } from '../routes';
import { scrollTabIntoView } from '../lib/scrollTabIntoView';
import { useTabIndicator } from '../lib/useTabIndicator';
import { balancedColumns } from '../lib/balancedGrid';
import IgViewer from '../components/IgViewer';
import Morph from '../components/Morph';
import ClockTime from '../components/ClockTime';
import SeasonFx from '../components/SeasonFx';
import SeasonIcon from '../components/SeasonIcon';
import HoverFolder from '../components/HoverFolder';
import HoverDoc from '../components/HoverDoc';
import { currentSeason, LOOKS, loadSeasonChoice, resolveSeason, saveSeasonChoice } from '../lib/season';
import type { Season, SeasonChoice } from '../lib/season';
import './Desktop.css';

/** data-props defaults: accent = #0059FF, wallpaper = Mono */
const ACCENT = '#0059FF';
const WALLPAPER: keyof typeof WALLS = 'Mono';

const WALLS = {
  Sunset: 'radial-gradient(900px 700px at 14% 8%, #E8692C 0%, rgba(232,105,44,0) 60%), radial-gradient(820px 700px at 92% 28%, #C6392A 0%, rgba(198,57,42,0) 58%), radial-gradient(1100px 820px at 50% 118%, #3E0F30 0%, rgba(62,15,48,0) 66%), #8C2434',
  Dusk: 'radial-gradient(900px 620px at 12% 18%, #4C56D9 0%, rgba(76,86,217,0) 62%), radial-gradient(820px 640px at 88% 26%, #B04B8C 0%, rgba(176,75,140,0) 58%), radial-gradient(1000px 760px at 52% 112%, #0F1646 0%, rgba(15,22,70,0) 64%), #262B66',
  Dawn: 'radial-gradient(900px 620px at 14% 16%, #FFD3A6 0%, rgba(255,211,166,0) 60%), radial-gradient(820px 640px at 86% 24%, #C3CCFF 0%, rgba(195,204,255,0) 58%), radial-gradient(1000px 760px at 50% 110%, #F3C2DA 0%, rgba(243,194,218,0) 62%), #EEF0FA',
  Mono: 'radial-gradient(1000px 700px at 30% 20%, #34363F 0%, rgba(52,54,63,0) 60%), #17181D',
};

type Project = {
  id: string; name: string; fullName?: string; color: string; color2: string; kind: string; ink: string;
  role: string; date: string; year: string; desc: string; tags: string[]; href: string; page: string;
  /** The company has shut down. */
  closed?: boolean;
};

const PROJECTS: Project[] = [
  { id: 'dzap', name: 'DZap', color: '#82C70C', color2: '#6BA30A', kind: 'DeFi platform', ink: '#4E7807', role: 'Product Design Lead', date: 'Jan 2025 – Jun 2026', year: '2026', desc: 'Simplifying complex DeFi workflows — batch swaps, cross-chain bridging, Earn and AI agents — and building one consistent brand across product, marketing and motion.', tags: ['DeFi', 'Product design', 'Design system', 'Brand & motion'], href: 'https://adityaaurodipta.framer.website/projects/dzap', page: '/work/dzap' },
  { id: 'headroom', name: 'Headroom', color: '#3D8A62', color2: '#2C6B4A', kind: 'Product concept', ink: '#2C6B4A', role: 'Product Designer', date: 'Dec 2026', year: '2026', desc: 'A macOS notch widget for tracking AI budgets across Claude, ChatGPT and Perplexity, so you can see how many tokens are left without leaving your work.', tags: HEADROOM_TAGS, href: '/work/headroom', page: '/work/headroom' },
  { id: 'buildbear', closed: true, name: 'BuildBear', color: '#54A9B3', color2: '#428D95', kind: 'Web3 developer SaaS', ink: '#37757C', role: 'Product Designer', date: 'Mar 2023 – Aug 2024', year: '2024', desc: 'Testing infrastructure for Web3 developers, “the GitHub of Web3”. I made its sandboxes and CI/CD tooling clearer and more approachable through product UI and a design system built from scratch, plus landing pages, launches and campaign visuals.', tags: ['Web3 SaaS', 'Developer tools', 'Design system', 'Landing pages'], href: 'https://adityaaurodipta.framer.website/projects/buildbear', page: '/work/buildbear' },
  { id: 'lms', name: 'LMS', fullName: 'Learning Management System', color: '#F17848', color2: '#ED5114', kind: 'SaaS case study', ink: '#BF410F', role: 'UX/UI Designer', date: 'Dec 2022', year: '2022', desc: 'A UX case study for MyCaptain’s learning platform: bringing courses, projects, chats and live sessions into one web app, so mentees stop switching between tools to get work done.', tags: ['SaaS', 'Research', 'Information architecture', 'UI'], href: 'https://adityaaurodipta.framer.website/projects/case-study-1', page: '/work/lms' },
  { id: 'carpanda', name: 'Car Panda', color: '#534CC5', color2: '#3D37A9', kind: 'Mobile app case study', ink: '#534CC5', role: 'UX/UI Designer', date: 'Nov 2022', year: '2022', desc: 'A second-hand car buy & sell app focused on easier search, clearer listings and trust between buyers and sellers.', tags: ['Mobile app', 'Research', 'Wireframing', 'UI'], href: 'https://adityaaurodipta.framer.website/projects/case-study-2', page: '/work/carpanda' },
];


const EXPERIENCE = [
  { role: 'Product Design Lead', co: 'DZap', dates: 'Jan 2025 — Jun 2026' },
  { role: 'Product Designer', co: 'BuildBear', dates: 'Mar 2023 — Aug 2024' },
  { role: 'Community Builder', co: 'Chapterr by get hired.design', dates: 'May 2023 — Feb 2026' },
  { role: 'Junior Designer', co: 'Girlscript Gunupur', dates: 'Aug 2021 — Sep 2022' },
  { role: 'Graphic Design Intern', co: 'Zaiko Tiffinboxes', dates: 'Aug — Sep 2021' },
];

/** What the taskbar search matches against, per desktop item. */
const SEARCH_INDEX: Record<string, { title?: string; meta: string; keywords: string[] }> = {
  ...Object.fromEntries(PROJECTS.map((p) => [p.id, {
    title: p.fullName,
    meta: 'Project folder · ' + p.kind,
    keywords: [p.kind, p.role, p.desc, p.date, ...p.tags, 'project', 'case study', 'folder'],
  }])),
  extra: { meta: 'Folder · Motion pieces and visuals', keywords: ['Off the clock', 'Instagram', 'motion', 'visuals', 'reels', 'photos', 'carousels', 'videos', 'creative experiments', 'folder'] },
  about: { meta: 'Text document · Bio and background', keywords: ['about', 'bio', 'product designer', 'design lead', 'Odisha', 'India', 'Biotechnology', 'GIET', 'resume', 'experience'] },
  contact: { meta: 'Text document · Email, calendar and socials', keywords: ['contact', 'email', 'mail', 'Calendly', 'call', 'book', 'LinkedIn', 'X', 'Twitter', 'Instagram', 'Behance', 'hire'] },
};

const TOOLS = [{ name: 'Figma', pct: '98%' }, { name: 'Maze', pct: '90%' }, { name: 'Framer', pct: '80%' }];

type State = {
  openId: string | null; startOpen: boolean; back: string[]; fwd: string[]; filter: string;
  /** `anim` changes whenever a different window opens (its key); `swap` whenever the shown content changes. */
  anim: number; swap: number; origin: string; exitOrigin: string;
  /** Minimised: the window stays open (keeps its scroll and state) but shrinks into its taskbar icon. */
  minimized: boolean;
  /** Maximised: the window covers the whole desktop above the taskbar. */
  maximized: boolean;
  /** Where the window flies to when minimised (offset from its centre to its taskbar icon's centre)… */
  minTo: { x: number; y: number };
  /** …and the box it keeps while hidden, so the desktop greeting can take its place. */
  minBox: { top: number; left: number; width: number; height: number } | null;
};

/** "Auto" season: a circling arrow (the season follows the month). */
function AutoIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 12a8 8 0 1 1-2.34-5.66" />
      <path d="M20 4v4.5h-4.5" />
    </svg>
  );
}

/** Maximise (one square) / restore (two overlapping squares) glyph. */
function MaxIcon({ restore }: { restore: boolean }) {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
      {restore ? (
        <>
          <rect x="1.5" y="3.5" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M3.8 3.3V2.7A1.2 1.2 0 0 1 5 1.5h4.3a1.2 1.2 0 0 1 1.2 1.2V7a1.2 1.2 0 0 1-1.2 1.2h-.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </>
      ) : (
        <rect x="1.5" y="1.5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
      )}
    </svg>
  );
}

/** Per-window values the variants need: the close origin and the offset to the taskbar icon. */
type WinCustom = { originX: number; originY: number; toX: number; toY: number };
/**
 * Windows grow out of the icon that opened them and shrink away toward the edge they were closed from.
 * Minimising flies the window into its taskbar icon; restoring flies it back out along the same path.
 */
const WIN: Variants = {
  hidden: { opacity: 0, scale: 0.7, y: 36, filter: 'blur(10px)' },
  shown: { opacity: 1, scale: 1, x: 0, y: 0, filter: 'blur(0px)', transition: { ...SPRING.window, opacity: { duration: 0.2 }, filter: { duration: 0.25 } } },
  minimized: (c: WinCustom) => ({
    opacity: 0, scale: 0.08, x: c.toX, y: c.toY, filter: 'blur(4px)', originX: 0.5, originY: 0.5,
    transition: { duration: 0.32, ease: [0.4, 0, 0.2, 1], opacity: { duration: 0.24, delay: 0.08 }, originX: { duration: 0 }, originY: { duration: 0 } },
  }),
  gone: (c: WinCustom) => ({
    opacity: 0, scale: 0.82, y: 28, filter: 'blur(6px)', originX: c.originX, originY: c.originY,
    transition: { ...EXIT, originX: { duration: 0 }, originY: { duration: 0 } },
  }),
};
/**
 * Start menu and search results: origin-aware. Each grows out of the taskbar control that opened it (the Start
 * button, the search bar) and shrinks back into it: aimOriginAt() points the panel's transform-origin at that control.
 * These go on the frosted panel itself, never on a wrapper around it: while any ancestor of a `backdrop-filter`
 * element is below full opacity, the browser has nothing behind it to blur, so the panel turns see-through.
 * The fade is a short tween (a spring's long tail would hold it just under 1 for a while); position and scale spring.
 */
const POPUP: Variants = {
  hidden: { opacity: 0, scale: 0.86 },
  shown: { opacity: 1, scale: 1, transition: { ...SPRING.pop, opacity: { duration: 0.16, ease: 'easeOut' } } },
  gone: { opacity: 0, scale: 0.9, transition: EXIT },
};

/**
 * Points a popup panel's transform-origin at the control that opened it, so it scales out of (and back into) that
 * control. Runs as the panel mounts, before the first paint. The panel sits centred at the bottom of its wrapper;
 * offset sizes are used because they ignore the panel's own scale animation.
 */
function aimOriginAt(panel: HTMLElement, anchor: Element | null) {
  const wrap = panel.parentElement?.getBoundingClientRect();
  if (!wrap || !anchor) return;
  const left = wrap.left + (wrap.width - panel.offsetWidth) / 2;
  const top = wrap.bottom - panel.offsetHeight;
  const a = anchor.getBoundingClientRect();
  panel.style.transformOrigin = `${a.left + a.width / 2 - left}px ${a.top + a.height / 2 - top}px`;
}
/** The popups' positioning wrapper only passes the variant names down (and waits for the panel's exit). */
const POPUP_WRAP: Variants = { hidden: {}, shown: {}, gone: {} };

const isProj = (id: string | null) => PROJECTS.some((p) => p.id === id);

/** Port of the Main.dc.html Component: the desktop portfolio. */
/**
 * Motion (the entrance/scroll-reveal driver and reduced-motion handling) is set up here rather than for the whole app,
 * so its code ships with this page's chunk instead of slowing the lock screen.
 */
export default function Desktop() {
  return <MotionRoot><DesktopPage /></MotionRoot>;
}

function DesktopPage() {
  // Case studies are a separate chunk; fetch it in the background so "Read the full case study" opens instantly.
  useEffect(() => { prefetchWhenIdle(loadCaseStudy); }, []);
  useTitle('Aditya Aurodipta — Desktop portfolio');
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const [now] = useNow();
  const [state, setStateRaw] = useState<State>({ openId: 'about', startOpen: false, back: [], fwd: [], filter: 'All', anim: 0, swap: 0, origin: '50% 30%', exitOrigin: '50% 40%', minimized: false, maximized: false, minTo: { x: 0, y: 0 }, minBox: null });
  // `st.current` mirrors this.state so handlers and timers read the latest values, as in the class.
  const st = useRef(state);
  const setState = (patch: Partial<State>) => { st.current = { ...st.current, ...patch }; setStateRaw(st.current); };

  const nav = (id: string, origin?: string) => {
    const s = st.current;
    const cur = s.openId;
    // Reopening the window that's already open brings it back if it was minimised.
    if (cur === id) { setState({ startOpen: false, minimized: false }); return; }
    const back = (cur && cur !== id) ? s.back.concat([cur]) : s.back;
    const swap = isProj(cur) && isProj(id);
    // Switching projects keeps the window (and its size); opening something else starts a fresh one.
    setState({ openId: id, back, fwd: [], startOpen: false, minimized: false, maximized: swap ? s.maximized : false, anim: swap ? s.anim : s.anim + 1, swap: s.swap + 1, origin: swap ? s.origin : (origin || '50% 30%') });
  };

  // The window animates out on its own (AnimatePresence in the render), so closing is immediate.
  const close = (origin?: string) => {
    const o = st.current.openId;
    if (!o) return;
    setState({ openId: null, exitOrigin: origin || '50% 40%', back: st.current.back.concat([o]), fwd: [], minimized: false, maximized: false });
  };

  // Minimise: the window shrinks into its taskbar icon (or the bottom of the screen when the taskbar hides its
  // app icons) and stays open underneath. Restoring plays the same path back out.
  const minimize = () => {
    const s = st.current;
    const win = winNode();
    if (!s.openId || s.minimized || !win) return;
    const r = win.getBoundingClientRect();
    const icon = document.querySelector<HTMLElement>(`.tb-app[data-win="${s.openId}"]`);
    const ir = icon && icon.offsetWidth ? icon.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight, width: 0, height: 0 };
    setState({
      minimized: true,
      startOpen: false,
      minTo: { x: ir.left + ir.width / 2 - (r.left + r.width / 2), y: ir.top + ir.height / 2 - (r.top + r.height / 2) },
      minBox: { top: win.offsetTop, left: win.offsetLeft, width: win.offsetWidth, height: win.offsetHeight },
    });
  };
  const toggleMaximize = () => {
    const area = deskArea.current;
    // A maximised window covers the visible desktop, so line the (narrow-screen) scrolling desktop up first.
    if (!st.current.maximized && area) area.scrollTop = 0;
    setState({ maximized: !st.current.maximized });
  };
  /** Taskbar app icons behave like the real thing: the window in front minimises, anything else opens or restores. */
  const fromTaskbar = (id: string, openIt: () => void) => () => {
    const s = st.current;
    if (s.openId === id && !s.minimized) minimize(); else openIt();
  };


  // renderVals()
  const accent = ACCENT;
  const wp = WALLPAPER as string;
  const light = wp === 'Dawn';
  const openId = state.openId;
  const open = (id: string, o?: string) => () => nav(id, o);

  // desktop icons
  const files = [
    { id: 'about', name: 'About me.txt', color: accent },
    { id: 'contact', name: 'Contact.txt', color: '#2BB3A3' },
  ];
  const all = PROJECTS.map((p) => ({ id: p.id, label: p.name, color: p.color, color2: p.color2, isFolder: true, isFile: false }))
    .concat([{ id: 'extra', label: 'What else I do', color: '#E5679B', color2: '#C44A7E', isFolder: true, isFile: false }])
    .concat(files.map((f) => ({ id: f.id, label: f.name, color: f.color, color2: f.color, isFolder: false, isFile: true })));
  const icons = all.map((it, i) => {
    const sel = it.id === openId;
    return {
      ...it,
      open: open(it.id, '0% 20%'),
      openBar: open(it.id, '50% 100%'),
      bg: sel ? (light ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.18)') : 'transparent',
      ring: sel ? (light ? 'rgba(21,22,28,0.18)' : 'rgba(255,255,255,0.35)') : 'transparent',
      tbBg: sel && !state.minimized ? 'rgba(255,255,255,0.16)' : 'transparent',
      delay: (56 + i * 49) + 'ms',
      // Taskbar indicator: a long bar for the window in front, a short one while it's minimised.
      barW: sel ? (state.minimized ? '6px' : '18px') : '0px',
    };
  });

  // explorer
  const idx = PROJECTS.findIndex((p) => p.id === openId);
  const found = idx >= 0 ? { ...PROJECTS[idx], name: PROJECTS[idx].fullName || PROJECTS[idx].name } : null;
  const isExplorer = !!found;
  const next = idx >= 0 ? PROJECTS[(idx + 1) % PROJECTS.length] : PROJECTS[0];
  const prev = idx >= 0 ? PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length] : PROJECTS[PROJECTS.length - 1];
  const tabs = PROJECTS.map((p) => { const a = p.id === openId; return { id: p.id, label: p.name, color: p.color, color2: p.color2, open: open(p.id), active: a, bg: a ? 'rgba(255,255,255,0.55)' : 'transparent', weight: a ? '600' : '500' }; });
  const navTree = PROJECTS.map((p, i) => { const a = p.id === openId; return { delay: (140 + i * 49) + 'ms', label: p.fullName || p.name, color: p.color, color2: p.color2, open: open(p.id), current: (a ? 'page' : 'false') as 'page' | 'false', bg: a ? 'rgba(255,255,255,0.6)' : 'transparent', weight: a ? '600' : '500' }; });
  const { back, fwd } = state;
  const winTitle = openId === 'about' ? 'About me.txt' : openId === 'contact' ? 'Contact.txt' : openId === 'extra' ? 'What else I do' : '';
  const winColor = openId === 'about' ? accent : openId === 'extra' ? '#E5679B' : '#2BB3A3';
  const filter = state.filter;
  // Latest Instagram posts once the folder has been opened; placeholders until a feed is configured.
  const feed = useInstagramFeed(openId === 'extra');
  const tiles = folderTiles(feed);
  const feedLoading = feed.status === 'loading';
  const extras = (feedLoading ? FEATURED : tiles)
    .filter((x) => inFilter(filter, x.kind))
    .map((x, i) => ({ ...x, delay: (175 + i * 42) + 'ms' }));
  const filters = FILTERS.map(({ label: f }) => { const a = f === filter; return { label: f, active: a, bg: a ? '#15161C' : '#FFFFFF', fg: a ? '#FFFFFF' : '#15161C', border: a ? '#15161C' : '#D6D8E4', pick: () => setState({ filter: f }) }; });
  // Post opened inside the folder (index into the current filtered list), or null for the grid.
  const [viewing, setViewing] = useState<number | null>(null);
  const lastOpened = useRef<string | null>(null);
  const viewerOpen = openId === 'extra' && viewing !== null && !!extras[viewing];
  const openPost = (i: number) => { lastOpened.current = extras[i]?.key ?? null; setViewing(i); };
  const closePost = () => {
    setViewing(null);
    // Return keyboard focus to the tile of the post that was open.
    const key = lastOpened.current;
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-ig-key="${CSS.escape(key || '')}"] .ig-open`)?.focus());
  };
  // Leaving the folder or changing the filter returns to the grid.
  useEffect(() => { setViewing(null); }, [openId, filter]);
  const { time, date, shortDate } = formatIST(now);
  const experience = EXPERIENCE.map((e, i) => ({ ...e, delay: (490 + i * 63) + 'ms', dot: i === 0 ? accent : '#9A9CB0', halo: i === 0 ? 'rgba(0,89,255,0.2)' : 'transparent' }));

  // Seasonal wallpaper (lib/season.ts) picked from the month in India; the old presets stay as fallbacks.
  // Auto follows the month; picking one in Start → Season pins it (remembered in this browser).
  const [seasonChoice, setSeasonChoice] = useState<SeasonChoice>(loadSeasonChoice);
  const season = resolveSeason(seasonChoice);
  const autoSeason = currentSeason();
  const pickSeason = (c: SeasonChoice) => { setSeasonChoice(c); saveSeasonChoice(c); };
  const look = LOOKS[season];
  const wall = look?.wall || (WALLS as Record<string, string>)[wp] || WALLS.Dusk;
  const iconText = light ? '#15161C' : '#FFFFFF';
  const iconShadow = light ? 'none' : '0 1px 2px rgba(40,6,16,0.6), 0 2px 14px rgba(40,6,16,0.45)';
  const isAbout = openId === 'about';
  const isContact = openId === 'contact';
  const notExplorer = !isExplorer;
  const showWindow = !!openId;
  const noWindow = !openId;
  const winMax = (isExplorer || openId === 'extra') ? '100%' : '780px';
  const isExtra = openId === 'extra';
  const closeWin = () => close('50% 100%');
  const winOrigin = state.origin;
  const { minimized, maximized } = state;
  const winCustom: WinCustom = { ...parseOrigin(state.exitOrigin), toX: state.minTo.x, toY: state.minTo.y };
  /** Window placement: maximised fills the desktop area; minimised keeps its box out of the layout. */
  const winPlace = maximized
    ? { position: 'absolute' as const, inset: '12px', width: 'auto', maxWidth: 'none', zIndex: 4 }
    : minimized && state.minBox
      ? { position: 'absolute' as const, top: state.minBox.top + 'px', left: state.minBox.left + 'px', width: state.minBox.width + 'px', height: state.minBox.height + 'px', zIndex: 4 }
      : {};
  const maxLabel = maximized ? 'Restore window' : 'Maximise window';
  /** Double-clicking a title bar's empty space maximises or restores, as on a real desktop. */
  const onTitleDouble = (e: MouseEvent<HTMLElement>) => { if (!(e.target as HTMLElement).closest('button')) toggleMaximize(); };
  const openRoot = open('dzap');
  const proj = found || { name: '', role: '', date: '', kind: '', ink: '#34364A', tags: [] as string[], href: '#', page: '/work/dzap', desc: '' };
  const nextName = next.fullName || next.name;
  const nextProj = open(next.id);
  const prevName = prev.fullName || prev.name;
  const prevProj = open(prev.id);
  const noBack = back.length === 0;
  const noFwd = fwd.length === 0;
  const backOp = back.length ? '1' : '0.35';
  const fwdOp = fwd.length ? '1' : '0.35';
  const goBack = () => {
    const s = st.current; const b = s.back; if (!b.length) return;
    const p = b[b.length - 1];
    setState({ openId: p, back: b.slice(0, -1), fwd: [s.openId as string].concat(s.fwd), minimized: false, anim: (isProj(p) && isProj(s.openId)) ? s.anim : s.anim + 1, swap: s.swap + 1 });
  };
  const goFwd = () => {
    const s = st.current; const f = s.fwd; if (!f.length) return;
    const nx = f[0];
    setState({ openId: nx, fwd: f.slice(1), back: s.back.concat([s.openId as string]), minimized: false, anim: (isProj(nx) && isProj(s.openId)) ? s.anim : s.anim + 1, swap: s.swap + 1 });
  };
  const startOpen = state.startOpen;
  const startBg = startOpen ? 'rgba(255,255,255,0.16)' : 'transparent';
  const toggleStart = () => { setSearchOpen(false); setState({ startOpen: !st.current.startOpen }); };
  const tools = TOOLS;

  // On narrow screens the folder's tab strip scrolls sideways: keep the open project's tab in view.
  // Jump instantly when the folder opens; glide when switching between projects inside it.
  const folderTabs = useRef<HTMLDivElement | null>(null);
  const prevOpen = useRef<string | null>(null);
  const folderInd = useTabIndicator(folderTabs, openId);
  const deskArea = useRef<HTMLDivElement | null>(null);
  // The open window's element. While one window animates out and the next comes in, both are on the page, and the
  // outgoing one unmounts last: a plain ref would be reset to null then, even though the new window is open. So
  // the ref only clears when the element it holds has actually left the page.
  const winEl = useRef<HTMLElement | null>(null);
  const setWinEl = (el: HTMLElement | null) => {
    if (el) winEl.current = el;
    else if (winEl.current && !winEl.current.isConnected) winEl.current = null;
  };
  const winNode = () => winEl.current;
  const folderBody = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const from = prevOpen.current;
    scrollTabIntoView(folderTabs.current, isProj(from));
    // Switching projects inside the folder (tabs, side list, Previous/Next, Back/Forward) shows the new
    // project from its top: on wide screens the folder body scrolls itself; on narrow ones the desktop does.
    if (isProj(from) && isProj(openId) && from !== openId) {
      const body = folderBody.current;
      if (body && body.scrollHeight > body.clientHeight) body.scrollTop = 0;
      const area = deskArea.current, win = winNode();
      if (area && win) {
        const offset = win.getBoundingClientRect().top - area.getBoundingClientRect().top;
        if (offset < 0) area.scrollTop += offset - 16;
      }
    }
    prevOpen.current = openId;
  }, [openId]);

  // Switching what a window shows (e.g. project to project) slides the new content in. A layout effect, so the
  // content never paints in place first.
  const swapEl = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const el = swapEl.current;
    if (!el || prefersReducedMotion()) return;
    const a = animate(el, { opacity: [0, 1], x: [18, 0], filter: ['blur(4px)', 'blur(0px)'] }, SPRING.swap);
    return () => a.stop();
  }, [state.swap]);

  // The widget column scrolls on short screens: fade whichever edge has more content beyond it, so it's clear there's
  // more to see (Desktop.css .more-above / .more-below). Re-checked on scroll and whenever its size changes.
  const widgetsEl = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = widgetsEl.current;
    if (!el) return;
    const update = () => {
      el.classList.toggle('more-above', el.scrollTop > 2);
      el.classList.toggle('more-below', el.scrollTop + el.clientHeight < el.scrollHeight - 2);
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    [...el.children].forEach((c) => ro.observe(c));
    return () => { el.removeEventListener('scroll', update); ro.disconnect(); };
  }, []);

  // The Start menu closes on Escape or a click/tap anywhere outside it, like the real thing.
  const startBtn = useRef<HTMLButtonElement | null>(null);
  const startPanel = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!state.startOpen) return;
    const closeStart = () => { st.current = { ...st.current, startOpen: false }; setStateRaw(st.current); };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      closeStart();
      startBtn.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (startPanel.current?.contains(t) || startBtn.current?.contains(t)) return;
      closeStart();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [state.startOpen]);

  // ---- Taskbar search ----
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const searchInput = useRef<HTMLInputElement | null>(null);
  const q = query.trim().toLowerCase();
  const results = q ? icons
    .map((it) => {
      const entry = SEARCH_INDEX[it.id];
      const name = it.label.toLowerCase();
      const full = (entry.title || '').toLowerCase();
      // Rank: name starts with query > name contains it > any other detail contains it.
      const rank = name.startsWith(q) || full.startsWith(q) ? 0
        : name.includes(q) || full.includes(q) ? 1
        : q.length >= 2 && entry.keywords.some((k) => k.toLowerCase().includes(q)) ? 2 : -1;
      return { ...it, rank, meta: entry.meta, title: entry.title || it.label };
    })
    .filter((r) => r.rank >= 0)
    .sort((a, b) => a.rank - b.rank) : [];
  const showResults = searchOpen && q.length > 0;
  /** The taskbar search rests as an icon and widens into the full bar while focused or holding a query. */
  const searchExpanded = searchOpen || query.length > 0;
  const activeResult = results[Math.min(activeIdx, results.length - 1)];
  const openResult = (id: string) => {
    nav(id, '50% 100%');
    setQuery('');
    setSearchOpen(false);
    searchInput.current?.blur();
  };
  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && results.length) { e.preventDefault(); setActiveIdx((i) => (i + 1) % results.length); }
    else if (e.key === 'ArrowUp' && results.length) { e.preventDefault(); setActiveIdx((i) => (i - 1 + results.length) % results.length); }
    else if (e.key === 'Enter' && activeResult) { e.preventDefault(); openResult(activeResult.id); }
    // Escape clears the query first (the bar stays open for a new search); on an empty bar it closes it.
    else if (e.key === 'Escape') {
      if (query) setQuery('');
      else { setSearchOpen(false); e.currentTarget.blur(); }
    }
  };

  return (
    <div className="page-desktop grain desk-screen" data-season={season} style={{ position: "relative", display: "flex", flexDirection: "column", fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", color: "#15161C", background: wall, overflow: "hidden" }}>
      <SeasonFx fx={look?.fx ?? null} />
      <div ref={deskArea} className={"desk-area" + (maximized && !minimized ? " desk-max" : "")} style={{ position: "relative", flex: "1 1 auto", display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "28px", padding: "28px 28px 32px", boxSizing: "border-box" }}>
        <nav aria-label="Desktop" className="desk-icons" inert={maximized && !minimized} style={{ flex: "0 0 216px", maxWidth: "100%", display: "flex", flexWrap: "wrap", alignContent: "flex-start", gap: "8px" }}>
          {icons.map((item, i) => (
            <Fragment key={i}>
              <button type="button" className="a-pop wiggle" onClick={item.open} aria-label={`Open ${item.label}`} style={{ "--d": item.delay, width: "100px", minHeight: "104px", padding: "10px 6px 8px", borderRadius: "10px", border: `1px solid ${item.ring}`, background: item.bg, color: iconText, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                {item.isFolder && (
                  <>
                    <HoverFolder color={item.color} color2={item.color2} />
                  </>
                )}
                {item.isFile && (
                  <>
                    <HoverDoc color={item.color} />
                  </>
                )}
                <span style={{ fontSize: "13px", fontWeight: "600", lineHeight: "1.25", textAlign: "center", padding: "3px 9px", borderRadius: "999px", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)", textShadow: iconShadow }}>{item.label}</span>
              </button>
            </Fragment>
          ))}
        </nav>
        <main className="desk-main" style={{ flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", justifyContent: "center" }}>
          <AnimatePresence mode="popLayout" custom={winCustom}>
          {(noWindow || minimized) && (
              <motion.div key="hello" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12, transition: EXIT }} transition={SPRING.soft} className="float desk-hello" style={{ marginTop: "120px", textAlign: "center", color: iconText, display: "flex", flexDirection: "column", gap: "10px", alignItems: "center" }}>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "40px", fontWeight: "600", letterSpacing: "-0.02em", textShadow: iconShadow }}>Aditya Aurodipta</span>
                <span style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontStyle: "italic", fontWeight: "400", fontSize: "28px", lineHeight: "1.2", letterSpacing: "-0.01em", textShadow: iconShadow }}>A little desktop. A lot of design</span>
              </motion.div>
          )}
          {showWindow && (
              <motion.section key={'win-' + state.anim} ref={setWinEl} aria-label={winTitle} className={"glass win" + (maximized ? " is-max" : "")} inert={minimized} aria-hidden={minimized || undefined} custom={winCustom} variants={WIN} initial="hidden" animate={minimized ? 'minimized' : 'shown'} exit="gone" layout layoutDependency={maximized} transition={{ layout: SPRING.window }} style={{ transformOrigin: winOrigin, width: "100%", maxWidth: winMax, ...winPlace, borderRadius: "20px", overflow: "hidden", background: "linear-gradient(145deg, rgba(255,255,255,0.78), rgba(255,255,255,0.6))" }}>
                {notExplorer && (
                  <>
                    <div onDoubleClick={onTitleDouble} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "0 0 0 16px", height: "44px", background: "rgba(255,255,255,0.2)", borderBottom: "1px solid rgba(255,255,255,0.4)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: "0" }}>
                        <span aria-hidden="true" style={{ width: "14px", height: "12px", borderRadius: "3px", background: winColor }} />
                        <span style={{ fontSize: "13px", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{winTitle}</span>
                      </div>
                      <div style={{ display: "flex", height: "100%" }}>
                        <button type="button" aria-label="Minimise window" onClick={minimize} style={{ width: "46px", height: "44px", border: "0", background: "transparent", cursor: "pointer", color: "#15161C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                            <path d="M1 6h10" stroke="currentColor" strokeWidth="1.3" />
                          </svg>
                        </button>
                        <button type="button" aria-label={maxLabel} title={maxLabel} onClick={toggleMaximize} style={{ width: "46px", height: "44px", border: "0", background: "transparent", cursor: "pointer", color: "#15161C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <MaxIcon restore={maximized} />
                        </button>
                        <button type="button" aria-label="Close window" onClick={closeWin} style={{ width: "46px", height: "44px", border: "0", background: "transparent", cursor: "pointer", color: "#15161C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                            <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.3" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </>
                )}
                {isExplorer && (
                  <>
                    <div onDoubleClick={onTitleDouble} style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "8px", height: "44px", paddingLeft: "8px", background: "rgba(255,255,255,0.14)" }}>
                      <div ref={folderTabs} role="tablist" aria-label="Open folders" className="ex-tabs tab-row" style={{ display: "flex", alignItems: "flex-end", gap: "2px", minWidth: "0", height: "100%", overflow: "hidden" }}>
                        <span ref={folderInd} aria-hidden="true" className="tab-ind" style={{ borderRadius: "8px 8px 0 0", background: "rgba(255,255,255,0.55)" }} />
                        {tabs.map((tab, i) => (
                          <Fragment key={i}>
                            <button type="button" role="tab" className="press" aria-selected={tab.active} onClick={tab.open} style={{ display: "flex", alignItems: "center", gap: "8px", height: "36px", padding: "0 14px", border: "0", borderRadius: "8px 8px 0 0", background: "transparent", color: "#15161C", fontSize: "13px", fontWeight: tab.weight, cursor: "pointer", whiteSpace: "nowrap", maxWidth: "160px", flexShrink: "0" }}>
                              <FolderIcon color={tab.color} color2={tab.color2} open={tab.active} />
                              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{tab.label}</span>
                            </button>
                          </Fragment>
                        ))}
                      </div>
                      <div style={{ display: "flex", height: "100%" }}>
                        <button type="button" aria-label="Minimise window" onClick={minimize} style={{ width: "46px", height: "44px", border: "0", background: "transparent", cursor: "pointer", color: "#15161C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                            <path d="M1 6h10" stroke="currentColor" strokeWidth="1.3" />
                          </svg>
                        </button>
                        <button type="button" aria-label={maxLabel} title={maxLabel} onClick={toggleMaximize} style={{ width: "46px", height: "44px", border: "0", background: "transparent", cursor: "pointer", color: "#15161C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <MaxIcon restore={maximized} />
                        </button>
                        <button type="button" aria-label="Close window" onClick={closeWin} style={{ width: "46px", height: "44px", border: "0", background: "transparent", cursor: "pointer", color: "#15161C", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                            <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.3" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 6px", padding: "8px 12px", background: "rgba(255,255,255,0.3)", borderBottom: "1px solid rgba(255,255,255,0.4)" }}>
                      <button type="button" aria-label="Back" onClick={goBack} disabled={noBack} style={{ width: "36px", height: "36px", border: "0", borderRadius: "6px", background: "transparent", color: "#15161C", opacity: backOp, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M19 12H5M11 6l-6 6 6 6" />
                        </svg>
                      </button>
                      <button type="button" aria-label="Forward" onClick={goFwd} disabled={noFwd} style={{ width: "36px", height: "36px", border: "0", borderRadius: "6px", background: "transparent", color: "#15161C", opacity: fwdOp, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </button>
                      <div style={{ flex: "1 1 260px", minWidth: "0", display: "flex", alignItems: "center", gap: "4px", height: "36px", padding: "0 12px", borderRadius: "999px", background: "rgba(255,255,255,0.55)", border: "1px solid rgba(255,255,255,0.7)", fontSize: "13px", color: "#34364A", overflow: "hidden", whiteSpace: "nowrap" }}>
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34364A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="12" rx="2" />
                          <path d="M8 20h8M12 16v4" />
                        </svg>
                        <span style={{ padding: "0 4px" }}>This PC</span>
                        <span aria-hidden="true" style={{ color: "#8A8DA3" }}>›</span>
                        <span style={{ padding: "0 6px" }}>Projects</span>
                        <span aria-hidden="true" style={{ color: "#8A8DA3" }}>›</span>
                        <Morph style={{ padding: "0 6px", fontWeight: "600", color: "#15161C" }}>{proj.name}</Morph>
                      </div>
                    </div>
                  </>
                )}
                {isAbout && (
                  <>
                    <div className="win-body about-body" style={{ padding: "clamp(28px, 4vw, 48px)", display: "flex", flexDirection: "column", gap: "24px" }}>
                      <div className="a-up" style={{ "--d": "210ms", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "18px" }}>
                        <img src="/assets/avatar.jpg" alt="Aditya Aurodipta" width="84" height="84" style={{ width: "84px", height: "84px", borderRadius: "50%", flexShrink: "0", objectFit: "cover", display: "block" }} />
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "22px", fontWeight: "600" }}>Aditya Aurodipta</span>
                          <span style={{ fontSize: "15px", color: "#4A4C5C" }}>Product Designer & Design Lead · Odisha, India</span>
                        </div>
                      </div>
                      <h1 className="a-up" style={{ "--d": "273ms", margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontWeight: "600", fontSize: "clamp(34px, 4vw, 52px)", lineHeight: "1", letterSpacing: "-0.035em" }}>
                        I untangle{" "}
                        <span style={{ color: accent }}>complex</span>
                        {" "}products.
                      </h1>
                      <p className="a-up" style={{ "--d": "336ms", margin: "0", fontSize: "17px", lineHeight: "1.65", color: "#34364A" }}>I’m a product designer with 3+ years in DeFi, Web3 developer tools and SaaS. Most recently, I led product design at DZap, turning multi-step, cross-chain transactions into flows anyone can follow.</p>
                      <p className="a-up" style={{ "--d": "367ms", margin: "0", fontSize: "17px", lineHeight: "1.65", color: "#34364A" }}>I work across UX strategy, interaction design and visual craft, and I build design systems that scale.</p>
                      <p className="a-up" style={{ "--d": "399ms", margin: "0", fontSize: "17px", lineHeight: "1.65", color: "#34364A" }}>I studied Biotechnology (B.Tech, GIET University). That systematic way of thinking still shapes how I break problems down.</p>
                      <div className="a-up" style={{ "--d": "462ms", display: "flex", flexWrap: "wrap", gap: "10px", paddingTop: "4px" }}>
                        <button data-magnetic type="button" className="press" onClick={openRoot} style={{ minHeight: "46px", padding: "0 22px", borderRadius: "8px", border: "0", background: accent, color: "#FFFFFF", fontSize: "15px", fontWeight: "600", cursor: "pointer" }}>See my work</button>
                        <a data-magnetic href="https://calendly.com/workwith-adiiityaa/30min" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", minHeight: "46px", padding: "0 22px", boxSizing: "border-box", borderRadius: "8px", border: "1px solid #C9CBD9", background: "#FFFFFF", color: "#15161C", fontSize: "15px", fontWeight: "600", textDecoration: "none" }}>Book a 30-min call</a>
                      </div>
                    </div>
                  </>
                )}
                {isExplorer && (
                  <>
                    <div ref={folderBody} className="win-body" style={{ display: "flex", flexWrap: "wrap", background: "transparent" }}>
                      <nav aria-label="Projects" className="ex-nav" style={{ flex: "0 1 200px", maxWidth: "100%", padding: "14px 10px", boxSizing: "border-box", borderRight: "1px solid rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.16)" }}>
                        {/* Stays in view while a long project scrolls in the folder body. */}
                        <div style={{ position: "sticky", top: "14px", display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={{ fontSize: "11px", fontWeight: "600", letterSpacing: "0.06em", color: "#4A4C5C", padding: "4px 10px 8px" }}>PROJECTS</span>
                        {navTree.map((n, i) => (
                          <Fragment key={i}>
                            <button type="button" className="a-left wiggle" onClick={n.open} aria-current={n.current} style={{ "--d": n.delay, transition: "background-color 140ms ease", display: "flex", alignItems: "center", gap: "10px", minHeight: "40px", padding: "0 10px", border: "0", borderRadius: "6px", background: n.bg, color: "#15161C", fontSize: "14px", fontWeight: n.weight, textAlign: "left", cursor: "pointer" }}>
                              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
                                <path d="M3 10a4 4 0 0 1 4-4h12l4 4h18a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill={n.color2} />
                                <path d="M3 17a3 3 0 0 1 3-3h36a3 3 0 0 1 3 3v19a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill={n.color} />
                              </svg>
                              <span style={{ minWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.label}</span>
                            </button>
                          </Fragment>
                        ))}
                        </div>
                      </nav>
                      <article ref={swapEl} style={{ flex: "999 1 380px", minWidth: "0", padding: "clamp(20px, 3vw, 32px)", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "22px" }}>
                        {COVERS[openId as string] ? (
                          <img className="a-up" src={COVERS[openId as string]} alt={proj.name + ' cover'} width="1920" height="1440" style={{ "--d": "175ms", display: "block", width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "12px", background: "#E9EAF2" }} />
                        ) : null}
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px" }}>
                            <span style={{ fontSize: "13px", fontWeight: "600", color: proj.ink, letterSpacing: "0.04em", textTransform: "uppercase" }}>{proj.kind}</span>
                            {"closed" in proj && proj.closed && <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: "700", letterSpacing: "0.04em", textTransform: "uppercase", color: "#4A4C5C", background: "#FFFFFF", border: "1px solid #DCDDE8", borderRadius: "999px", padding: "3px 9px" }}><span aria-hidden="true" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#9A9CB0" }} />No longer operating</span>}
                          </div>
                          <Morph as="h2" style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(30px, 3.4vw, 42px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.025em" }}>{proj.name}</Morph>
                          <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.65", color: "#34364A", maxWidth: "640px" }}>{proj.desc}</p>
                          {"closed" in proj && proj.closed && <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.5", color: "#4A4C5C" }}>BuildBear Labs shut down in 2026. This case study is based on my work there and the company’s public posts.</p>}
                        </div>
                        <div className="a-up" style={{ "--d": "315ms", display: "grid", gridTemplateColumns: balancedColumns(3, 160, 1), gap: "1px", background: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.6)", borderRadius: "14px", overflow: "hidden" }}>
                          <div style={{ background: "rgba(255,255,255,0.42)", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "4px" }}>
                            <span style={{ fontSize: "12px", color: "#4A4C5C" }}>Role</span>
                            <span style={{ fontSize: "15px", fontWeight: "600" }}>{proj.role}</span>
                          </div>
                          <div style={{ background: "rgba(255,255,255,0.42)", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "4px" }}>
                            <span style={{ fontSize: "12px", color: "#4A4C5C" }}>Timeline</span>
                            <span style={{ fontSize: "15px", fontWeight: "600" }}>{proj.date}</span>
                          </div>
                          <div style={{ background: "rgba(255,255,255,0.42)", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "4px" }}>
                            <span style={{ fontSize: "12px", color: "#4A4C5C" }}>Type</span>
                            <span style={{ fontSize: "15px", fontWeight: "600" }}>{proj.kind}</span>
                          </div>
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                          {proj.tags.map((t, i) => (
                            <Fragment key={i}>
                              <span style={{ fontSize: "13px", fontWeight: "500", padding: "6px 12px", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.75)", background: "rgba(255,255,255,0.55)", color: "#34364A" }}>{t}</span>
                            </Fragment>
                          ))}
                        </div>
                        <div className="ex-actions" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", paddingTop: "6px" }}>
                          <Link data-magnetic to={proj.page} className="press ex-read" style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "46px", padding: "0 22px", boxSizing: "border-box", borderRadius: "8px", background: accent, color: "#FFFFFF", fontSize: "15px", fontWeight: "600", textDecoration: "none" }}>
                            Read the full case study{" "}
                            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M7 17 17 7M9 7h8v8" />
                            </svg>
                          </Link>
                          <div className="ex-steps" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                            <button type="button" className="press" onClick={prevProj} style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.75)", background: "rgba(255,255,255,0.5)", color: "#15161C", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>
                              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 12H5M11 6l-6 6 6 6" />
                              </svg>
                              {/* the name is its own flex item in the design render, so the 8px gap follows "Previous:" */}
                              Previous: <span className="ex-step-name">{prevName}</span>
                            </button>
                            <button type="button" className="press" onClick={nextProj} style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.75)", background: "rgba(255,255,255,0.5)", color: "#15161C", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>
                              Next: <span className="ex-step-name">{nextName}</span>{" "}
                              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 12h14M13 6l6 6-6 6" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </article>
                    </div>
                  </>
                )}
                {isExtra && (
                  <>
                    <div className="win-body" style={{ padding: "clamp(24px, 3.4vw, 40px)", display: "flex", flexDirection: "column", gap: "24px", background: "transparent" }}>
                      <div className="a-up" style={{ "--d": "175ms", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "16px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "560px" }}>
                          <span style={{ fontSize: "13px", fontWeight: "600", letterSpacing: "0.04em", textTransform: "uppercase", color: "#B8336A" }}>Off the clock</span>
                          <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(30px, 3.4vw, 42px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.025em" }}>What else I do</h2>
                          <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#34364A" }}>Motion pieces, visuals and creative experiments I share on Instagram.</p>
                        </div>
                        <a href="https://www.instagram.com/theidlewireframer/" target="_blank" rel="noopener noreferrer" className="press" style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px", padding: "0 18px", boxSizing: "border-box", borderRadius: "8px", background: "#15161C", color: "#FFFFFF", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>
                          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="5" />
                            <circle cx="12" cy="12" r="4" />
                            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                          </svg>
                          @theidlewireframer
                        </a>
                      </div>
                      {viewerOpen ? (
                        <IgViewer posts={extras} index={viewing as number} onIndex={(i) => { lastOpened.current = extras[i]?.key ?? null; setViewing(i); }} onClose={closePost} />
                      ) : (
                      <>
                      <div role="group" aria-label="Filter" className="a-up ig-filters" style={{ "--d": "245ms", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {filters.map((f, i) => (
                          <Fragment key={i}>
                            <button type="button" className="press" onClick={f.pick} aria-pressed={f.active} style={{ minHeight: "36px", padding: "0 16px", borderRadius: "999px", border: `1px solid ${f.border}`, background: f.bg, color: f.fg, fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>{f.label}</button>
                          </Fragment>
                        ))}
                      </div>
                      <div aria-busy={feedLoading} className="ig-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "14px" }}>
                        {feedLoading && Array.from({ length: POST_LIMIT }, (_, i) => (
                          <div key={'sk' + i} aria-hidden="true" className="ig-skeleton" style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "6px" }}>
                            <div className="ph" style={{ aspectRatio: "4 / 5", borderRadius: "8px" }} />
                            <span style={{ height: "16px", width: "60%", borderRadius: "4px", background: "rgba(255,255,255,0.5)" }} />
                          </div>
                        ))}
                        {extras.map((x, i) => (
                          <div key={x.key} data-ig-key={x.key} style={{ display: "contents" }}>
                            <IgTile kind={x.kind} label={x.label} delay={x.delay} image={x.image} alt={x.alt} slides={x.slides} onOpen={() => openPost(i)} />
                          </div>
                        ))}
                      </div>
                      </>
                      )}
                    </div>
                  </>
                )}
                {isContact && (
                  <>
                    <div className="win-body" style={{ padding: "clamp(28px, 4vw, 48px)", display: "flex", flexDirection: "column", gap: "22px" }}>
                      <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontWeight: "600", fontSize: "clamp(32px, 4vw, 48px)", lineHeight: "1.05", letterSpacing: "-0.03em" }}>
                        Bring the complexity. I’ll bring the{" "}
                        <span className="hl" style={{ color: accent }}>clarity</span>
                        .
                      </h2>
                      <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#34364A" }}>Starting a project or need a design consult? Send an email or grab 30 minutes on my calendar.</p>
                      <div style={{ display: "flex", flexDirection: "column", border: "1px solid rgba(255,255,255,0.6)", borderRadius: "16px", overflow: "hidden", background: "rgba(255,255,255,0.42)" }}>
                        <a href="mailto:workwith.adiiityaa@gmail.com" style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "16px 18px", minHeight: "52px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderBottom: "1px solid #E3E4EE", flexWrap: "wrap", transition: "background-color 140ms ease, padding 245ms cubic-bezier(.34,1.56,.64,1)" }} className="cr">
                          <span style={{ fontWeight: "600" }}>Email</span>
                          <span style={{ color: "#34364A" }}>workwith.adiiityaa@gmail.com</span>
                        </a>
                        <a href="https://calendly.com/workwith-adiiityaa/30min" target="_blank" rel="noopener noreferrer" style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "16px 18px", minHeight: "52px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderBottom: "1px solid #E3E4EE", flexWrap: "wrap", transition: "background-color 140ms ease, padding 245ms cubic-bezier(.34,1.56,.64,1)" }} className="cr">
                          <span style={{ fontWeight: "600" }}>Calendly</span>
                          <span style={{ color: "#34364A" }}>30-min intro call ↗</span>
                        </a>
                        <a href="https://www.linkedin.com/in/adityaaurodipta" target="_blank" rel="noopener noreferrer" style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "16px 18px", minHeight: "52px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderBottom: "1px solid #E3E4EE", flexWrap: "wrap", transition: "background-color 140ms ease, padding 245ms cubic-bezier(.34,1.56,.64,1)" }} className="cr">
                          <span style={{ fontWeight: "600" }}>LinkedIn</span>
                          <span style={{ color: "#34364A" }}>/in/adityaaurodipta ↗</span>
                        </a>
                        <a href="https://x.com/onchainadi" target="_blank" rel="noopener noreferrer" style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "16px 18px", minHeight: "52px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderBottom: "1px solid #E3E4EE", flexWrap: "wrap", transition: "background-color 140ms ease, padding 245ms cubic-bezier(.34,1.56,.64,1)" }} className="cr">
                          <span style={{ fontWeight: "600" }}>X</span>
                          <span style={{ color: "#34364A" }}>@onchainadi ↗</span>
                        </a>
                        <a href="https://www.instagram.com/theidlewireframer/" target="_blank" rel="noopener noreferrer" className="cr" style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "16px 18px", minHeight: "52px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderBottom: "1px solid #E3E4EE", flexWrap: "wrap", transition: "background-color 140ms ease, padding 245ms cubic-bezier(.34,1.56,.64,1)" }}>
                          <span style={{ fontWeight: "600" }}>Instagram</span>
                          <span style={{ color: "#34364A" }}>@theidlewireframer ↗</span>
                        </a>
                        <a href="https://www.behance.net/adityaaurodipta" target="_blank" rel="noopener noreferrer" className="cr" style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "16px 18px", minHeight: "52px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", flexWrap: "wrap", transition: "background-color 140ms ease, padding 245ms cubic-bezier(.34,1.56,.64,1)" }}>
                          <span style={{ fontWeight: "600" }}>Behance</span>
                          <span style={{ color: "#34364A" }}>/adityaaurodipta ↗</span>
                        </a>
                      </div>
                    </div>
                  </>
                )}
              </motion.section>
          )}
              {showWindow && !minimized && !maximized && (isAbout || isContact) && (
                <motion.div key={'hint-' + state.anim} className="desk-hint" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.soft, delay: 0.42 } }} exit={{ opacity: 0, transition: EXIT }} style={{ width: "100%", maxWidth: winMax, margin: "0", padding: "0 6px", boxSizing: "border-box", fontSize: "15px", fontWeight: "500", color: iconText, textShadow: iconShadow }}>
                  Pick a folder, explore my work!
                </motion.div>
              )}
          </AnimatePresence>
        </main>
        <aside ref={widgetsEl} aria-label="Widgets" className="desk-widgets" inert={maximized && !minimized} style={{ flex: "1 1 300px", maxWidth: "340px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="a-right lift glass" style={{ "--d": "259ms", padding: "20px 22px", borderRadius: "22px", background: "linear-gradient(145deg, rgba(255,255,255,0.78), rgba(255,255,255,0.6))", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "12px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <ClockTime style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "44px", fontWeight: "600", letterSpacing: "-0.03em", lineHeight: "1" }} />
              <span style={{ fontSize: "14px", color: "#34364A" }}>{date}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px", textAlign: "right" }}>
              <span style={{ fontSize: "14px", fontWeight: "600" }}>Odisha, India</span>
              <span style={{ fontSize: "13px", color: "#4A4C5C" }}>IST · UTC+5:30</span>
            </div>
          </div>
          <div className="a-right lift glass" style={{ "--d": "343ms", padding: "20px 22px", borderRadius: "22px", background: "linear-gradient(145deg, rgba(255,255,255,0.78), rgba(255,255,255,0.6))", display: "flex", flexDirection: "column", gap: "14px", opacity: "1" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "14px", fontWeight: "700" }}>Experience</span>
              <span style={{ fontSize: "12px", fontWeight: "600", color: "#34364A", padding: "4px 8px", borderRadius: "6px", background: "#ECEDF5" }}>3+ yrs</span>
            </div>
            <ol style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
              {experience.map((e, i) => (
                <Fragment key={i}>
                  <li className="a-left" style={{ "--d": e.delay, display: "flex", gap: "12px" }}>
                    <span aria-hidden="true" style={{ width: "10px", height: "10px", marginTop: "5px", borderRadius: "50%", flexShrink: "0", background: e.dot, boxShadow: `0 0 0 3px ${e.halo}` }} />
                    <div style={{ display: "flex", flexDirection: "column", gap: "1px", minWidth: "0" }}>
                      <span style={{ fontSize: "14px", fontWeight: "600" }}>{e.role}</span>
                      <span style={{ fontSize: "13px", color: "#34364A" }}>{e.co}</span>
                      <span style={{ fontSize: "12px", color: "#4A4C5C" }}>{e.dates}</span>
                    </div>
                  </li>
                </Fragment>
              ))}
            </ol>
          </div>
          <div className="a-right lift glass" style={{ "--d": "427ms", padding: "20px 22px", borderRadius: "22px", background: "linear-gradient(145deg, rgba(255,255,255,0.78), rgba(255,255,255,0.6))", display: "flex", flexDirection: "column", gap: "14px" }}>
            <span style={{ fontSize: "14px", fontWeight: "700" }}>Tools</span>
            {tools.map((tl, i) => (
              <Fragment key={i}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                    <span style={{ fontWeight: "600" }}>{tl.name}</span>
                    <span style={{ color: "#34364A" }}>{tl.pct}</span>
                  </div>
                  <div style={{ height: "6px", borderRadius: "999px", overflow: "hidden", backgroundColor: "#ffffff" }}>
                    <div className="a-grow" style={{ height: "100%", width: tl.pct, borderRadius: "999px", background: accent }} />
                  </div>
                </div>
              </Fragment>
            ))}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", paddingTop: "2px" }}>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Photoshop</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Jitter</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Illustrator</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Lightroom</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>DaVinci Resolve</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Claude</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>ChatGPT</span>
            </div>
          </div>
          <div className="a-right lift glass" style={{ "--d": "511ms", padding: "20px 22px", borderRadius: "22px", background: "linear-gradient(145deg, rgba(255,255,255,0.78), rgba(255,255,255,0.6))", display: "flex", flexDirection: "column", gap: "12px" }}>
            <span style={{ fontSize: "14px", fontWeight: "700" }}>Expertise</span>
            {/* Ordered the way a project flows: research → framing → structure → testing → craft. */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>User research</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Problem framing</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Information architecture</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Interaction design</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Usability testing</span>
              <span style={{ fontSize: "12px", fontWeight: "500", padding: "5px 10px", borderRadius: "6px", background: "#ECEDF5", color: "#34364A" }}>Design systems</span>
            </div>
          </div>
        </aside>
      </div>
      <AnimatePresence>
      {startOpen && (
          <motion.div key="start" role="dialog" aria-label="Start menu" data-no-reveal variants={POPUP_WRAP} initial="hidden" animate="shown" exit="gone" style={{ position: "absolute", left: "0", right: "0", bottom: "68px", display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: "5" }}>
            <motion.div ref={(el: HTMLDivElement | null) => { startPanel.current = el; if (el) aimOriginAt(el, startBtn.current); }} className="glass" variants={POPUP} style={{ pointerEvents: "auto", width: "min(600px, calc(100% - 24px))", borderRadius: "22px", background: "linear-gradient(145deg, rgba(255,255,255,0.82), rgba(255,255,255,0.64))", overflow: "hidden", zIndex: "5" }}>
              <div style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: "16px" }}>
                <span style={{ fontSize: "14px", fontWeight: "700" }}>Pinned</span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: "6px" }}>
                  {icons.map((s, i) => (
                    <Fragment key={i}>
                      <button type="button" className="a-up wiggle" onClick={s.openBar} style={{ "--d": s.delay, minHeight: "84px", padding: "10px 6px", border: "0", borderRadius: "8px", background: "transparent", color: "#15161C", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                        {s.isFolder ? (
                          <HoverFolder color={s.color} color2={s.color2} width={40} />
                        ) : (
                          <HoverDoc color={s.color} width={32} outlined />
                        )}
                        <span style={{ fontSize: "13px", fontWeight: "500", textAlign: "center" }}>{s.label}</span>
                      </button>
                    </Fragment>
                  ))}
                </div>
                <div role="group" aria-labelledby="season-label" style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "4px" }}>
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "12px" }}>
                    <span id="season-label" style={{ fontSize: "14px", fontWeight: "700" }}>Season</span>
                    <span style={{ fontSize: "12px", color: "#4A4C5C" }}>{seasonChoice === 'auto' ? `Auto · ${LOOKS[autoSeason].label} right now` : `${LOOKS[season].label} · picked by you`}</span>
                  </div>
                  {/* Six equal, labelled buttons filling the row: 6 across, then 3 × 2, then 2 × 3 on narrow screens. */}
                  <div style={{ display: "grid", gridTemplateColumns: balancedColumns(6, 76, 8), gap: "8px" }}>
                    {(['auto', 'autumn', 'summer', 'spring', 'rain', 'winter'] as SeasonChoice[]).map((sn) => {
                      const on = seasonChoice === sn;
                      const isAuto = sn === 'auto';
                      return (
                        <button key={sn} type="button" className="press season-btn" aria-pressed={on} title={isAuto ? 'Follow the month' : undefined} onClick={() => pickSeason(sn)} style={{ height: "64px", padding: "8px 4px", borderRadius: "12px", border: "0", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "5px", fontSize: "12px", fontWeight: "600", color: isAuto && on ? "#FFFFFF" : "#15161C", background: isAuto && on ? "#15161C" : on ? "#FFFFFF" : "rgba(255,255,255,0.6)", boxShadow: isAuto && on ? "none" : on ? "0 0 0 2px #15161C, 0 4px 12px rgba(21,22,28,0.12)" : "inset 0 0 0 1px rgba(21,22,28,0.1)" }}>
                          {isAuto ? <AutoIcon /> : <SeasonIcon season={sn as Season} />}
                          <span>{isAuto ? 'Auto' : LOOKS[sn as Season].label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              {/* Social links live here when the taskbar is too narrow to show them (see Desktop.css). */}
              <div className="start-socials" aria-label="Social links" role="group">
                {SOCIALS.map((x) => (
                  <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer" className="press" aria-label={x.label} title={x.label}>
                    <img src={x.icon} alt="" width="28" height="28" />
                  </a>
                ))}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "14px 28px", background: "rgba(255,255,255,0.18)", borderTop: "1px solid rgba(255,255,255,0.4)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span aria-hidden="true" style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#15161C", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk', sans-serif", fontSize: "13px", fontWeight: "700" }}>AA</span>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontSize: "14px", fontWeight: "600" }}>Aditya Aurodipta</span>
                    <span style={{ fontSize: "12px", color: "#4A4C5C" }}>Product Designer</span>
                  </div>
                </div>
                <a data-magnetic href="https://calendly.com/workwith-adiiityaa/30min" target="_blank" rel="noopener noreferrer" className="press" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 18px", boxSizing: "border-box", borderRadius: "8px", background: accent, color: "#FFFFFF", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>Book a call</a>
              </div>
            </motion.div>
          </motion.div>
      )}
      </AnimatePresence>
      <AnimatePresence>
      {showResults && (
        <motion.div key="search" data-no-reveal variants={POPUP_WRAP} initial="hidden" animate="shown" exit="gone" style={{ position: "absolute", left: "0", right: "0", bottom: "68px", display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: "5" }}>
          <motion.div ref={(el: HTMLDivElement | null) => { if (el) aimOriginAt(el, document.querySelector('.tb-search')); }} className="glass" variants={POPUP} style={{ pointerEvents: "auto", width: "min(480px, calc(100% - 24px))", borderRadius: "22px", background: "linear-gradient(145deg, rgba(255,255,255,0.82), rgba(255,255,255,0.64))", overflow: "hidden" }}>
            <div style={{ padding: "18px 14px 14px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontSize: "14px", fontWeight: "700", padding: "0 10px" }}>{results.length ? 'Results' : 'No results'}</span>
              {results.length > 0 ? (
                <ul id="taskbar-search-results" role="listbox" aria-label="Search results" className="sr-list">
                  {results.map((r) => {
                    const active = r.id === activeResult?.id;
                    return (
                      <li
                        key={r.id}
                        id={'search-opt-' + r.id}
                        role="option"
                        aria-selected={active}
                        className={'sr-opt' + (active ? ' is-active' : '')}
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseEnter={() => setActiveIdx(results.indexOf(r))}
                        onClick={() => openResult(r.id)}
                      >
                        {r.isFolder ? (
                          <svg width="28" height="24" viewBox="0 0 52 44" aria-hidden="true">
                            <path d="M2 7a5 5 0 0 1 5-5h13l5 5h20a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={r.color2} />
                            <path d="M2 15a3 3 0 0 1 3-3h42a3 3 0 0 1 3 3v22a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={r.color} />
                          </svg>
                        ) : (
                          <svg width="28" height="26" viewBox="0 0 44 48" aria-hidden="true">
                            <path d="M6 2h22l12 12v28a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#FFFFFF" stroke="#C9CBD9" strokeWidth="1.5" />
                            <path d="M28 2v12h12" fill="#D9DCEA" />
                            <path d="M10 22h20M10 28h24M10 34h16" stroke={r.color} strokeWidth="2.5" strokeLinecap="round" />
                          </svg>
                        )}
                        <span className="sr-text">
                          <span className="sr-name">{r.title}</span>
                          <span className="sr-meta">{r.meta}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p id="taskbar-search-results" role="status" className="sr-empty">Nothing matches “{query.trim()}”. Try a project name like DZap, or a topic like design systems.</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
      <footer className="a-bar taskbar" style={{ "--d": "70ms", position: "relative", zIndex: "6", borderLeft: "0", borderRight: "0", borderBottom: "0", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", minHeight: "60px", padding: "6px 14px", boxSizing: "border-box", background: "transparent", color: "#FFFFFF" }}>
        <div className="tb-location" style={{ flex: "1 1 160px", display: "flex", alignItems: "center", gap: "10px", fontSize: "13px" }}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: "1.25" }}>
            <span style={{ fontWeight: "600" }}>Odisha, India</span>
            <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "12px" }}>Available for projects</span>
          </div>
        </div>
        <div className="tb-center" style={{ flex: "0 1 auto", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "4px" }}>
          <button ref={startBtn} type="button" className="press tb-start" onClick={toggleStart} aria-label="Start" aria-expanded={startOpen} style={{ width: "44px", height: "44px", border: "0", borderRadius: "8px", background: startBg, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span aria-hidden="true" style={{ width: "26px", height: "26px", borderRadius: "7px", background: "#FFFFFF", color: "#15161C", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk', sans-serif", fontSize: "11px", fontWeight: "700" }}>AA</span>
          </button>
          <label className={"tb-search" + (searchExpanded ? " is-open" : "")} title={searchExpanded ? undefined : "Search Aditya’s work"} style={{ display: "flex", alignItems: "center", height: "36px", margin: "0 4px", borderRadius: "999px", fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Search projects</span>
            <input
              ref={searchInput}
              type="search"
              placeholder="Search Aditya’s work"
              role="combobox"
              aria-expanded={showResults}
              aria-controls="taskbar-search-results"
              aria-autocomplete="list"
              aria-activedescendant={showResults && activeResult ? 'search-opt-' + activeResult.id : undefined}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActiveIdx(0); setSearchOpen(true); }}
              onFocus={() => { setSearchOpen(true); if (st.current.startOpen) setState({ startOpen: false }); }}
              onBlur={() => setSearchOpen(false)}
              onKeyDown={onSearchKey}
              style={{ border: "0", outline: "none", background: "transparent", font: "inherit", color: "#FFFFFF" }}
            />
          </label>
          {icons.map((tb, i) => (
            <Fragment key={i}>
              <button type="button" className="press tb-app" data-win={tb.id} onClick={fromTaskbar(tb.id, tb.openBar)} aria-label={tb.label} title={tb.label} style={{ position: "relative", width: "44px", height: "44px", border: "0", borderRadius: "8px", background: tb.tbBg, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {tb.isFolder && (
                  <>
                    <svg width="28" height="24" viewBox="0 0 52 44" aria-hidden="true">
                      <path d="M2 7a5 5 0 0 1 5-5h13l5 5h20a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={tb.color2} />
                      <path d="M2 15a3 3 0 0 1 3-3h42a3 3 0 0 1 3 3v22a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={tb.color} />
                      <path d="M10 34h14" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </>
                )}
                {tb.isFile && (
                  <>
                    <svg width="24" height="26" viewBox="0 0 44 48" aria-hidden="true">
                      <path d="M6 2h22l12 12v28a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#FFFFFF" stroke="#C9CBD9" strokeWidth="1.5" />
                      <path d="M28 2v12h12" fill="#D9DCEA" />
                      <path d="M10 22h20M10 28h24M10 34h16" stroke={tb.color} strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </>
                )}
                <span aria-hidden="true" style={{ position: "absolute", bottom: "3px", left: "50%", transform: "translateX(-50%)", height: "3px", borderRadius: "999px", width: tb.barW, background: accent }} />
              </button>
            </Fragment>
          ))}
        </div>
        <div className="tb-right" style={{ flex: "1 1 160px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "2px", fontSize: "12px" }}>
          <a href="https://www.linkedin.com/in/adityaaurodipta" target="_blank" rel="noopener noreferrer" className="press tb-social" aria-label="LinkedIn" title="LinkedIn" style={{ width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "8px" }}>
            <img src="/assets/linkedin.svg" alt="" width="28" height="28" style={{ display: "block", width: "28px", height: "28px", borderRadius: "7px" }} />
          </a>
          <a href="https://www.instagram.com/theidlewireframer/" target="_blank" rel="noopener noreferrer" className="press tb-social" aria-label="Instagram" title="Instagram" style={{ width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "8px" }}>
            <img src="/assets/instagram.svg" alt="" width="28" height="28" style={{ display: "block", width: "28px", height: "28px", borderRadius: "7px" }} />
          </a>
          <a href="https://x.com/onchainadi" target="_blank" rel="noopener noreferrer" className="press tb-social" aria-label="X" title="X" style={{ width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "8px" }}>
            <img src="/assets/x.svg" alt="" width="28" height="28" style={{ display: "block", width: "28px", height: "28px", borderRadius: "7px" }} />
          </a>
          <a href="https://www.behance.net/adityaaurodipta" target="_blank" rel="noopener noreferrer" className="press tb-social" aria-label="Behance" title="Behance" style={{ width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "8px" }}>
            <img src="/assets/behance.svg" alt="" width="28" height="28" style={{ display: "block", width: "28px", height: "28px", borderRadius: "7px" }} />
          </a>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", lineHeight: "1.25", paddingLeft: "10px", fontSize: "12px" }}>
            <span>{time}</span>
            <span>{shortDate}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
