import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import MotionRoot from '../components/MotionRoot';
import { animate, motion } from 'motion/react';
import { SPRING, prefersReducedMotion } from '../lib/motion';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTitle } from '../lib/ist';
import { scrollTabIntoView } from '../lib/scrollTabIntoView';
import { useTabIndicator } from '../lib/useTabIndicator';
import { balancedColumns } from '../lib/balancedGrid';
import FolderIcon from '../components/FolderIcon';
import { LMS_TESTING } from '../data/lmsTesting';
import { reviewsFor, initials } from '../data/reviews';
import CarPandaBody from '../components/CarPandaBody';
import HeadroomBody from '../components/HeadroomBody';
import { HEADROOM_TAGS } from '../data/headroom';
import './CaseStudy.css';

type Pair = [string, string];
type UXRaw = {
  problem: string; goals: string[]; process: Pair[];
  quali: { title?: string; methods: string[]; who: string; points?: string[]; quote: string; quoteBy: string };
  quant: { title?: string; methods: string[]; who: string; context?: string; stats: { v: string; l: string }[] };
  insights: Pair[]; persona: { name: string; role: string; goals: string; pains: string };
  researchSub?: string; journeyLabel?: string; journey: Pair[];
  featuresTitle?: string; features?: Pair[]; aims?: string[]; design: [string, string, string][];
};
type ProjectRaw = {
  id: string; name: string; year: string; kind: string; color: string; color2: string; ink: string; soft: string; onDark: string;
  /** Highlighted word in section titles: the project colour, deepened just enough to read as large text (3:1+). */
  hl: string;
  title: string; intro: string; note?: string;
  /** The company has shut down: shows a “No longer operating” tag by the title. */
  closed?: boolean; meta: { k: string; v: string }[]; cover: string;
  /** Shown as chips under the intro. */
  tags?: string[];
  sections: { title: string; body: string; cards?: string[]; media?: string; ratio?: string }[];
  gallery: { label: string; ratio: string; video: boolean }[];
  takeaway: string; ux?: UXRaw;
};

/** Route slug ↔ project id (the design's `project` prop). */
const SLUGS: Record<string, string> = { dzap: 'DZap', headroom: 'Headroom', buildbear: 'BuildBear', lms: 'LMS', carpanda: 'Car Panda' };
const slugOf = (id: string) => Object.keys(SLUGS).find((k) => SLUGS[k] === id) as string;

/**
 * LMS design system boards (section 07). Wide boards span both columns; the two tall ones sit side by side.
 * boardTitle draws a heading on a board whose image doesn't include one, matching the others.
 */
const LMS_DESIGN_SYSTEM: { title: string; note: string; src: string; w: number; h: number; wide: boolean; alt: string; boardTitle?: string }[] = [
  { title: 'Typography', note: 'Poppins on a 1.25 scale from a 16px base', src: '/media/lms-ds-typography.webp', w: 2000, h: 1920, wide: true, alt: 'Typography: Poppins by Indian Type Foundry, with a type scale from 61px down to 10px (base 16, scale 1.25)' },
  { title: 'Components', note: 'Buttons, navigation, call controls, inputs and OTP fields', src: '/media/lms-ds-components.webp', w: 1152, h: 2000, wide: false, alt: 'Components: button states, navigation items for Home, Inbox, Discussions, Live Session, Settings and Log Out, call controls, inputs, OTP fields, checkboxes and course menu items' },
  { title: 'Color palette', note: 'Mandarin, 10 shades with contrast ratings', src: '/media/lms-ds-colors.webp', w: 1189, h: 2000, wide: false, alt: 'Color palette: Mandarin, ten shades from 100 (#FDF4F2) to 1000 (#6B3520) with accessibility ratings' },
  { title: 'Illustrations', note: 'Flat spot illustrations in the Mandarin palette', src: '/media/lms-ds-illustrations.webp', w: 2000, h: 1230, wide: true, boardTitle: 'Illustrations', alt: 'Illustrations: a person stepping through a doorway and a person pointing at a form, in orange and grey' },
  { title: 'Profile pictures', note: 'Avatars in six sizes on soft tinted backgrounds', src: '/media/lms-ds-avatars.webp', w: 2000, h: 787, wide: true, alt: 'Profile pictures: eleven people shown as circular avatars in six sizes on coloured backgrounds' },
];

