import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import MotionRoot from '../components/MotionRoot';
import { AnimatePresence, animate, motion } from 'motion/react';
import type { Variants } from 'motion/react';
import { EXIT, SPRING, prefersReducedMotion } from '../lib/motion';
import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { formatIST, useNow, useTitle } from '../lib/ist';
import { useInstagramFeed, POST_LIMIT } from '../lib/instagram';
import IgTile from '../components/IgTile';
import IgViewer from '../components/IgViewer';
import Morph from '../components/Morph';
import { FEATURED, FILTERS, folderTiles, inFilter } from '../data/whatElse';
import { COVERS } from '../data/covers';
import { HEADROOM_TAGS } from '../data/headroom';
import { LMS_TESTING } from '../data/lmsTesting';
import { reviewsFor, initials } from '../data/reviews';
import { loadCaseStudy, prefetchWhenIdle } from '../routes';
import { scrollTabIntoView } from '../lib/scrollTabIntoView';
import { balancedColumns } from '../lib/balancedGrid';
import SeasonFx from '../components/SeasonFx';
import { LOOKS, loadSeasonChoice, resolveSeason } from '../lib/season';
import './Mobile.css';

/** data-props default: accent = #0059FF */
const ACCENT = '#0059FF';

type Section = { title: string; body: string; cards: string[] };
type Project = {
  id: string; name: string; full: string; kind: string; color: string; color2: string; ink: string; soft: string;
  /** The company has shut down. */
  closed?: boolean;
  intro: string; meta: { k: string; v: string }[]; tags: string[]; sections: Section[];
  gallery: { label: string; src: string; poster?: string; alt: string }[]; takeaway: string;
  /** Design system boards, shown uncropped in their own block (LMS). */
  system?: { label: string; src: string; w: number; h: number; alt: string; boardTitle?: string }[];
};

// Verbatim from Mobile.dc.html renderVals().
const P: Project[] = [
{ id: 'dzap', name: 'DZap', full: 'DZap', kind: 'DeFi platform', color: '#82C70C', color2: '#6BA30A', ink: '#4E7807', soft: '#EEF7DD',
intro: 'I led product and marketing design at DZap, simplifying DeFi experiences and building the brand’s visual identity across the product, website and social channels.',
meta: [{ k: 'Industry', v: 'Crypto / DeFi / Web3' }, { k: 'Client', v: 'DZap' }, { k: 'Role', v: 'Product Design Lead' }, { k: 'Timeline', v: 'Jan 2025 – Jun 2026' }],
tags: ['DeFi', 'Product design', 'Design system', 'Brand & motion'],
sections: [
{ title: 'Product design', body: 'DZap packs a lot of powerful DeFi features into one product. My job was to make complex flows feel user-friendly and easy to follow, from single swaps to multi-step, cross-chain transactions.', cards: ['Batch Swaps', 'Ghost Mode', 'Unified Liquidity', 'DZap Agents', 'Cross-chain transactions'] },
{ title: 'Marketing & motion', body: 'Alongside the product, I created marketing creatives, motion graphics and animated visuals for the website, X and campaigns: landing page illustrations, product animations, partnership announcements and feature launches.', cards: [] }
],
gallery: [{ label: 'DZap Landing Page Walkthrough', src: '/media/dzap-landing-walkthrough.mp4', poster: '/media/dzap-landing-walkthrough.jpg', alt: 'DZap landing page walkthrough: the developer landing page from the hero through the Pathfinder engine section' }, { label: 'Feature launch animation', src: '/media/dzap-feature-launch-astralis.mp4', poster: '/media/dzap-feature-launch-astralis.jpg', alt: 'DZap feature launch animation: Astralis chain added to the Select Chain menu' }, { label: 'Campaign motion graphic', src: '/media/dzap-campaign-solana-earn.mp4', poster: '/media/dzap-campaign-solana-earn.jpg', alt: 'DZap campaign motion graphic: A new standard for earning on Solana' }, { label: 'Product showcase', src: '/media/dzap-product-showcase.webp', alt: 'DZap Trade screen: swap card with Pay and Receive token pickers' }],
takeaway: 'Product thinking, visual design and motion came together into one cohesive brand experience, from the swap screen to the launch tweet.', },
{ id: 'headroom', name: 'Headroom', full: 'Headroom', kind: 'Product concept', color: '#3D8A62', color2: '#2C6B4A', ink: '#2C6B4A', soft: '#E3F0E8',
intro: 'See how much room you have left. Headroom is a macOS notch widget for tracking AI budgets across Claude, ChatGPT and Perplexity, so you can check what’s left without leaving your work.',
meta: [{ k: 'Platform', v: 'macOS notch' }, { k: 'Project type', v: 'Product concept' }, { k: 'Role', v: 'Product Designer' }, { k: 'Date', v: 'December 2026' }],
tags: HEADROOM_TAGS,
sections: [
{ title: 'Problem statement', body: 'When you move between Claude, ChatGPT and Perplexity, it’s hard to know how many tokens you’ve used, how many are left, and which budget you’re looking at. How might we make each budget visible without interrupting the work?', cards: ['Leave what you’re doing', 'Find the right usage view', 'Work out what’s left'] },
{ title: 'Design process', body: 'Four steps guided the concept, from mapping the interruption to refining the widget.', cards: ['Map the check', 'Pick the essentials', 'Explore placement', 'Refine the states'] },
{ title: 'Research', body: 'An exploratory review of the usage-check task. These are design hypotheses, not findings from user interviews or usability testing.', cards: ['Find the right budget', 'Read what’s left', 'Keep limits separate'] },
{ title: 'Wireframes to UI', body: 'A floating panel compared all three budgets but took more screen space. A widget tucked under the notch kept the current budget one glance away, with mini meters to compare all three and one layout for every provider.', cards: ['Provider tabs', 'Tokens used', 'Progress and remaining'] },
{ title: 'Settings dialog', body: 'The controls behind the glance: manage token budgets, check usage sources, and see what changes in demo mode.', cards: ['General', 'Services', 'Sources', 'Account'] }
],
gallery: [{ label: 'Perplexity · 42% used', src: '/media/headroom-mac-perplexity-v2.jpg', alt: 'Headroom on a MacBook: the notch widget on the Perplexity tab, 416,000 of 1,000,000 tokens used' }, { label: 'Claude · 27% used', src: '/media/headroom-mac-claude-v2.jpg', alt: 'Headroom on a MacBook: the notch widget on the Claude tab, 2,053,201 of 7,500,000 tokens used' }, { label: 'ChatGPT · 62% used', src: '/media/headroom-mac-chatgpt-v2.jpg', alt: 'Headroom on a MacBook: the notch widget on the ChatGPT tab, 1,232,000 of 2,000,000 tokens used' }],
takeaway: 'See what’s left without losing your place.', },
{ id: 'buildbear', closed: true, name: 'BuildBear', full: 'BuildBear', kind: 'Web3 developer SaaS', color: '#54A9B3', color2: '#428D95', ink: '#37757C', soft: '#E7F3F4',
intro: 'BuildBear Labs was building “the GitHub of Web3”: production-grade testing environments where dApp teams could fork mainnet, test against real chain state and ship through CI/CD. As its product and marketing designer, I turned that deeply technical tooling into interfaces and stories developers could pick up quickly.',
meta: [{ k: 'Industry', v: 'Web3 developer tools' }, { k: 'Client', v: 'BuildBear Labs, Singapore' }, { k: 'Role', v: 'UI/UX & Marketing' }, { k: 'Timeline', v: 'Mar 2023 – Aug 2024' }],
tags: ['Web3 SaaS', 'Developer tools', 'Design system', 'Landing pages'],
sections: [
{ title: 'The product', body: 'Web3 teams were stuck with fragmented tools, unreliable public testnets and slow pipelines. BuildBear gave them persistent EVM sandboxes: fork mainnet or a testnet at an exact block, impersonate any account (contracts and whales included), and run tests in an isolated, customisable environment wired into CI/CD. Security researchers used the same sandboxes to replay known exploits and bug-bounty reports. At its peak it was trusted by teams like Consensys, Chainlink and Gelato, with 200k+ active sandboxes.', cards: ['Mainnet forking at any block', 'Account impersonation', 'Isolated EVM sandboxes', 'CI/CD for Web3'] },
{ title: 'Product design', body: 'BuildBear served developers working with technical Web3 tooling. I focused on simplifying those technical concepts and improving user journeys, so the product felt approachable without losing depth. I also planned and implemented the design system that kept it consistent.', cards: ['Simplified technical concepts', 'Clearer user journeys', 'Design system'] },
{ title: 'Marketing design', body: 'Beyond the product, I designed marketing creatives, campaign visuals, landing pages and product announcements for social and promotional campaigns. 2023–24 brought a steady run of moments to design for: the Builder’s Mile-High Symposium “Solidity Meets AI” at ETHDenver, partner integrations like SolidityScan, Ethereum upgrade explainers such as Dencun, and customer stories from developers and auditors.', cards: ['ETHDenver symposium campaign', 'Partner and integration launches', 'Ecosystem explainers', 'Customer stories'] }
],
gallery: [],
takeaway: 'Good UX thinking and strong visual design together can bridge the gap between a technical product and the people who use it.', },
{ id: 'lms', name: 'LMS', full: 'Learning Management System', kind: 'SaaS case study', color: '#F17848', color2: '#ED5114', ink: '#BF410F', soft: '#FDECE5',
intro: 'A UX case study for MyCaptain’s learning platform: bringing courses, projects, chats and live sessions into one web app, so mentees stop switching between tools to get work done.',
meta: [{ k: 'Client', v: 'MyCaptain' }, { k: 'Type', v: 'UX case study · SaaS' }, { k: 'Role', v: 'UX/UI Designer' }, { k: 'Date', v: '7 December 2022' }],
tags: ['SaaS', 'Research', 'Information architecture', 'UI'],
sections: [
{ title: 'The focus', body: 'The project centred on understanding user needs, identifying pain points in existing learning platforms, and designing intuitive solutions for three core areas.', cards: ['Course management', 'Content discovery', 'Student engagement'] },
{ title: 'Process', body: 'I worked through research, information architecture, wireframing and visual design to shape the product end to end.', cards: ['Research', 'Information architecture', 'Wireframing', 'Visual design'] }
],
gallery: [{ label: 'High-fidelity wireframes', src: '/media/lms-hifi-wireframes.png', alt: 'High-fidelity wireframes of the LMS: dashboard, personal messages, group chat and live session screens' }, { label: 'Case Study UI walkthrough', src: '/media/lms-ui-walkthrough.mp4', poster: '/media/lms-ui-walkthrough.jpg', alt: 'LMS UI walkthrough: signing in with a mobile number and OTP, then the dashboard with the course journey and to-do list' }],
system: [
  { label: 'Typography', src: '/media/lms-ds-typography.webp', w: 2000, h: 1920, alt: 'Typography: Poppins with a type scale from 61px down to 10px' },
  { label: 'Components', src: '/media/lms-ds-components.webp', w: 1152, h: 2000, alt: 'Components: buttons, navigation items, call controls, inputs and OTP fields' },
  { label: 'Color palette', src: '/media/lms-ds-colors.webp', w: 1189, h: 2000, alt: 'Color palette: Mandarin, ten shades from #FDF4F2 to #6B3520' },
  { label: 'Illustrations', boardTitle: 'Illustrations', src: '/media/lms-ds-illustrations.webp', w: 2000, h: 1230, alt: 'Illustrations in orange and grey' },
  { label: 'Profile pictures', src: '/media/lms-ds-avatars.webp', w: 2000, h: 787, alt: 'Profile pictures: circular avatars in six sizes' },
],
takeaway: 'Putting courses, chats, voice channels and live sessions in one place tackles the frustration mentees raised most: switching between apps.', },
{ id: 'carpanda', name: 'Car Panda', full: 'Car Panda', kind: 'Mobile app case study', color: '#534CC5', color2: '#3D37A9', ink: '#534CC5', soft: '#E7E6F7',
intro: 'A UX/UI case study for Car Panda, a mobile app for buying and selling second-hand cars, built around verified buyers and sellers, clearly organised car details and an easier way to book a test drive.',
meta: [{ k: 'Type', v: 'UI/UX case study' }, { k: 'Platform', v: 'Mobile app' }, { k: 'Role', v: 'UX/UI Designer' }, { k: 'Date', v: 'November 2022' }],
tags: ['Mobile app', 'Research', 'Wireframing', 'UI'],
sections: [
{ title: 'Design brief', body: 'There are so many ways to buy and sell a second-hand car, and deciding which one is right is a lot of work. Car Panda offers a user-centric app that makes it easy for buyers and sellers alike.', cards: [] },
{ title: 'Challenge', body: 'Our goal is simple: reduce frustration by making it easier for everyone involved in the second-hand car buying process.', cards: ['Documentation and history report before buying', 'High-quality 360° images', 'Secure payments and EMI options'] },
{ title: 'Research', body: 'Competitor analysis of CarDekho and Cars24, 1:1 user interviews and surveys. No current app has solved buying and selling from a verified, trusted source.', cards: ['40% want an EMI calculator', '35% want an aesthetic app', '53% use Cars24 for its friendly interface'] },
{ title: 'My aim while creating the solution', body: 'Based on the pain points and competitor research, the major problems to focus on:', cards: ['Categorizing information', 'Trusted salesperson', 'Filtered queries'] }
],
gallery: [],
takeaway: 'Clear listings and a trustworthy flow make it much easier to navigate the second-hand car market with confidence.', }
];