const P: ProjectRaw[] = [
{
id: 'DZap', name: 'DZap', year: '2025–26', kind: 'DeFi platform', color: '#82C70C', color2: '#6BA30A', ink: '#4E7807', soft: '#EEF7DD', onDark: '#82C70C', hl: '#5F9209',
title: 'DZap',
intro: 'I led product and marketing design at DZap, simplifying DeFi experiences and building the brand’s visual identity across the product, website and social channels.',
meta: [{ k: 'Industry', v: 'Crypto / DeFi / Web3' }, { k: 'Client', v: 'DZap' }, { k: 'Role', v: 'Product Design Lead' }, { k: 'Timeline', v: 'Jan 2025 – Jun 2026' }],
cover: 'Product walkthrough video',
sections: [
{ title: 'Product design', body: 'DZap packs a lot of powerful DeFi features into one product. My job was to make complex flows feel user-friendly and easy to follow, from single swaps to multi-step, cross-chain transactions.', cards: ['Batch Swaps', 'Ghost Mode', 'Unified Liquidity', 'DZap Agents', 'Cross-chain transactions'], media: 'Product UI screens', ratio: '2940 / 1912' },
{ title: 'Marketing & motion', body: 'Alongside the product, I created marketing creatives, motion graphics and animated visuals for the website, X and campaigns: landing page illustrations, product animations, partnership announcements and feature launches.', media: 'Marketing creatives', ratio: '4096 / 3626' }
],
gallery: [{ label: 'Feature launch animation', ratio: '16 / 10', video: true }, { label: 'Campaign motion graphic', ratio: '16 / 10', video: true }, { label: 'Brand visual', ratio: '6 / 5', video: false }, { label: 'Product showcase', ratio: '3376 / 2110', video: false }],
takeaway: 'Product thinking, visual design and motion came together into one cohesive brand experience, from the swap screen to the launch tweet.'
},
{
id: 'Headroom', name: 'Headroom', year: '2026', kind: 'Product concept · macOS', color: '#3D8A62', color2: '#2C6B4A', ink: '#2C6B4A', soft: '#E3F0E8', onDark: '#C8F987', hl: '#2F7A52',
title: 'Headroom',
intro: 'See how much room you have left. Headroom is a macOS notch widget for tracking AI budgets across Claude, ChatGPT and Perplexity, so you can check what’s left without leaving your work.',
note: 'A self-initiated product concept. The research is a set of design hypotheses rather than user testing. Claude’s numbers come from Claude Code logs; ChatGPT and Perplexity show sample data.',
meta: [{ k: 'Platform', v: 'macOS notch' }, { k: 'Project type', v: 'Product concept' }, { k: 'Role', v: 'Product Designer' }, { k: 'Date', v: 'December 2026' }],
tags: HEADROOM_TAGS,
cover: 'Headroom cover image',
sections: [],
gallery: [],
takeaway: 'See what’s left without losing your place.'
},
{
id: 'BuildBear', name: 'BuildBear', year: '2023–24', kind: 'Web3 developer SaaS', color: '#54A9B3', color2: '#428D95', ink: '#37757C', soft: '#E7F3F4', onDark: '#69B3BC', hl: '#438E96',
title: 'BuildBear',
intro: 'BuildBear Labs was building “the GitHub of Web3”: production-grade testing environments where dApp teams could fork mainnet, test against real chain state and ship through CI/CD. As its product and marketing designer, I turned that deeply technical tooling into interfaces and stories developers could pick up quickly.',
closed: true,
note: 'BuildBear Labs shut down in 2026. This case study is based on my work there and the company’s public posts.',
meta: [{ k: 'Industry', v: 'Web3 developer tools' }, { k: 'Client', v: 'BuildBear Labs, Singapore' }, { k: 'Role', v: 'UI/UX & Marketing' }, { k: 'Timeline', v: 'Mar 2023 – Aug 2024' }],
cover: 'BuildBear product image',
sections: [
{ title: 'The product', body: 'Web3 teams were stuck with fragmented tools, unreliable public testnets and slow pipelines. BuildBear gave them persistent EVM sandboxes: fork mainnet or a testnet at an exact block, impersonate any account (contracts and whales included), and run tests in an isolated, customisable environment wired into CI/CD. Security researchers used the same sandboxes to replay known exploits and bug-bounty reports. At its peak it was trusted by teams like Consensys, Chainlink and Gelato, with 200k+ active sandboxes.', cards: ['Mainnet forking at any block', 'Account impersonation', 'Isolated EVM sandboxes', 'CI/CD for Web3'] },
{ title: 'Product design', body: 'BuildBear served developers working with technical Web3 tooling. I focused on simplifying those technical concepts and improving user journeys, so the product felt approachable without losing depth. I also planned and implemented the design system that kept it consistent.', cards: ['Simplified technical concepts', 'Clearer user journeys', 'Design system'] },
{ title: 'Marketing design', body: 'Beyond the product, I designed marketing creatives, campaign visuals, landing pages and product announcements for social and promotional campaigns. 2023–24 brought a steady run of moments to design for: the Builder’s Mile-High Symposium “Solidity Meets AI” at ETHDenver, partner integrations like SolidityScan, Ethereum upgrade explainers such as Dencun, and customer stories from developers and auditors.', cards: ['ETHDenver symposium campaign', 'Partner and integration launches', 'Ecosystem explainers', 'Customer stories'] }
],
gallery: [{ label: 'Product interface', ratio: '3376 / 2108', video: false }, { label: 'Brand shape study', ratio: '6 / 5', video: false }],
takeaway: 'Good UX thinking and strong visual design together can bridge the gap between a technical product and the people who use it.'
},
{
id: 'LMS', name: 'LMS', year: '2022', kind: 'UX research case study', color: '#F17848', color2: '#ED5114', ink: '#BF410F', soft: '#FDECE5', onDark: '#F38E65', hl: '#EA4F12',
title: 'Learning Management System',
intro: 'A UX case study for MyCaptain’s learning platform: bringing courses, projects, chats and live sessions into one web app, so mentees stop switching between tools to get work done.',
meta: [{ k: 'Client', v: 'MyCaptain' }, { k: 'Type', v: 'UX case study · SaaS' }, { k: 'Role', v: 'UX/UI Designer' }, { k: 'Date', v: '7 December 2022' }],
cover: 'LMS cover image',
sections: [
{ title: 'The focus', body: 'The project centred on understanding user needs, identifying pain points in existing learning platforms, and designing intuitive solutions for three core areas.', cards: ['Course management', 'Content discovery', 'Student engagement'] },
{ title: 'Process', body: 'I worked through research, information architecture, wireframing and visual design to shape the product end to end.', cards: ['Research', 'Information architecture', 'Wireframing', 'Visual design'], media: 'LMS interface', ratio: '1512 / 982' }
],
ux: {"problem": "On the MyCaptain web app, information is scattered across the website. As a mentee and student, I had to keep switching between apps and websites to submit projects and chat with other mentees and captains, and it got in the way of actually working.", "goals": ["Reduce frustration by making the MyCaptain web app easier for everyone who uses it", "Bring courses, projects and profile details together in one place", "Add in-built meetings and a personal messenger from MyCaptain itself"], "process": [["Discover", "Surveyed mentees and analysed competing UI/UX bootcamps"], ["Define", "Persona, pain points and the mentee task flow"], ["Ideate", "Paper sketches of the dashboard, cohort chat and live session"], ["Design", "High-fidelity wireframes and the final UI"]], "quali": {"title": "Competitor analysis", "methods": ["10K Designers", "Designwings"], "who": "2 UI/UX bootcamps", "points": ["Neither bootcamp has its own LMS, so learners juggle third-party tools", "10K Designers is quite expensive", "Designwings has buttons that don’t work"], "quote": "", "quoteBy": ""}, "quant": {"title": "Quantitative research", "methods": ["Survey of mentees"], "who": "17–28 responses per question", "context": "Mentees were using Zoom or Google Meet for calls and live sessions, and Slack, Discord or WhatsApp for course and deadline updates.", "stats": [{"v": "72%", "l": "(14 of 20) would prefer in-built meetings and chat, to save time switching between apps"}, {"v": "53%", "l": "(9 of 17) use Discord for its voice channels, text channels and live streaming"}, {"v": "35%", "l": "(10 of 28) want the app to look aesthetic"}]}, "insights": [["Switching apps is the biggest drain", "Most mentees wanted meetings and chat built into the platform instead of spread across tools."], ["Mentees already think in channels", "Discord’s voice and text channels and live streaming are what people use today, so the LMS should feel familiar."], ["Looks matter too", "A clean, aesthetic interface was a stated need, not a nice-to-have."], ["Competitors leave a gap", "Neither 10K Designers nor Designwings has its own LMS."]], "persona": {"name": "Amani Waheed", "role": "Community Manager · 22 · Bangalore · B.Tech graduate", "goals": "A recent graduate working in IT who has loved UX since school, looking for a UI/UX cohort to kick-start her design career.", "pains": "Constantly switching between apps for information about the cohort and projects, and keeping track of session dates."}, "researchSub": "A survey of mentees showed how widespread the problem was, and a look at competing bootcamps showed what the market was missing.", "journeyLabel": "Task flow · a mentee going through the LMS", "journey": [["Login", "Sign in and verify with a one-time code"], ["Dashboard", "Projects, calendar and today’s to-do list"], ["Group chats", "Cohort text and voice channels"], ["Inbox", "Personal messages with mentees and captains"], ["Meetings", "Join live sessions without leaving the app"]], "featuresTitle": "Features to resolve user needs", "features": [["Personal & group chat", "Message mentees and captains, or the whole cohort."], ["Voice channels", "Discord-style voice and text channels for mentees."], ["In-built meetings", "Live sessions with chat, right inside the LMS."]], "aims": ["Stay true to the subtleties of the MyCaptain website", "Keep colour changes minimal", "Build in the features users asked for"], "design": [["Sketches", "Dashboard, cohort chat and live session on paper", "16 / 10"], ["High-fidelity wireframes", "Dashboard, inbox, cohort chat and live session", "16 / 10"], ["Final UI", "Login, OTP, dashboard, journey, inbox, cohort chat and live session", "1512 / 982"]]},
gallery: [{ label: 'Concept artwork', ratio: '6 / 5', video: false }],
takeaway: 'Putting courses, chats, voice channels and live sessions in one place tackles the frustration mentees raised most: switching between apps.'
},
{
id: 'Car Panda', name: 'Car Panda', year: '2022', kind: 'UX research case study · Mobile', color: '#534CC5', color2: '#3D37A9', ink: '#534CC5', soft: '#E7E6F7', onDark: '#A6A2E1', hl: '#534CC5',
title: 'Car Panda',
intro: 'A UX/UI case study for Car Panda, a mobile app for buying and selling second-hand cars, built around verified buyers and sellers, clearly organised car details and an easier way to book a test drive.',
meta: [{ k: 'Type', v: 'UI/UX case study' }, { k: 'Platform', v: 'Mobile app' }, { k: 'Role', v: 'UX/UI Designer' }, { k: 'Date', v: 'November 2022' }],
cover: 'Car Panda cover image',
sections: [
{ title: 'The problem', body: 'Buying or selling a used car is stressful. People struggle at three points in the journey.', cards: ['Searching for pre-owned cars', 'Judging whether a listing is good', 'Connecting with buyers or sellers'] },
{ title: 'Process', body: 'Through user research, information architecture, wireframing and visual design, the goal was a car-buying experience that feels seamless, intuitive and trustworthy.', cards: ['User research', 'Information architecture', 'Wireframing', 'Visual design'] },
{ title: 'The solution', body: 'The case study walks through the design process, the key user pain points, and the solutions that make the second-hand car market easier to navigate.', media: 'Car Panda app screens', ratio: '1512 / 908' }
],
ux: {"problem": "The problem with buying and selling second-hand cars is that there are so many different ways to do it. You can go online, find a car on the app store, or head out to your local dealership. And then you have to decide which one is right for you, which can be a lot of work. Car Panda offers a user-centric interface that makes it easy for buyers and sellers alike: find the best deals on good cars, get them straight to your phone, and save time by not going all over town looking for them.", "goals": ["Verified accounts for seller and buyer both.", "Proper documentation of the vehicle is provided for the buyer by the seller.", "Reduce frustration by making it easier for everyone involved in the second-hand car buying process.", "Get the documentation and history report of a second-hand car even before buying it.", "High-quality 360° images of the car, secure payment gateways and EMI options."], "process": [["Discover", "Competitor analysis, 1:1 user interviews and surveys"], ["Define", "User persona, journey map and task flows"], ["Ideate", "Paper sketches and a moodboard"], ["Design", "High-fidelity mobile screens in Figma"]], "quali": {"title": "Competitor analysis", "methods": ["CarDekho", "Cars24"], "who": "2 car marketplaces", "points": ["CarDekho, India’s #1 largest auto portal: helps compare and decode the right car, with a news section to help you choose.", "Cars24: a user-friendly interface and personal assistant support. 9 out of 17 people use it because of the interface.", "No current app or website has solved buying and selling from a verified, trusted source. The process is still unclear and not user-friendly."], "quote": "", "quoteBy": ""}, "quant": {"title": "Quantitative research", "methods": ["1:1 user interviews", "Surveys"], "who": "17–28 responses per question", "context": "Apart from competitor analysis, I used two research methods to uncover pain points and opportunities: primary research through 1:1 user interviews, and secondary research through surveys.", "stats": [{"v": "40%", "l": "(8 of 20) would prefer an EMI calculator in the app for easy calculations"}, {"v": "35%", "l": "(10 of 28) want the app to look aesthetic"}, {"v": "53%", "l": "(9 of 17) use Cars24 because of its user-friendly interface"}]}, "researchSub": "Competitor analysis showed what the market was missing, and interviews and surveys showed what buyers and sellers wanted instead.", "insights": [["Booking a test drive asks too much", "Unnecessary information is required just to book a test drive."], ["Interfaces are confusing", "Some car apps have confusing interfaces, and people don’t have an app with a minimal one."], ["Trust is missing", "People can’t tell whether a seller or buyer is genuine."], ["Information is scattered", "Car details online are uncategorized, which adds cognitive load when comparing models."]], "persona": {"name": "Ranjan Bhardwaj", "role": "UX Designer · 21 · Mumbai · B.Tech", "goals": "Single and financially stable, Ranjan wants to buy a car. He researched cars on Google, compared models and spent a whole month visiting cars before buying one. Today he commutes 40–50 km to work by public transport.", "pains": "Lots of uncategorized information online, trusting a salesperson, and the cognitive load of scattered information."}, "journeyLabel": "User journey · from homepage to booking a test drive", "journey": [["Homepage", "Creating a profile is time-consuming. Opportunity: make the Choose Location tab bigger."], ["Listing page", "Filters are repetitive. Opportunity: limit them to the search bar."], ["Product page", "Seller details are unclear. Opportunity: show clearer information about the seller."], ["Booking page", "Too much information is needed to book a test drive, and there’s no EMI option on financing. Opportunity: make booking a test drive easier."]], "featuresTitle": "Features & functionalities to resolve user needs", "features": [["Verified profiles", "Verified accounts for both buyers and sellers, so people know who they’re dealing with."], ["Categorized information", "Car details organised into clear sections instead of scattered across the web."], ["EMI calculator", "Work out financing right in the app, as 40% of people asked for."]], "aims": ["Categorizing information.", "Trusted salesperson.", "Filtered queries."], "design": [["Task flows", "Booking a test drive and selling a car", "16 / 10"], ["Sketches", "Paper sketches of the core screens", "16 / 10"], ["Visual design", "Final high-fidelity UI", "1512 / 908"]]},
gallery: [{ label: 'App concept artwork', ratio: '6 / 5', video: false }],
takeaway: 'Clear listings and a trustworthy flow make it much easier to navigate the second-hand car market with confidence.'
}
];