const EXPERIENCE = [
  { role: 'Product Design Lead', co: 'DZap', dates: 'Jan 2025 — Jun 2026', what: 'Led product design for a DeFi ecosystem — swaps, bridging, Earn, AI agents and unified liquidity — plus strategy, design system and brand.' },
  { role: 'Product Designer', co: 'BuildBear', dates: 'Mar 2023 — Aug 2024', what: 'Designed SaaS and Web3 developer experiences, planned and built the design system, and made landing pages and marketing assets.' },
  { role: 'Community Builder', co: 'Chapterr by get hired.design', dates: 'May 2023 — Feb 2026', what: 'Built and led a creative design community, mentoring designers and artists.' },
  { role: 'Junior Designer', co: 'Girlscript Gunupur', dates: 'Aug 2021 — Sep 2022', what: 'Event branding, landing pages, website graphics and social creatives.' },
  { role: 'Graphic Design Intern', co: 'Zaiko Tiffinboxes', dates: 'Aug — Sep 2021', what: 'Social and website graphics, working directly with the CEO.' },
];
const TITLES: Record<string, string> = { about: 'About me', contact: 'Contact', experience: 'Experience', extra: 'What else I do' };
const isProj = (id: string | null) => P.some((p) => p.id === id);

/** `anim` changes whenever a different app sheet opens (its key); `swap` whenever the shown content changes. */
type State = { open: string | null; anim: number; swap: number; filter: string; origin: string };

/** App sheets zoom out of the tapped icon and shrink back toward it when you go home. */
const SHEET: Variants = {
  hidden: { opacity: 0, scale: 0.2, borderRadius: 48 },
  shown: { opacity: 1, scale: 1, borderRadius: 0, transition: { ...SPRING.window, opacity: { duration: 0.18 } } },
  gone: { opacity: 0, scale: 0.2, borderRadius: 48, transition: { ...EXIT, duration: 0.2 } },
};

/** Port of the Mobile.dc.html Component: the phone home screen with full-screen app sheets. */
/**
 * Motion (the entrance/scroll-reveal driver and reduced-motion handling) is set up here rather than for the whole app,
 * so its code ships with this page's chunk instead of slowing the lock screen.
 */
export default function Mobile() {
  return <MotionRoot><MobilePage /></MotionRoot>;
}

function MobilePage() {
  // Seasonal wallpaper and falling snow/rain/leaves, picked from the month in India (lib/season.ts).
  // Follows a season picked on the desktop's Start menu in this browser, otherwise the month.
  const [season] = useState(() => resolveSeason(loadSeasonChoice()));
  // Case studies are a separate chunk; fetch it in the background so "Read the full case study" opens instantly.
  useEffect(() => { prefetchWhenIdle(loadCaseStudy); }, []);
  useTitle('Aditya Aurodipta — Mobile portfolio');
  const [now] = useNow();
  const [state, setStateRaw] = useState<State>({ open: null, anim: 0, swap: 0, filter: 'All', origin: '50% 50%' });
  const st = useRef(state);
  const setState = (patch: Partial<State>) => { st.current = { ...st.current, ...patch }; setStateRaw(st.current); };
  const root = useRef<HTMLDivElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  // Switching projects inside the sheet slides the new one in. A layout effect, so it never paints in place first.
  const swapEl = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const el = swapEl.current;
    if (!el || prefersReducedMotion()) return;
    const a = animate(el, { opacity: [0, 1], x: [16, 0], filter: ['blur(4px)', 'blur(0px)'] }, SPRING.swap);
    return () => a.stop();
  }, [state.swap]);

  const goTo = (id: string, origin?: string) => {
    const s = st.current;
    const cur = s.open;
    if (cur === id) return;
    const swap = isProj(cur) && isProj(id);
    setState({ open: id, anim: swap ? s.anim : s.anim + 1, swap: s.swap + 1, origin: swap ? s.origin : (origin || '50% 50%') });
    try { if (swap && scroller.current) scroller.current.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* noop */ }
  };
  const home = () => {
    // The sheet animates out on its own (AnimatePresence in the render), so going home is immediate.
    if (st.current.open) setState({ open: null });
  };
  // The sheet zooms out of the tapped icon: origin = the icon's centre as a % of the screen.
  const go = (id: string, o?: string) => (e?: MouseEvent<HTMLElement>) => {
    let org = o;
    try {
      if (!org && e && e.currentTarget && root.current) {
        const r = e.currentTarget.getBoundingClientRect(), R = root.current.getBoundingClientRect();
        org = Math.round(((r.left + r.width / 2 - R.left) / R.width) * 100) + '% ' + Math.round(((r.top + r.height / 2 - R.top) / R.height) * 100) + '%';
      }
    } catch { /* noop */ }
    goTo(id, org);
  };

  // renderVals()
  const accent = ACCENT;
  const open = state.open;
  const apps = P.map((p) => ({ id: p.id, label: p.name, color: p.color, color2: p.color2, isFolder: true, isNote: false }))
    .concat([
      // Non-breaking spaces keep "What else" and "I do" together, so the icon label wraps as "What else / I do".
      { id: 'extra', label: 'What\u00a0else I\u00a0do', color: '#E5679B', color2: '#C44A7E', isFolder: true, isNote: false },
      { id: 'about', label: 'About me', color: accent, color2: accent, isFolder: false, isNote: true },
      { id: 'experience', label: 'Experience', color: '#2BB3A3', color2: '#2BB3A3', isFolder: false, isNote: true },
      { id: 'contact', label: 'Contact', color: '#E5679B', color2: '#E5679B', isFolder: false, isNote: true },
    ])
    .map((a, i) => ({ ...a, tap: go(a.id), delay: (84 + i * 38) + 'ms' }));

  const idx = P.findIndex((p) => p.id === open);
  const raw = idx >= 0 ? P[idx] : P[0];
  const next = P[(Math.max(idx, 0) + 1) % P.length];
  const prev = P[(Math.max(idx, 0) - 1 + P.length) % P.length];
  const proj = {
    ...raw,
    sections: raw.sections.map((s, i) => ({ ...s, num: '0' + (i + 1), hasCards: s.cards.length > 0, cards: s.cards.map((t, j) => ({ t, n: String(j + 1) })) })),
  };
  const projTabs = P.map((p) => { const a = p.id === open; return { label: p.name, color: p.color, color2: p.color2, tap: go(p.id), active: a, bg: a ? '#15161C' : '#FFFFFF', fg: a ? '#FFFFFF' : '#15161C', border: a ? '#15161C' : '#DCDDE8' }; });

  const experience = EXPERIENCE.map((e, i) => ({ ...e, delay: (140 + i * 56) + 'ms', dot: i === 0 ? accent : '#9A9CB0' }));
  const { time, date } = formatIST(now);
  const setRoot = (el: HTMLDivElement | null) => { root.current = el; };
  const setScroller = (el: HTMLDivElement | null) => { scroller.current = el; };
  const showApp = !!open;
  const isProject = idx >= 0;
  const isAbout = open === 'about';
  const isContact = open === 'contact';
  const isExperience = open === 'experience';
  const isExtra = open === 'extra';
  const appTitle = idx >= 0 ? raw.full : (TITLES[open || ''] || '');
  const appColor = idx >= 0 ? raw.color : '#E5679B';
  const origin = state.origin;
  const goHome = () => home();
  const openDzap = go('dzap');
  const openExperience = go('experience');
  const nextName = next.name, prevName = prev.name;
  const nextProj = go(next.id), prevProj = go(prev.id);
  const latest = experience[0];
  const tools = [{ name: 'Figma', pct: '98%' }, { name: 'Maze', pct: '90%' }, { name: 'Framer', pct: '80%' }];
  const expertise = ['Product design', 'Interaction design', 'UX strategy', 'Design systems', 'Design leadership', 'AI & complex workflows'];

  // "What else I do": same posts, filters and in-folder viewer as the desktop (your later changes).
  const feed = useInstagramFeed(isExtra);
  const feedLoading = feed.status === 'loading';
  const extras = (feedLoading ? FEATURED : folderTiles(feed)).filter((x) => inFilter(state.filter, x.kind)).map((x, i) => ({ ...x, delay: (105 + i * 35) + 'ms' }));
  const filters = FILTERS.map(({ label: f }) => { const a = f === state.filter; return { label: f, active: a, bg: a ? '#15161C' : '#FFFFFF', fg: a ? '#FFFFFF' : '#15161C', border: a ? '#15161C' : '#D6D8E4', pick: () => setState({ filter: f }) }; });
  const [viewing, setViewing] = useState<number | null>(null);
  useEffect(() => { setViewing(null); }, [open, state.filter]);
  const openPost = (i: number) => { setViewing(i); scroller.current?.scrollTo({ top: 0 }); };
  const viewerOpen = isExtra && viewing !== null && !!extras[viewing];

  // The project tabs scroll sideways: keep the open project's tab in view (jump on open, glide on switch).
  const projTabsRow = useRef<HTMLDivElement | null>(null);
  const prevOpen = useRef<string | null>(null);
  useEffect(() => {
    if (isProj(open)) scrollTabIntoView(projTabsRow.current, isProj(prevOpen.current));
    prevOpen.current = open;
  }, [open]);

  return (
    <div ref={setRoot} className="page-mobile grain" data-season={season} style={{ position: "relative", width: "100%", height: "100dvh", overflow: "hidden", fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", color: "#15161C", background: LOOKS[season].wall }}>
      <SeasonFx fx={LOOKS[season].fx} />
      <main className="m-noscroll" style={{ position: "absolute", inset: "0", overflowY: "auto", padding: "52px 20px 140px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "22px" }}>
        <div className="m-up" style={{ display: "flex", flexDirection: "column", gap: "2px", color: "#FFFFFF", textShadow: "0 2px 10px rgba(0,0,0,0.25)" }}>
          <span style={{ fontSize: "15px", fontWeight: "500" }}>{date}</span>
          <Morph style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "76px", fontWeight: "600", lineHeight: "1", letterSpacing: "-0.04em" }}>{time}</Morph>
          <span style={{ fontSize: "15px", fontWeight: "500", paddingTop: "6px" }}>Aditya Aurodipta · Product Designer</span>
        </div>
        <button type="button" className="m-up m-lift" onClick={openExperience} style={{ "--d": "84ms", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "16px 18px", border: "0", borderRadius: "20px", background: "rgba(255,255,255,0.82)", backdropFilter: "blur(20px)", color: "#15161C", textAlign: "left", cursor: "pointer" }}>
          <span style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: "0" }}>
            <span style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "#4A4C5C" }}>Latest role · 3+ yrs</span>
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "18px", fontWeight: "600" }}>{latest.role}</span>
            <span style={{ fontSize: "13px", color: "#34364A" }}>{latest.co} · {latest.dates}</span>
          </span>
          <span aria-hidden="true" style={{ width: "36px", height: "36px", flexShrink: "0", borderRadius: "50%", background: "#ECEDF5", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#15161C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </span>
        </button>
        <nav aria-label="Apps" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "14px 6px" }}>
          {apps.map((a, i) => (
            <Fragment key={i}>
              <button type="button" className="m-pop m-wiggle" onClick={a.tap} style={{ "--d": a.delay, display: "flex", flexDirection: "column", alignItems: "center", gap: "7px", minHeight: "88px", padding: "4px 0", border: "0", background: "transparent", color: "#FFFFFF", cursor: "pointer" }}>
                <span style={{ width: "62px", height: "62px", borderRadius: "18px", background: "rgba(255,255,255,0.2)", backdropFilter: "blur(14px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.32)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {a.isFolder && (
                    <>
                      <svg width="40" height="33" viewBox="0 0 52 44" aria-hidden="true">
                        <path d="M2 7a5 5 0 0 1 5-5h13l5 5h20a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={a.color2} />
                        <path d="M2 15a3 3 0 0 1 3-3h42a3 3 0 0 1 3 3v22a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={a.color} />
                        <path d="M10 34h14" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    </>
                  )}
                  {a.isNote && (
                    <>
                      <svg width="31" height="34" viewBox="0 0 44 48" aria-hidden="true">
                        <path d="M6 2h22l12 12v28a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#FFFFFF" />
                        <path d="M28 2v12h12" fill="#D9DCEA" />
                        <path d="M10 22h20M10 28h24M10 34h16" stroke={a.color} strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    </>
                  )}
                </span>
                <span style={{ fontSize: "12px", fontWeight: "600", lineHeight: "1.2", textAlign: "center", textWrap: "balance", padding: "2px 8px", borderRadius: "999px", background: "rgba(40,8,20,0.42)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)", textShadow: "0 1px 2px rgba(40,6,16,0.6)" }}>{a.label}</span>
              </button>
            </Fragment>
          ))}
        </nav>
        <div className="m-up" style={{ "--d": "455ms", padding: "16px 18px", borderRadius: "20px", background: "rgba(255,255,255,0.82)", backdropFilter: "blur(20px)", display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ fontSize: "13px", fontWeight: "700" }}>Tools</span>
          {tools.map((tl, i) => (
            <Fragment key={i}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span style={{ fontWeight: "600" }}>{tl.name}</span>
                  <span style={{ color: "#34364A" }}>{tl.pct}</span>
                </div>
                <div style={{ height: "6px", borderRadius: "999px", overflow: "hidden", backgroundColor: "#ffffff" }}>
                  <div className="m-grow" style={{ "--d": "630ms", height: "100%", width: tl.pct, borderRadius: "999px", background: accent }} />
                </div>
              </div>
            </Fragment>
          ))}
        </div>
      </main>
      <div className="m-dock m-dockbar" style={{ "--d": "140ms", position: "absolute", left: "12px", right: "12px", bottom: "20px", display: "flex", justifyContent: "space-around", alignItems: "center", padding: "10px 8px", borderRadius: "30px", background: "rgba(255,255,255,0.22)", backdropFilter: "blur(24px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)", zIndex: "5" }}>
        <a href="https://www.linkedin.com/in/adityaaurodipta" target="_blank" rel="noopener noreferrer" className="m-wiggle" aria-label="LinkedIn" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", minWidth: "64px", padding: "4px", border: "0", background: "transparent", textDecoration: "none", cursor: "pointer" }}>
          <span style={{ width: "56px", height: "56px", borderRadius: "16px", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(8,10,40,0.25)" }}>
            <img src="/assets/linkedin.svg" alt="" width="56" height="56" style={{ display: "block", width: "56px", height: "56px", borderRadius: "16px" }} />
          </span>
        </a>
        <a href="https://www.instagram.com/theidlewireframer/" target="_blank" rel="noopener noreferrer" className="m-wiggle" aria-label="Instagram" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", minWidth: "64px", padding: "4px", border: "0", background: "transparent", textDecoration: "none", cursor: "pointer" }}>
          <span style={{ width: "56px", height: "56px", borderRadius: "16px", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(8,10,40,0.25)" }}>
            <img src="/assets/instagram.svg" alt="" width="56" height="56" style={{ display: "block", width: "56px", height: "56px", borderRadius: "16px" }} />
          </span>
        </a>
        <a href="https://x.com/onchainadi" target="_blank" rel="noopener noreferrer" className="m-wiggle" aria-label="X" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", minWidth: "64px", padding: "4px", border: "0", background: "transparent", textDecoration: "none", cursor: "pointer" }}>
          <span style={{ width: "56px", height: "56px", borderRadius: "16px", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(8,10,40,0.25)" }}>
            <img src="/assets/x.svg" alt="" width="56" height="56" style={{ display: "block", width: "56px", height: "56px", borderRadius: "16px" }} />
          </span>
        </a>
        <a href="https://www.behance.net/adityaaurodipta" target="_blank" rel="noopener noreferrer" className="m-wiggle" aria-label="Behance" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", minWidth: "64px", padding: "4px", border: "0", background: "transparent", textDecoration: "none", cursor: "pointer" }}>
          <span style={{ width: "56px", height: "56px", borderRadius: "16px", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(8,10,40,0.25)" }}>
            <img src="/assets/behance.svg" alt="" width="56" height="56" style={{ display: "block", width: "56px", height: "56px", borderRadius: "16px" }} />
          </span>
        </a>
      </div>
      <AnimatePresence>
      {showApp && (
          <motion.section key={'sheet-' + state.anim} aria-label={appTitle} variants={SHEET} initial="hidden" animate="shown" exit="gone" style={{ position: "absolute", inset: "0", zIndex: "20", background: "#F6F6FA", display: "flex", flexDirection: "column", overflow: "hidden", transformOrigin: origin }}>
            <header style={{ flexShrink: "0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: "14px 10px 6px", background: "rgba(246,246,250,0.92)", backdropFilter: "blur(16px)", borderBottom: "1px solid #E3E4EE" }}>
              <button type="button" className="m-press" onClick={goHome} style={{ display: "flex", alignItems: "center", gap: "4px", minWidth: "88px", minHeight: "44px", padding: "0 8px", border: "0", background: "transparent", color: accent, fontSize: "16px", fontWeight: "600", cursor: "pointer" }}>
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 6l-6 6 6 6" />
                </svg>
                Home
              </button>
              <span style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: "0", fontSize: "16px", fontWeight: "600" }}>
                <span aria-hidden="true" style={{ width: "10px", height: "10px", flexShrink: "0", borderRadius: "3px", background: appColor }} />
                {/* Plain text, not <Morph>: long titles need the "…" cut-off, which torph's per-letter spans can't show. */}
                <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{appTitle}</span>
              </span>
              <span aria-hidden="true" style={{ minWidth: "88px" }} />
            </header>
            <div ref={setScroller} className="m-noscroll" style={{ flex: "1 1 auto", overflowY: "auto" }}>
              {isProject && (
                <>
                  <div ref={projTabsRow} role="tablist" aria-label="Projects" className="m-noscroll" style={{ display: "flex", gap: "8px", overflowX: "auto", padding: "12px 20px 4px" }}>
                    {projTabs.map((pt, i) => (
                      <Fragment key={i}>
                        <button type="button" role="tab" className="m-press" aria-selected={pt.active} onClick={pt.tap} style={{ flexShrink: "0", display: "flex", alignItems: "center", gap: "8px", minHeight: "40px", padding: "0 14px 0 10px", borderRadius: "999px", border: `1px solid ${pt.border}`, background: pt.bg, color: pt.fg, fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>
                          <svg width="20" height="16" viewBox="0 0 52 44" aria-hidden="true">
                            <path d="M2 7a5 5 0 0 1 5-5h13l5 5h20a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={pt.color2} />
                            <path d="M2 15a3 3 0 0 1 3-3h42a3 3 0 0 1 3 3v22a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={pt.color} />
                            <path d="M10 34h14" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round" />
                          </svg>
                          {pt.label}
                        </button>
                      </Fragment>
                    ))}
                  </div>
                  <div ref={swapEl} style={{ display: "flex", flexDirection: "column", gap: "24px", padding: "8px 20px 28px" }}>
                    {COVERS[raw.id] ? (
                      <img src={COVERS[raw.id]} alt={proj.full + ' cover'} width="1920" height="1440" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "16px", background: "#E6E7F0" }} />
                    ) : null}
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px" }}>
                        <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: proj.ink }}>{proj.kind}</span>
                        {proj.closed && <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: "700", letterSpacing: "0.04em", textTransform: "uppercase", color: "#4A4C5C", background: "#FFFFFF", border: "1px solid #DCDDE8", borderRadius: "999px", padding: "3px 9px" }}><span aria-hidden="true" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#9A9CB0" }} />No longer operating</span>}
                      </div>
                      <h1 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "32px", fontWeight: "600", lineHeight: "1.02", letterSpacing: "-0.03em" }}>{proj.full}</h1>
                      <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#34364A" }}>{proj.intro}</p>
                      {proj.closed && <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.5", color: "#4A4C5C" }}>BuildBear Labs shut down in 2026. This case study is based on my work there and the company’s public posts.</p>}
                    </div>
                    <dl style={{ margin: "0", display: "grid", gridTemplateColumns: balancedColumns(proj.meta.length, 140, 1), gap: "1px", background: "#DCDDE8", border: "1px solid #DCDDE8", borderRadius: "12px", overflow: "hidden" }}>
                      {proj.meta.map((m, i) => (
                        <Fragment key={i}>
                          <div style={{ background: "#FFFFFF", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "4px" }}>
                            <dt style={{ fontSize: "11px", fontWeight: "600", letterSpacing: "0.06em", textTransform: "uppercase", color: "#4A4C5C" }}>{m.k}</dt>
                            <dd style={{ margin: "0", fontSize: "14px", fontWeight: "600" }}>{m.v}</dd>
                          </div>
                        </Fragment>
                      ))}
                    </dl>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {proj.tags.map((tg, i) => (
                        <Fragment key={i}>
                          <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "999px", border: "1px solid #D6D8E4", color: "#34364A" }}>{tg}</span>
                        </Fragment>
                      ))}
                    </div>
                    {/* The full case study (with your uploaded media) lives at /work/<project>. */}
                    <Link data-magnetic to={'/work/' + raw.id} className="m-press" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "50px", borderRadius: "12px", background: accent, color: "#FFFFFF", fontSize: "15px", fontWeight: "600", textDecoration: "none" }}>
                      Read the full case study
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8" /></svg>
                    </Link>
                    {proj.sections.map((s, i) => (
                      <Fragment key={i}>
                        <div className="m-reveal" style={{ display: "flex", flexDirection: "column", gap: "12px", paddingTop: "18px", borderTop: "1px solid #E3E4EE" }}>
                          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "13px", fontWeight: "600", color: proj.ink }}>{s.num}</span>
                          <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em" }}>{s.title}</h2>
                          <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.65", color: "#2A2C3C" }}>{s.body}</p>
                          {s.hasCards && (
                            <>
                              <div style={{ display: "grid", gridTemplateColumns: balancedColumns(s.cards.length, 260, 8), gap: "8px" }}>
                                {s.cards.map((c, i) => (
                                  <Fragment key={i}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 14px", borderRadius: "12px", background: "#FFFFFF", border: "1px solid #E3E4EE" }}>
                                      <span aria-hidden="true" style={{ width: "26px", height: "26px", flexShrink: "0", borderRadius: "8px", background: proj.soft, color: proj.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk', sans-serif", fontSize: "12px", fontWeight: "700" }}>{c.n}</span>
                                      <span style={{ fontSize: "14px", fontWeight: "600", lineHeight: "1.35" }}>{c.t}</span>
                                    </div>
                                  </Fragment>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </Fragment>
                    ))}
                    {proj.gallery.length > 0 && (
                    <div className="m-reveal" style={{ display: "flex", flexDirection: "column", gap: "12px", paddingTop: "18px", borderTop: "1px solid #E3E4EE" }}>
                      <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em" }}>Gallery</h2>
                      <div style={{ display: "grid", gridTemplateColumns: balancedColumns(proj.gallery.length, 300, 12), gap: "12px" }}>
                        {proj.gallery.map((g) => (
                          <figure key={g.src} style={{ margin: "0", display: "flex", flexDirection: "column", gap: "6px" }}>
                            {g.src.endsWith('.mp4') ? (
                              <video src={g.src} poster={g.poster} data-inview-play muted loop playsInline preload="none" aria-label={g.alt} style={{ display: "block", width: "100%", aspectRatio: "16 / 10", objectFit: "cover", borderRadius: "12px", background: "#E6E7F0" }} />
                            ) : (
                              <img src={g.src} alt={g.alt} loading="lazy" decoding="async" style={{ display: "block", width: "100%", aspectRatio: "16 / 10", objectFit: g.src.includes('wireframes') ? "contain" : "cover", borderRadius: "12px", background: g.src.includes('wireframes') ? "#282828" : "#E6E7F0" }} />
                            )}
                            <figcaption style={{ fontSize: "13px", color: "#4A4C5C" }}>{g.label}</figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>
                    )}
                    {reviewsFor(raw.id).length > 0 && (
                    <div className="m-reveal" style={{ display: "flex", flexDirection: "column", gap: "12px", paddingTop: "18px", borderTop: "1px solid #E3E4EE" }}>
                      <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em" }}>Comments and reviews</h2>
                      <ul style={{ margin: "0", padding: "0", listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                        {reviewsFor(raw.id).map((rv, i) => (
                          <li key={i} style={{ padding: "16px", borderRadius: "12px", background: "#FFFFFF", border: "1px solid #E3E4EE", display: "flex", flexDirection: "column", gap: "14px" }}>
                            <span style={{ fontSize: "15px", lineHeight: "1.55", color: "#15161C" }}>“{rv.quote}”</span>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              {rv.photo
                                ? <img src={rv.photo} alt="" width="36" height="36" style={{ width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", flexShrink: "0" }} />
                                : <span aria-hidden="true" style={{ width: "36px", height: "36px", borderRadius: "50%", flexShrink: "0", background: proj.soft, color: proj.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700" }}>{initials(rv.name)}</span>}
                              <div style={{ display: "flex", flexDirection: "column", gap: "1px", minWidth: "0" }}>
                                <span style={{ fontSize: "14px", fontWeight: "700" }}>{rv.name}</span>
                                <span style={{ fontSize: "12px", color: "#4A4C5C" }}>
                                  {rv.role}
                                  {rv.handle && <>{" · "}{rv.handle === 'handle' ? '@handle' : <a href={`https://x.com/${rv.handle}`} target="_blank" rel="noreferrer" style={{ color: proj.ink, fontWeight: "600", textDecoration: "none" }}>@{rv.handle}</a>}</>}
                                </span>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                    )}
                    {proj.system && (
                    <div className="m-reveal" style={{ display: "flex", flexDirection: "column", gap: "12px", paddingTop: "18px", borderTop: "1px solid #E3E4EE" }}>
                      <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em" }}>Design System</h2>
                      <div style={{ display: "grid", gridTemplateColumns: balancedColumns(proj.system.length, 300, 12), gap: "12px" }}>
                        {proj.system.map((d) => (
                          <figure key={d.src} style={{ margin: "0", display: "flex", flexDirection: "column", gap: "6px" }}>
                            <div style={{ position: "relative", containerType: "inline-size" }}>
                              {d.boardTitle && <span aria-hidden="true" style={{ position: "absolute", left: "2.9cqw", top: "5.5cqw", fontFamily: "'Inter', Helvetica, Arial, sans-serif", fontWeight: 700, fontSize: "max(1.6cqw, 9px)", color: "#3B3B40" }}>{d.boardTitle}</span>}
                              <img src={d.src} alt={d.alt} width={d.w} height={d.h} loading="lazy" decoding="async" style={{ display: "block", width: "100%", height: "auto", borderRadius: "12px", border: "1px solid #E3E4EE", background: "#FFFFFF", boxSizing: "border-box" }} />
                            </div>
                            <figcaption style={{ fontSize: "13px", color: "#4A4C5C" }}>{d.label}</figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>
                    )}
                    {raw.id === 'lms' && (
                    <div className="m-reveal" style={{ display: "flex", flexDirection: "column", gap: "12px", paddingTop: "18px", borderTop: "1px solid #E3E4EE" }}>
                      <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "22px", fontWeight: "600", letterSpacing: "-0.02em" }}>Usability testing</h2>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
                        {LMS_TESTING.stats.map((st) => (
                          <div key={st.v} style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "12px", padding: "14px", display: "flex", flexDirection: "column", gap: "6px" }}>
                            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "28px", fontWeight: "600", lineHeight: "1", color: proj.ink }}>{st.v}</span>
                            <span style={{ fontSize: "13px", lineHeight: "1.45", color: "#34364A" }}>{st.l}</span>
                          </div>
                        ))}
                      </div>
                      <ul style={{ margin: "0", padding: "0", listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                        {LMS_TESTING.quotes.map((qt) => (
                          <li key={qt.by} style={{ padding: "14px", borderRadius: "12px", background: "#FFFFFF", border: "1px solid #E3E4EE", borderLeft: `3px solid ${proj.color}`, display: "flex", flexDirection: "column", gap: "6px" }}>
                            <span style={{ fontSize: "15px", lineHeight: "1.45", color: "#15161C" }}>“{qt.q}”</span>
                            <span style={{ fontSize: "12px", color: "#4A4C5C" }}><span style={{ fontWeight: "700", color: proj.ink }}>{qt.by}</span> · {qt.at}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    )}
                    <div className="m-reveal" style={{ borderRadius: "18px", background: "#15161C", color: "#FFFFFF", padding: "22px", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: "#B9BBCC" }}>Takeaway</span>
                      <p style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "20px", fontWeight: "500", lineHeight: "1.3" }}>{proj.takeaway}</p>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
                      <button type="button" className="m-press" onClick={prevProj} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "2px", minHeight: "64px", padding: "10px 14px", borderRadius: "12px", border: "1px solid #DCDDE8", background: "#FFFFFF", color: "#15161C", textAlign: "left", cursor: "pointer" }}>
                        <span style={{ fontSize: "12px", color: "#4A4C5C" }}>← Previous</span>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>{prevName}</span>
                      </button>
                      <button type="button" className="m-press" onClick={nextProj} style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px", minHeight: "64px", padding: "10px 14px", borderRadius: "12px", border: "0", background: accent, color: "#FFFFFF", textAlign: "right", cursor: "pointer" }}>
                        <span style={{ fontSize: "12px", color: "#E4E7FF" }}>Next →</span>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>{nextName}</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
              {isAbout && (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: "22px", padding: "8px 20px 28px" }}>
                    <div className="m-up" style={{ "--d": "140ms", display: "flex", alignItems: "center", gap: "16px" }}>
                      <img src="/media/about-portrait.jpg" alt="Aditya Aurodipta" width="76" height="76" style={{ width: "76px", height: "76px", borderRadius: "50%", flexShrink: "0", objectFit: "cover", display: "block" }} />
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "20px", fontWeight: "600" }}>Aditya Aurodipta</span>
                        <span style={{ fontSize: "14px", color: "#4A4C5C" }}>Product Designer & Design Lead</span>
                        <span style={{ fontSize: "13px", color: "#4A4C5C" }}>Odisha, India</span>
                      </div>
                    </div>
                    <h1 className="m-up" style={{ "--d": "196ms", margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "32px", fontWeight: "600", lineHeight: "1.02", letterSpacing: "-0.03em" }}>
                      I untangle{" "}
                      <span style={{ color: accent }}>complex</span>
                      {" "}products.
                    </h1>
                    <p className="m-up" style={{ "--d": "252ms", margin: "0", fontSize: "16px", lineHeight: "1.65", color: "#34364A" }}>I’m a product designer with 3+ years in DeFi, Web3 developer tools and SaaS. Most recently, I led product design at DZap, turning multi-step, cross-chain transactions into flows anyone can follow.</p>
                    <p className="m-up" style={{ "--d": "280ms", margin: "0", fontSize: "16px", lineHeight: "1.65", color: "#34364A" }}>I work across UX strategy, interaction design and visual craft, and I build design systems that scale.</p>
                    <p className="m-up" style={{ "--d": "308ms", margin: "0", fontSize: "16px", lineHeight: "1.65", color: "#34364A" }}>I studied Biotechnology (B.Tech, GIET University). That systematic way of thinking still shapes how I break problems down.</p>
                    <div className="m-up" style={{ "--d": "364ms", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "10px" }}>
                      <button data-magnetic type="button" className="m-press" onClick={openDzap} style={{ minHeight: "50px", borderRadius: "12px", border: "0", background: accent, color: "#FFFFFF", fontSize: "15px", fontWeight: "600", cursor: "pointer" }}>See my work</button>
                      <a data-magnetic href="https://calendly.com/workwith-adiiityaa/30min" target="_blank" rel="noopener noreferrer" className="m-press" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50px", borderRadius: "12px", border: "1px solid #C9CBD9", background: "#FFFFFF", color: "#15161C", fontSize: "15px", fontWeight: "600", textDecoration: "none" }}>Book a 30-min call</a>
                    </div>
                    <div className="m-reveal" style={{ padding: "16px", borderRadius: "16px", background: "#FFFFFF", border: "1px solid #E3E4EE", display: "flex", flexDirection: "column", gap: "12px" }}>
                      <span style={{ fontSize: "13px", fontWeight: "700" }}>Expertise</span>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {expertise.map((x, i) => (
                          <Fragment key={i}>
                            <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "999px", background: "#ECEDF5", color: "#34364A" }}>{x}</span>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                    <div className="m-reveal" style={{ padding: "16px", borderRadius: "16px", background: "#FFFFFF", border: "1px solid #E3E4EE", display: "flex", flexDirection: "column", gap: "12px" }}>
                      <span style={{ fontSize: "13px", fontWeight: "700" }}>Tools</span>
                      {tools.map((tl, i) => (
                        <Fragment key={i}>
                          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                              <span style={{ fontWeight: "600" }}>{tl.name}</span>
                              <span style={{ color: "#34364A" }}>{tl.pct}</span>
                            </div>
                            <div style={{ height: "6px", borderRadius: "999px", background: "#DEDFEA", overflow: "hidden" }}>
                              <div className="m-grow" style={{ height: "100%", width: tl.pct, borderRadius: "999px", background: accent }} />
                            </div>
                          </div>
                        </Fragment>
                      ))}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "999px", background: "#ECEDF5", color: "#34364A" }}>Photoshop</span>
                        <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "999px", background: "#ECEDF5", color: "#34364A" }}>Jitter</span>
                        <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "999px", background: "#ECEDF5", color: "#34364A" }}>Illustrator</span>
                        <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "999px", background: "#ECEDF5", color: "#34364A" }}>Lightroom</span>
                        <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "999px", background: "#ECEDF5", color: "#34364A" }}>DaVinci Resolve</span>
                        <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "999px", background: "#ECEDF5", color: "#34364A" }}>Claude</span>
                        <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "999px", background: "#ECEDF5", color: "#34364A" }}>ChatGPT</span>
                      </div>
                    </div>
                    <div className="m-reveal" style={{ padding: "16px", borderRadius: "16px", background: "#FFFFFF", border: "1px solid #E3E4EE", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <span style={{ fontSize: "13px", fontWeight: "700" }}>Education</span>
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>B.Tech in Biotechnology</span>
                        <span style={{ fontSize: "13px", color: "#4A4C5C" }}>GIET University · 2018 – 2022</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>UI/UX & Creative Design Pro</span>
                        <span style={{ fontSize: "13px", color: "#4A4C5C" }}>My Captain · Certification, 2022</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
              {isExperience && (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px", padding: "8px 20px 28px" }}>
                    <div className="m-up" style={{ "--d": "105ms", display: "flex", flexDirection: "column", gap: "6px" }}>
                      <h1 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "32px", fontWeight: "600", lineHeight: "1.02", letterSpacing: "-0.03em" }}>3+ years designing digital products.</h1>
                    </div>
                    <ol style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column" }}>
                      {experience.map((e, i) => (
                        <Fragment key={i}>
                          <li className="m-left" style={{ "--d": e.delay, display: "flex", gap: "14px", padding: "16px 0", borderTop: "1px solid #E3E4EE" }}>
                            <span aria-hidden="true" style={{ width: "10px", height: "10px", marginTop: "6px", flexShrink: "0", borderRadius: "50%", background: e.dot }} />
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
                              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "18px", fontWeight: "600" }}>{e.role}</span>
                              <span style={{ fontSize: "14px", fontWeight: "500", color: "#34364A" }}>{e.co} · {e.dates}</span>
                              <span style={{ fontSize: "14px", lineHeight: "1.55", color: "#4A4C5C" }}>{e.what}</span>
                            </div>
                          </li>
                        </Fragment>
                      ))}
                    </ol>
                  </div>
                </>
              )}
              {isContact && (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px", padding: "8px 20px 28px" }}>
                    <h1 className="m-up" style={{ "--d": "105ms", margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "32px", fontWeight: "600", lineHeight: "1.02", letterSpacing: "-0.03em" }}>
                      Bring the complexity. I’ll bring the{" "}
                      <span className="hl" style={{ color: accent }}>clarity</span>
                      .
                    </h1>
                    <p className="m-up" style={{ "--d": "161ms", margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#34364A" }}>Starting a project or need a design consult? Send an email or grab 30 minutes on my calendar.</p>
                    <a data-magnetic href="https://calendly.com/workwith-adiiityaa/30min" target="_blank" rel="noopener noreferrer" className="m-up m-press" style={{ "--d": "217ms", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "52px", borderRadius: "12px", background: accent, color: "#FFFFFF", fontSize: "15px", fontWeight: "600", textDecoration: "none" }}>Book a 30-min call</a>
                    <div className="m-up" style={{ "--d": "273ms", display: "flex", flexDirection: "column", border: "1px solid #DCDDE8", borderRadius: "14px", overflow: "hidden", background: "#FFFFFF" }}>
                      <a href="mailto:workwith.adiiityaa@gmail.com" className="m-press" style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "14px 16px", minHeight: "56px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderTop: "0" }}>
                        <span style={{ fontSize: "12px", color: "#4A4C5C" }}>Email</span>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>workwith.adiiityaa@gmail.com</span>
                      </a>
                      <a href="https://calendly.com/workwith-adiiityaa/30min" target="_blank" rel="noopener noreferrer" className="m-press" style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "14px 16px", minHeight: "56px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderTop: "1px solid #E3E4EE" }}>
                        <span style={{ fontSize: "12px", color: "#4A4C5C" }}>Calendly</span>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>30-min intro call ↗</span>
                      </a>
                      <a href="https://www.linkedin.com/in/adityaaurodipta" target="_blank" rel="noopener noreferrer" className="m-press" style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "14px 16px", minHeight: "56px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderTop: "1px solid #E3E4EE" }}>
                        <span style={{ fontSize: "12px", color: "#4A4C5C" }}>LinkedIn</span>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>/in/adityaaurodipta ↗</span>
                      </a>
                      <a href="https://x.com/onchainadi" target="_blank" rel="noopener noreferrer" className="m-press" style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "14px 16px", minHeight: "56px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderTop: "1px solid #E3E4EE" }}>
                        <span style={{ fontSize: "12px", color: "#4A4C5C" }}>X</span>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>@onchainadi ↗</span>
                      </a>
                      <a href="https://www.instagram.com/theidlewireframer/" target="_blank" rel="noopener noreferrer" className="m-press" style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "14px 16px", minHeight: "56px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderTop: "1px solid #E3E4EE" }}>
                        <span style={{ fontSize: "12px", color: "#4A4C5C" }}>Instagram</span>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>@theidlewireframer ↗</span>
                      </a>
                      <a href="https://www.behance.net/adityaaurodipta" target="_blank" rel="noopener noreferrer" className="m-press" style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "14px 16px", minHeight: "56px", boxSizing: "border-box", textDecoration: "none", color: "#15161C", borderTop: "1px solid #E3E4EE" }}>
                        <span style={{ fontSize: "12px", color: "#4A4C5C" }}>Behance</span>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>/adityaaurodipta ↗</span>
                      </a>
                    </div>
                  </div>
                </>
              )}
              {isExtra && (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: "18px", padding: "8px 20px 28px" }}>
                    <div className="m-up" style={{ "--d": "105ms", display: "flex", flexDirection: "column", gap: "8px" }}>
                      <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "#B8336A" }}>Off the clock</span>
                      <h1 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "32px", fontWeight: "600", lineHeight: "1.02", letterSpacing: "-0.03em" }}>What else I do</h1>
                      <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#34364A" }}>Motion pieces, visuals and creative experiments I share on Instagram.</p>
                    </div>
                    <a href="https://www.instagram.com/theidlewireframer/" target="_blank" rel="noopener noreferrer" className="m-up m-press" style={{ "--d": "161ms", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "48px", borderRadius: "12px", background: "#15161C", color: "#FFFFFF", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" fill="#FFFFFF" stroke="none" />
                      </svg>
                      Follow @theidlewireframer
                    </a>
                    {viewerOpen ? (
                      <IgViewer posts={extras} index={viewing as number} onIndex={setViewing} onClose={() => setViewing(null)} />
                    ) : (
                      <>
                        <div role="group" aria-label="Filter" className="m-noscroll" style={{ display: "flex", gap: "6px", overflowX: "auto" }}>
                          {filters.map((f, i) => (
                            <Fragment key={i}>
                              <button type="button" className="m-press" onClick={f.pick} aria-pressed={f.active} style={{ flexShrink: "0", minHeight: "40px", padding: "0 16px", borderRadius: "999px", border: `1px solid ${f.border}`, background: f.bg, color: f.fg, fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>{f.label}</button>
                            </Fragment>
                          ))}
                        </div>
                        <div className="ig-grid-m" aria-busy={feedLoading}>
                          {feedLoading && Array.from({ length: POST_LIMIT }, (_, i) => (
                            <div key={'sk' + i} aria-hidden="true" className="ig-skeleton m-ph" style={{ aspectRatio: "4 / 5", borderRadius: "12px" }} />
                          ))}
                          {extras.map((x, i) => (
                            <IgTile key={x.key} kind={x.kind} label={x.label} delay={x.delay} image={x.image} alt={x.alt} slides={x.slides} onOpen={() => openPost(i)} />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
            <button type="button" aria-label="Go to home" onClick={goHome} className="m-sheet-home" style={{ flexShrink: "0", height: "34px", border: "0", background: "#F6F6FA", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <span aria-hidden="true" style={{ width: "134px", height: "5px", borderRadius: "999px", background: "#15161C" }} />
            </button>
          </motion.section>
      )}
      </AnimatePresence>
    </div>
  );
}