const prepUX = (u: UXRaw) => {
  const n = (i: number) => String(i + 1);
  return {
    problem: u.problem,
    goals: u.goals.map((t, i) => ({ t, n: n(i) })),
    process: u.process.map((s, i) => ({ n: '0' + (i + 1), t: s[0], b: s[1] })),
    quali: { title: 'Qualitative', points: [] as string[], ...u.quali },
    quant: { title: 'Quantitative', context: '', ...u.quant },
    hasPoints: !!(u.quali.points && u.quali.points.length),
    hasQuote: !!u.quali.quote,
    hasContext: !!u.quant.context,
    journeyLabel: u.journeyLabel || 'User journey',
    featuresTitle: u.featuresTitle || '',
    features: (u.features || []).map((s) => ({ t: s[0], b: s[1] })),
    aims: u.aims || [],
    hasFeatures: !!(u.features && u.features.length),
    researchSub: u.researchSub || 'Two lenses on the same problem: talking to people to understand why, and surveying at scale to understand how many.',
    insights: u.insights.map((s, i) => ({ n: n(i), t: s[0], b: s[1] })),
    persona: u.persona,
    journey: u.journey.map((s, i) => ({ n: 'Stage ' + (i + 1), stage: s[0], pain: s[1] })),
    design: u.design.map((s) => ({ t: s[0], b: s[1], ratio: s[2] })),
  };
};
const EMPTY_UX: ReturnType<typeof prepUX> = { problem: '', goals: [], process: [], quali: { title: '', methods: [], who: '', quote: '', quoteBy: '', points: [] }, quant: { title: '', methods: [], who: '', context: '', stats: [] }, hasPoints: false, hasQuote: false, hasContext: false, journeyLabel: '', featuresTitle: '', features: [], aims: [], hasFeatures: false, researchSub: '', insights: [], persona: { name: '', role: '', goals: '', pains: '' }, journey: [], design: [] };

/** Port of the CaseStudy.dc.html Component. The `project` prop / picked state is the /work/:slug route. */
/** Takeaway words: each one rises out of a blur, 39ms after the one before. */
const TAKE_WORD = {
  out: { opacity: 0, y: 18, filter: 'blur(8px)', transition: { duration: 0.2 } },
  in: (i: number) => ({ opacity: 1, y: 0, filter: 'blur(0px)', transition: { ...SPRING.soft, delay: i * 0.039 } }),
};

/**
 * Motion (the entrance/scroll-reveal driver and reduced-motion handling) is set up here rather than for the whole app,
 * so its code ships with this page's chunk instead of slowing the lock screen.
 */
export default function CaseStudy() {
  return <MotionRoot><CaseStudyPage /></MotionRoot>;
}

function CaseStudyPage() {
  const { slug = '' } = useParams();
  if (!SLUGS[slug]) return <Navigate to="/work/dzap" replace />;
  return <CaseStudyView cur={SLUGS[slug]} />;
}

function CaseStudyView({ cur }: { cur: string }) {
  useTitle('Aditya Aurodipta — Case study');
  const navigate = useNavigate();
  const [seen, setSeen] = useState(false);
  const seenRef = useRef(false);
  const takeEl = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => { window.scrollTo(0, 0); }, []);
  // On phones the tab row scrolls sideways: keep the current project's tab in view.
  const tabsEl = useRef<HTMLDivElement | null>(null);
  const firstTabs = useRef(true);
  const tabInd = useTabIndicator(tabsEl, cur);
  useEffect(() => {
    scrollTabIntoView(tabsEl.current, !firstTabs.current);
    firstTabs.current = false;
  }, [cur]);
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    try {
      io = new IntersectionObserver((es) => {
        es.forEach((e) => {
          if (e.isIntersecting !== seenRef.current) { seenRef.current = e.isIntersecting; setSeen(e.isIntersecting); }
        });
      }, { threshold: 0.35 });
      if (takeEl.current) io.observe(takeEl.current);
    } catch {
      seenRef.current = true; setSeen(true);
    }
    return () => { try { io?.disconnect(); } catch { /* noop */ } };
  }, []);

  // renderVals()
  let idx = 0;
  P.forEach((x, i) => { if (x.id === cur) idx = i; });

  // Everything below the header rises in when the page opens and on each project switch. A layout effect, so the
  // new project never paints in place first.
  const bodyEl = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const el = bodyEl.current;
    if (!el || prefersReducedMotion()) return;
    const a = animate(el, { opacity: [0, 1], y: [10, 0] }, SPRING.swap);
    return () => a.stop();
  }, [idx]);
  const pick = (id: string) => () => {
    navigate('/work/' + slugOf(id));
    try { document.getElementById('cs-top')?.scrollIntoView({ behavior: 'smooth' }); } catch { /* noop */ }
  };
  const raw = P[idx];
  const p = {
    ...raw,
    hasGallery: raw.gallery.length > 0,
    isUX: !!raw.ux,
    isBrand: !raw.ux,
    ux: raw.ux ? prepUX(raw.ux) : EMPTY_UX,
    meta: raw.meta.map((m, i) => ({ ...m, delay: (455 + i * 63) + 'ms' })),
    sections: raw.sections.map((s, i) => {
      const words = s.title.split(' ');
      const last = words.slice(-1)[0];
      return {
        ...s,
        num: '0' + (i + 1),
        t1: words.slice(0, -1).join(' '),
        t2: last.charAt(0).toUpperCase() + last.slice(1),
        hasCards: !!(s.cards && s.cards.length),
        cards: (s.cards || []).map((t, j) => ({ t, n: String(j + 1) })),
        hasMedia: !!s.media,
        media: s.media || '',
        ratio: s.ratio || '16 / 9',
      };
    }),
  };
  const isDZap = raw.id === 'DZap';
  const isLMS = raw.id === 'LMS';
  const isCarPanda = raw.id === 'Car Panda';
  const isHeadroom = raw.id === 'Headroom';
  const setTake = (el: HTMLParagraphElement | null) => { takeEl.current = el; };
  const takeWords = raw.takeaway.split(' ');
  const tabs = P.map((x) => { const a = x.id === raw.id; return { label: x.name, color: x.color, color2: x.color2, pick: pick(x.id), active: a, bg: a ? '#FFFFFF' : 'transparent', fg: a ? '#15161C' : '#FFFFFF' }; });
  const others = P.filter((x) => x.id !== raw.id).map((x) => ({ name: x.title, kind: x.kind, year: x.year, color: x.color, color2: x.color2, ink: x.ink, pick: pick(x.id) }));

  return (
    <div id="cs-top" className="page-case" style={{ position: "relative", fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", color: "#15161C", background: "#F4F4F8", minHeight: "100vh" }}>
      <header className="a-drop" style={{ position: "sticky", top: "0", zIndex: "10", background: "rgba(21,22,28,0.92)", backdropFilter: "blur(16px)", color: "#FFFFFF" }}>
        <div aria-hidden="true" className="progress" style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "3px", transform: "scaleX(0)", transformOrigin: "left", background: p.color }} />
        <div className="cs-bar" style={{ maxWidth: "1280px", margin: "0 auto", padding: "10px 32px", boxSizing: "border-box", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "10px 20px" }}>
          <div className="cs-bar-left" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <Link to="/desktop" className="cs-back" aria-label="Back to desktop" style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "40px", padding: "0 14px", borderRadius: "8px", background: "rgba(255,255,255,0.1)", color: "#FFFFFF", fontSize: "13px", fontWeight: "600", textDecoration: "none" }}>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              <span className="cs-back-text">Desktop</span>
            </Link>
            <span className="cs-bar-label" style={{ fontSize: "13px", color: "#B9BBCC" }}>Case Study Viewer</span>
          </div>
          <div ref={tabsEl} role="tablist" aria-label="Case studies" className="cs-tabs tab-row" style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            <span ref={tabInd} aria-hidden="true" className="tab-ind" style={{ borderRadius: "8px", background: "#FFFFFF" }} />
            {tabs.map((tab, i) => (
              <Fragment key={i}>
                <button type="button" role="tab" className="press" aria-selected={tab.active} onClick={tab.pick} style={{ display: "flex", alignItems: "center", gap: "8px", minHeight: "40px", padding: "0 14px", border: "0", borderRadius: "8px", background: "transparent", color: tab.fg, fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>
                  <FolderIcon color={tab.color} color2={tab.color2} open={tab.active} />
                  {tab.label}
                </button>
              </Fragment>
            ))}
          </div>
          <a data-magnetic href="https://calendly.com/workwith-adiiityaa/30min" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", minHeight: "40px", padding: "0 16px", borderRadius: "8px", background: "#FFFFFF", color: "#15161C", fontSize: "13px", fontWeight: "600", textDecoration: "none" }} className="press cs-talk">Let’s talk</a>
        </div>
      </header>
      <div ref={bodyEl} className="cs-body">
      <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "72px 32px 40px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "28px" }}>
        <div className="a-up" style={{ "--d": "105ms", display: "flex", alignItems: "center", gap: "12px", fontSize: "14px", color: "#4A4C5C" }}>
          <svg aria-hidden="true" width="28" height="24" viewBox="0 0 48 42">
            <path d="M2 7a5 5 0 0 1 5-5h12l5 5h17a5 5 0 0 1 5 5v23a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={p.color2} />
            <path d="M2 14a3 3 0 0 1 3-3h38a3 3 0 0 1 3 3v21a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={p.color} />
          </svg>
          <span>Projects</span>
          <span aria-hidden="true">›</span>
          <span style={{ fontWeight: "600", color: "#15161C" }}>{p.name}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div className="a-up" style={{ "--d": "182ms", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px" }}>
            <span style={{ fontSize: "14px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>{p.kind}</span>
            {raw.closed && <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", letterSpacing: "0.04em", textTransform: "uppercase", color: "#4A4C5C", background: "#FFFFFF", border: "1px solid #DCDDE8", borderRadius: "999px", padding: "4px 10px" }}><span aria-hidden="true" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#9A9CB0" }} />No longer operating</span>}
          </div>
          <h1 className="a-up" style={{ "--d": "259ms", margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontWeight: "600", fontSize: "clamp(44px, 6vw, 88px)", lineHeight: "0.98", letterSpacing: "-0.04em" }}>{p.title}</h1>
          <p className="a-up" style={{ "--d": "336ms", margin: "0", fontSize: "21px", lineHeight: "1.55", color: "#34364A", maxWidth: "940px" }}>{p.intro}</p>
          {p.note && (
            <p className="a-up" style={{ "--d": "378ms", margin: "0", display: "flex", gap: "10px", alignItems: "flex-start", padding: "14px 16px", borderRadius: "12px", background: "#FFFFFF", border: "1px solid #E3E4EE", fontSize: "15px", lineHeight: "1.5", color: "#34364A", maxWidth: "940px", boxSizing: "border-box" }}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={p.ink} strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: "2px" }}><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5v.01" /></svg>
              <span>{p.note}</span>
            </p>
          )}
          {raw.tags && (
            <ul className="a-up" aria-label="Tags" style={{ "--d": "395ms", margin: "0", padding: "0", listStyle: "none", display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {raw.tags.map((t) => <li key={t} style={{ fontSize: "14px", fontWeight: "500", padding: "7px 13px", borderRadius: "999px", background: p.soft, color: p.ink }}>{t}</li>)}
            </ul>
          )}
        </div>
        <dl className="a-up" style={{ "--d": "413ms", margin: "8px 0 0", display: "grid", gridTemplateColumns: balancedColumns(p.meta.length, 160, 1), gap: "1px", background: "#DCDDE8", border: "1px solid #DCDDE8", borderRadius: "14px", overflow: "hidden" }}>
          {p.meta.map((m, i) => (
            <Fragment key={i}>
              <div className="a-pop" style={{ "--d": m.delay, background: "#FFFFFF", padding: "18px 20px", display: "flex", flexDirection: "column", gap: "6px" }}>
                <dt style={{ fontSize: "12px", fontWeight: "600", letterSpacing: "0.06em", textTransform: "uppercase", color: "#4A4C5C" }}>{m.k}</dt>
                <dd style={{ margin: "0", fontSize: "16px", fontWeight: "600" }}>{m.v}</dd>
              </div>
            </Fragment>
          ))}
        </dl>
      </section>
      <section aria-label="Cover" style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 32px", boxSizing: "border-box" }}>
        {isDZap && (
          <>
            <div className="zoom">
              <img src="/media/dzap-cover.webp" alt="DZap cover: Product & Marketing design, Product Design Lead, with the DZap Trade app and developer landing page" width="1920" height="1440" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "20px", background: "#EEF0F6" }} />
            </div>
          </>
        )}
        {isLMS && (
          <>
            <div className="zoom">
              <img src="/media/lms-cover.webp" alt="LMS cover: Product design, case study on a learning management system for MyCaptain, with the dashboard and course screens" width="1920" height="1440" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "20px", background: "#EEF0F6" }} />
            </div>
          </>
        )}
        {isHeadroom && (
          <div className="zoom">
            <img src="/media/headroom-cover-v2.jpg" alt="Headroom cover: See how much room you have left. A macOS notch widget for tracking AI budgets, with budget left for Claude 73%, ChatGPT 38% and Perplexity 58%, and the widget under a MacBook notch" width="1920" height="1440" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "20px", background: "#121A17" }} />
          </div>
        )}
        {isCarPanda && (
          <>
            <div className="zoom">
              <img src="/media/carpanda-cover.jpg" alt="Car Panda cover: Product design, case study on CarPanda, a second-hand car buy and sell app, with the car listing screen on an iPhone" width="1881" height="1410" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "20px", background: "#EEF0F6" }} />
            </div>
          </>
        )}
      </section>
      {p.isBrand && !isHeadroom && (
        <>
          <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "88px" }}>
            {p.sections.map((s, i) => (
              <Fragment key={i}>
                <div className="reveal cp-sec">
                  <div className="cp-sec-head" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>{s.num} · {s.t1} {s.t2}</span>
                    <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.08", letterSpacing: "-0.02em" }}>
                      {s.t1}{" "}
                      <span style={{ color: p.hl, fontSize: "1.12em" }}>{s.t2}</span>
                    </h2>
                  </div>
                  <div className="cp-sec-body" style={{ gap: "22px" }}>
                    <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.7", color: "#2A2C3C" }}>{s.body}</p>
                    {s.hasCards && (
                      <>
                        <div style={{ display: "grid", gridTemplateColumns: balancedColumns(s.cards.length, s.cards.length === 4 ? 360 : 230, 12), gap: "12px" }}>
                          {s.cards.map((c, i) => (
                            <Fragment key={i}>
                              <div className="reveal-pop lift" style={{ padding: "18px", borderRadius: "12px", background: "#FFFFFF", border: "1px solid #E3E4EE", display: "flex", flexDirection: "column", gap: "10px" }}>
                                <span aria-hidden="true" style={{ width: "28px", height: "28px", borderRadius: "8px", background: p.soft, color: p.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk', sans-serif", fontSize: "13px", fontWeight: "700" }}>{c.n}</span>
                                <span style={{ fontSize: "15px", fontWeight: "600", lineHeight: "1.4" }}>{c.t}</span>
                              </div>
                            </Fragment>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </Fragment>
            ))}
          </section>
        </>
      )}
      {/* Car Panda follows its own Notion-based structure (data/carPanda.ts) instead of the shared UX template. */}
      {isCarPanda && <CarPandaBody c={{ ink: p.ink, hl: p.hl, soft: p.soft, color: p.color }} />}
      {/* Headroom follows its Behance case study's sections (data/headroom.ts). */}
      {isHeadroom && <HeadroomBody c={{ ink: p.ink, hl: p.hl, soft: p.soft, color: p.color }} />}
      {p.isUX && !isCarPanda && (
        <>
          <section className="reveal cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
            <div className="cp-sec-head" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>01 · Overview</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                The{" "}
                <span style={{ color: p.hl, fontSize: "1.12em" }}>problem</span>
              </h2>
            </div>
            <div className="cp-sec-body">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: "16px" }}>
              <div className="lift" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "28px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", color: "#4A4C5C" }}>Problem statement</span>
                <p style={{ margin: "0", fontSize: "20px", lineHeight: "1.55", color: "#15161C" }}>{p.ux.problem}</p>
              </div>
              <div className="lift" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", color: "#4A4C5C" }}>Goals</span>
                <ol style={{ margin: "0", padding: "0", listStyle: "none", display: "flex", flexDirection: "column", gap: "12px" }}>
                  {p.ux.goals.map((g, i) => (
                    <Fragment key={i}>
                      <li style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                        <span aria-hidden="true" style={{ width: "26px", height: "26px", flexShrink: "0", borderRadius: "8px", background: p.soft, color: p.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700" }}>{g.n}</span>
                        <span style={{ fontSize: "17px", lineHeight: "1.5" }}>{g.t}</span>
                      </li>
                    </Fragment>
                  ))}
                </ol>
              </div>
            </div>
            </div>
          </section>
          <section className="reveal cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
            <div className="cp-sec-head" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>02 · Process</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                How I{" "}
                <span style={{ color: p.hl, fontSize: "1.12em" }}>approached it</span>
              </h2>
            </div>
            <div className="cp-sec-body">
            <ol style={{ margin: "0", padding: "0", listStyle: "none", display: "grid", gridTemplateColumns: balancedColumns(p.ux.process.length, 180, 12), gap: "12px" }}>
              {p.ux.process.map((st, i) => (
                <Fragment key={i}>
                  <li className="reveal-pop lift" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "20px", display: "flex", flexDirection: "column", gap: "10px", position: "relative" }}>
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "30px", fontWeight: "600", color: p.ink }}>{st.n}</span>
                    <span style={{ fontSize: "17px", fontWeight: "700" }}>{st.t}</span>
                    <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#4A4C5C" }}>{st.b}</span>
                  </li>
                </Fragment>
              ))}
            </ol>
            </div>
          </section>
          <section className="reveal cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
            <div className="cp-sec-head" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>03 · Research</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                Qualitative &{" "}
                <span style={{ color: p.hl, fontSize: "1.12em" }}>quantitative</span>
              </h2>
              <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#34364A" }}>{p.ux.researchSub}</p>
            </div>
            <div className="cp-sec-body">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 440px), 1fr))", gap: "16px" }}>
              <div className="lift" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "28px", display: "flex", flexDirection: "column", gap: "18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "20px", fontWeight: "700" }}>{p.ux.quali.title}</span>
                  <span style={{ fontSize: "14px", color: "#4A4C5C" }}>{p.ux.quali.who}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {p.ux.quali.methods.map((mt, i) => (
                    <Fragment key={i}>
                      <span style={{ fontSize: "13px", fontWeight: "500", padding: "6px 12px", borderRadius: "999px", background: p.soft, color: p.ink }}>{mt}</span>
                    </Fragment>
                  ))}
                </div>
                {p.ux.hasPoints && (
                  <>
                    <ul style={{ margin: "0", padding: "0", listStyle: "none", display: "flex", flexDirection: "column", gap: "12px" }}>
                      {p.ux.quali.points.map((pt, i) => (
                        <Fragment key={i}>
                          <li style={{ display: "flex", gap: "12px", alignItems: "flex-start", fontSize: "16px", lineHeight: "1.5" }}>
                            <span aria-hidden="true" style={{ color: p.ink, fontWeight: "700" }}>→</span>
                            <span>{pt}</span>
                          </li>
                        </Fragment>
                      ))}
                    </ul>
                  </>
                )}
                {p.ux.hasQuote && (
                  <>
                    <blockquote style={{ margin: "0", padding: "20px 22px", borderRadius: "12px", background: "#F4F4F8", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <p style={{ margin: "0", fontFamily: "'Instrument Serif', Georgia, serif", fontStyle: "italic", fontSize: "24px", lineHeight: "1.35", color: "#15161C" }}>“{p.ux.quali.quote}”</p>
                      <span style={{ fontSize: "13px", color: "#4A4C5C" }}>{p.ux.quali.quoteBy}</span>
                    </blockquote>
                  </>
                )}
              </div>
              <div className="lift" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "28px", display: "flex", flexDirection: "column", gap: "18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "20px", fontWeight: "700" }}>{p.ux.quant.title}</span>
                  <span style={{ fontSize: "14px", color: "#4A4C5C" }}>{p.ux.quant.who}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {p.ux.quant.methods.map((mt, i) => (
                    <Fragment key={i}>
                      <span style={{ fontSize: "13px", fontWeight: "500", padding: "6px 12px", borderRadius: "999px", background: p.soft, color: p.ink }}>{mt}</span>
                    </Fragment>
                  ))}
                </div>
                {p.ux.hasContext && (
                  <>
                    <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#34364A" }}>{p.ux.quant.context}</p>
                  </>
                )}
                <div style={{ display: "grid", gridTemplateColumns: balancedColumns(p.ux.quant.stats.length, 150, 10), gap: "10px" }}>
                  {p.ux.quant.stats.map((sx, i) => (
                    <Fragment key={i}>
                      <div style={{ padding: "16px", borderRadius: "12px", background: "#F4F4F8", display: "flex", flexDirection: "column", gap: "6px" }}>
                        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "34px", fontWeight: "600", color: p.hl }}>{sx.v}</span>
                        <span style={{ fontSize: "13px", lineHeight: "1.45", color: "#34364A" }}>{sx.l}</span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
            </div>
          </section>
          <section className="reveal cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
            <div className="cp-sec-head" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>04 · Synthesis</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                Key{" "}
                <span style={{ color: p.hl, fontSize: "1.12em" }}>insights</span>
              </h2>
            </div>
            <div className="cp-sec-body">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: "14px" }}>
              {p.ux.insights.map((ins, i) => (
                <Fragment key={i}>
                  <div className="reveal-pop lift" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "12px", borderTop: `4px solid ${p.color}` }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: p.ink }}>Insight {ins.n}</span>
                    <span style={{ fontSize: "19px", fontWeight: "700", lineHeight: "1.3" }}>{ins.t}</span>
                    <span style={{ fontSize: "15px", lineHeight: "1.55", color: "#4A4C5C" }}>{ins.b}</span>
                  </div>
                </Fragment>
              ))}
            </div>
            </div>
          </section>
          <section className="reveal cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
            <div className="cp-sec-head" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>05 · Users</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                Persona &{" "}
                <span style={{ color: p.hl, fontSize: "1.12em" }}>journey</span>
              </h2>
            </div>
            <div className="cp-sec-body">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" }}>
              <div className="lift" style={{ flex: "1 1 300px", background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ fontSize: "18px", fontWeight: "700" }}>{p.ux.persona.name}</span>
                    <span style={{ fontSize: "14px", color: "#4A4C5C" }}>{p.ux.persona.role}</span>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", color: "#4A4C5C" }}>Goals</span>
                  <span style={{ fontSize: "15px", lineHeight: "1.5" }}>{p.ux.persona.goals}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", color: "#4A4C5C" }}>Frustrations</span>
                  <span style={{ fontSize: "15px", lineHeight: "1.5" }}>{p.ux.persona.pains}</span>
                </div>
              </div>
              <div style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px", flex: "999 1 560px", minWidth: "0" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", color: "#4A4C5C" }}>{p.ux.journeyLabel}</span>
                <ol style={{ margin: "0", padding: "0", listStyle: "none", display: "grid", gridTemplateColumns: balancedColumns(p.ux.journey.length, 140, 10), gap: "10px" }}>
                  {p.ux.journey.map((j, i) => (
                    <Fragment key={i}>
                      <li style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "14px", borderRadius: "12px", background: "#F4F4F8" }}>
                        <span style={{ fontSize: "12px", fontWeight: "700", color: p.ink }}>{j.n}</span>
                        <span style={{ fontSize: "16px", fontWeight: "700" }}>{j.stage}</span>
                        <span style={{ fontSize: "13px", lineHeight: "1.45", color: "#4A4C5C" }}>{j.pain}</span>
                      </li>
                    </Fragment>
                  ))}
                </ol>
              </div>
            </div>
            </div>
          </section>
          {isLMS && (
            <section className="reveal cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
              <div className="cp-sec-head" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>06 · Design System</span>
                <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                  Design{" "}
                  <span style={{ color: p.hl, fontSize: "1.12em" }}>System</span>
                </h2>
              </div>
              <div className="cp-sec-body">
              <div className="cs-ds">
                {LMS_DESIGN_SYSTEM.map((d) => (
                  <figure key={d.src} className={'reveal-pop' + (d.wide ? ' cs-ds-wide' : '')} style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift cs-ds-board" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", overflow: "hidden" }}>
                      {d.boardTitle && <span className="cs-ds-board-title" aria-hidden="true">{d.boardTitle}</span>}
                      <img src={d.src} alt={d.alt} width={d.w} height={d.h} loading="lazy" decoding="async" style={{ display: "block", width: "100%", height: "auto" }} />
                    </div>
                    <figcaption style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700" }}>{d.title}</span>
                      <span style={{ fontSize: "14px", color: "#4A4C5C" }}>{d.note}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
              </div>
            </section>
          )}
          <section className="reveal cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
            <div className="cp-sec-head" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>{isLMS ? '07' : '06'} · Design</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                From structure to{" "}
                <span style={{ color: p.hl, fontSize: "1.12em" }}>screens</span>
              </h2>
            </div>
            <div className="cp-sec-body">
            {p.ux.hasFeatures && (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "stretch" }}>
                  <div style={{ flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "#4A4C5C" }}>{p.ux.featuresTitle}</span>
                    <div style={{ display: "grid", gridTemplateColumns: balancedColumns(p.ux.features.length, 180, 12), gap: "12px" }}>
                      {p.ux.features.map((ft, i) => (
                        <Fragment key={i}>
                          <div className="reveal-pop lift" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
                            <span style={{ fontSize: "17px", fontWeight: "700" }}>{ft.t}</span>
                            <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#4A4C5C" }}>{ft.b}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div style={{ flex: "1 1 280px", padding: "20px", borderRadius: "16px", background: "#15161C", color: "#FFFFFF", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: p.onDark }}>My aims for the solution</span>
                    <ul style={{ margin: "0", padding: "0", listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                      {p.ux.aims.map((am, i) => (
                        <Fragment key={i}>
                          <li style={{ display: "flex", gap: "10px", fontSize: "15px", lineHeight: "1.45" }}>
                            <span aria-hidden="true" style={{ color: p.onDark }}>→</span>
                            <span>{am}</span>
                          </li>
                        </Fragment>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            )}
            <div className="cs-gallery cs-gallery--end">
              {isLMS && (
                <>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/media/lms-hifi-wireframes.png" alt="High-fidelity wireframes of the LMS: dashboard, personal messages, group chat and live session screens" width="1294" height="1000" loading="lazy" decoding="async" style={{ display: "block", width: "100%", height: "auto", objectFit: "contain", borderRadius: "16px", background: "#282828" }} />
                    </div>
                    <figcaption style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700" }}>High-fidelity wireframes</span>
                      <span style={{ fontSize: "14px", color: "#4A4C5C" }}>Dashboard, inbox, cohort chat and live session</span>
                    </figcaption>
                  </figure>
                </>
              )}
            </div>
            {isLMS && (
              <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="lift" style={{ position: "relative" }}>
                  <video src="/media/lms-ui-walkthrough.mp4" poster="/media/lms-ui-walkthrough.jpg" width="1540" height="1080" data-inview-play muted loop playsInline preload="none" aria-label="LMS UI walkthrough: signing in with a mobile number and OTP, then the dashboard with the course journey and to-do list" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "1540 / 1080", objectFit: "cover", borderRadius: "16px", background: "#D9634A" }} />
                </div>
                <figcaption style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "16px", fontWeight: "700" }}>Case Study UI walkthrough</span>
                  <span style={{ fontSize: "14px", color: "#4A4C5C" }}>Sign in with OTP, then the dashboard, course journey and to-do list</span>
                </figcaption>
              </figure>
            )}
            </div>
          </section>
          {isLMS && (
            <section className="reveal cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
              <div className="cp-sec-head" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>08 · Usability Testing</span>
                <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                  Usability testing{" "}
                  <span style={{ color: p.hl, fontSize: "1.12em" }}>reports</span>
                </h2>
              </div>
              <div className="cp-sec-body">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "16px" }}>
                {LMS_TESTING.stats.map((st) => (
                  <div key={st.v} className="reveal-pop lift" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "28px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "48px", fontWeight: "600", lineHeight: "1", color: p.hl }}>{st.v}</span>
                    <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#34364A" }}>{st.l}</span>
                  </div>
                ))}
              </div>
              <div style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "28px", display: "flex", flexDirection: "column", gap: "18px" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "#4A4C5C" }}>Reviews</span>
                <ul style={{ margin: "0", padding: "0", listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 440px), 1fr))", gap: "12px" }}>
                  {LMS_TESTING.quotes.map((qt) => (
                    <li key={qt.by} style={{ display: "flex", gap: "14px", alignItems: "flex-start", padding: "18px 20px", borderRadius: "12px", background: "#F4F4F8", borderLeft: `3px solid ${p.color}` }}>
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: "3px" }}><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="#F2A93B" /></svg>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                        <span style={{ fontSize: "17px", lineHeight: "1.45", color: "#15161C" }}>“{qt.q}”</span>
                        <span style={{ fontSize: "13px", color: "#4A4C5C" }}><span style={{ fontWeight: "700", color: p.ink }}>{qt.by}</span> · {qt.at}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              </div>
            </section>
          )}
        </>
      )}
      {p.hasGallery && (
        <>
          <section className="cs-media cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
            <div className="cp-sec-head">
              <h2 className="reveal" style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.08", letterSpacing: "-0.02em" }}>
                Photos &{" "}
                <span style={{ color: p.hl, fontSize: "1.12em" }}>videos</span>
              </h2>
            </div>
            <div className="cp-sec-body">
              <div className="cs-gallery">
                {isDZap && (
                  <>
                    <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div className="lift" style={{ position: "relative" }}>
                        <video src="/media/dzap-landing-walkthrough.mp4" poster="/media/dzap-landing-walkthrough.jpg" data-inview-play muted loop playsInline preload="none" aria-label="DZap landing page walkthrough: the developer landing page from the hero through the Pathfinder engine section" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#0B0C0E" }} />
                      </div>
                      <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>DZap Landing Page Walkthrough · video</figcaption>
                    </figure>
                    <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div className="lift" style={{ position: "relative" }}>
                        <video src="/media/dzap-feature-launch-astralis.mp4" poster="/media/dzap-feature-launch-astralis.jpg" data-inview-play muted loop playsInline preload="none" aria-label="DZap feature launch animation: Astralis chain added to the Select Chain menu" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                      </div>
                      <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Feature launch animation · video</figcaption>
                    </figure>
                    <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div className="lift" style={{ position: "relative" }}>
                        <video src="/media/dzap-campaign-solana-earn.mp4" poster="/media/dzap-campaign-solana-earn.jpg" data-inview-play muted loop playsInline preload="none" aria-label="DZap campaign motion graphic: A new standard for earning on Solana" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                      </div>
                      <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Campaign motion graphic · video</figcaption>
                    </figure>
                    <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div className="lift" style={{ position: "relative" }}>
                        <img src="/media/dzap-product-showcase.webp" alt="DZap Trade screen: swap card with Pay and Receive token pickers, a Private Swap toggle and a Connect button" loading="lazy" decoding="async" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                      </div>
                      <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Product showcase</figcaption>
                    </figure>
                  </>
                )}
              </div>
            </div>
          </section>
        </>
      )}
      {reviewsFor(raw.id).length > 0 && (
        <section className="cp-sec" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box" }}>
          <div className="cp-sec-head">
            <h2 className="reveal" style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 2.6vw, 38px)", fontWeight: "600", lineHeight: "1.08", letterSpacing: "-0.02em" }}>
              Comments and{" "}
              <span style={{ color: p.hl, fontSize: "1.12em" }}>reviews</span>
            </h2>
          </div>
          <div className="cp-sec-body">
              <ul style={{ margin: "0", padding: "0", listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "16px" }}>
                {reviewsFor(raw.id).map((rv, i) => (
                  <li key={i} className="reveal-pop lift" style={{ background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "20px" }}>
                    <blockquote style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#15161C" }}>“{rv.quote}”</blockquote>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      {rv.photo
                        ? <img src={rv.photo} alt="" width="44" height="44" style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover", flexShrink: "0" }} />
                        : <span aria-hidden="true" style={{ width: "44px", height: "44px", borderRadius: "50%", flexShrink: "0", background: p.soft, color: p.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "700" }}>{initials(rv.name)}</span>}
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                        <span style={{ fontSize: "15px", fontWeight: "700" }}>{rv.name}</span>
                        <span style={{ fontSize: "13px", color: "#4A4C5C" }}>
                          {rv.role}
                          {rv.handle && <>{" · "}{rv.handle === 'handle' ? '@handle' : <a href={`https://x.com/${rv.handle}`} target="_blank" rel="noreferrer" style={{ color: p.ink, fontWeight: "600", textDecoration: "none" }}>@{rv.handle}</a>}</>}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
          </div>
        </section>
      )}
      <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "72px 32px", boxSizing: "border-box" }}>
        <div className="reveal" style={{ borderRadius: "24px", background: "#15161C", color: "#FFFFFF", padding: "clamp(32px, 5vw, 64px)", display: "flex", flexDirection: "column", gap: "18px" }}>
          <span style={{ fontSize: "14px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.onDark }}>Takeaway</span>
          <p ref={setTake} aria-label={p.takeaway} data-no-reveal style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(26px, 3vw, 40px)", fontWeight: "500", lineHeight: "1.2", letterSpacing: "-0.02em", maxWidth: "960px" }}>
            {/* Word by word as the takeaway scrolls into view; it un-reveals when it leaves, so it plays again. */}
            {takeWords.map((w, i) => (
              <motion.span key={i} aria-hidden="true" className="tw" variants={TAKE_WORD} custom={i} initial="out" animate={seen ? 'in' : 'out'}>{w}</motion.span>
            ))}
          </p>
        </div>
      </section>
      <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "24px 32px 96px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "24px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "12px" }}>
          <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "28px", fontWeight: "600", letterSpacing: "-0.02em" }}>More projects</h2>
          <Link to="/desktop" style={{ fontSize: "15px", fontWeight: "600" }}>Back to desktop</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: balancedColumns(others.length, 240, 16), gap: "16px" }}>
          {others.map((o, i) => (
            <Fragment key={i}>
              <button type="button" className="reveal-pop lift wiggle" onClick={o.pick} style={{ padding: "20px", borderRadius: "16px", border: "1px solid #DCDDE8", background: "#FFFFFF", color: "#15161C", textAlign: "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: "14px" }}>
                <svg aria-hidden="true" width="40" height="35" viewBox="0 0 48 42">
                  <path d="M2 7a5 5 0 0 1 5-5h12l5 5h17a5 5 0 0 1 5 5v23a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={o.color2} />
                  <path d="M2 14a3 3 0 0 1 3-3h38a3 3 0 0 1 3 3v21a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill={o.color} />
                </svg>
                <span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "20px", fontWeight: "600" }}>{o.name}</span>
                  <span style={{ fontSize: "14px", color: "#4A4C5C" }}>{o.kind} · {o.year}</span>
                </span>
                <span style={{ fontSize: "14px", fontWeight: "600", color: o.ink }}>Read case study →</span>
              </button>
            </Fragment>
          ))}
        </div>
      </section>
      <footer style={{ background: "#FFFFFF", borderTop: "1px solid #DCDDE8" }}>
        {/* No scroll reveal here: the footer ends the page, so a view-timeline fade could never finish and left it stuck half-faded. */}
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "48px 32px", boxSizing: "border-box", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "24px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "26px", fontWeight: "600", letterSpacing: "-0.02em" }}>
              Have a project in{" "}
              <span className="hl">mind</span>
              ?
            </span>
            <a href="mailto:workwith.adiiityaa@gmail.com" style={{ fontSize: "16px", fontWeight: "500" }}>workwith.adiiityaa@gmail.com</a>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <a data-magnetic href="https://calendly.com/workwith-adiiityaa/30min" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 18px", borderRadius: "8px", background: "#15161C", color: "#FFFFFF", fontSize: "14px", fontWeight: "600", textDecoration: "none" }} className="press">Book a 30-min call</a>
            <a href="https://www.linkedin.com/in/adityaaurodipta" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 16px", borderRadius: "8px", border: "1px solid #DCDDE8", color: "#15161C", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>LinkedIn</a>
            <a href="https://x.com/onchainadi" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 16px", borderRadius: "8px", border: "1px solid #DCDDE8", color: "#15161C", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>X</a>
            <a href="https://www.instagram.com/theidlewireframer/" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 16px", borderRadius: "8px", border: "1px solid #DCDDE8", color: "#15161C", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>Instagram</a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
