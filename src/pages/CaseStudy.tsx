import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTitle } from '../lib/ist';
import { scrollTabIntoView } from '../lib/scrollTabIntoView';
import { useTabIndicator } from '../lib/useTabIndicator';
import FolderIcon from '../components/FolderIcon';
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
  title: string; intro: string; note?: string; meta: { k: string; v: string }[]; cover: string;
  sections: { title: string; body: string; cards?: string[]; media?: string; ratio?: string }[];
  gallery: { label: string; ratio: string; video: boolean }[];
  takeaway: string; ux?: UXRaw;
};

/** Route slug ↔ project id (the design's `project` prop). */
const SLUGS: Record<string, string> = { dzap: 'DZap', buildbear: 'BuildBear', lms: 'LMS', carpanda: 'Car Panda' };
const slugOf = (id: string) => Object.keys(SLUGS).find((k) => SLUGS[k] === id) as string;

const P: ProjectRaw[] = [
{
id: 'DZap', name: 'DZap', year: '2025–26', kind: 'DeFi platform', color: '#7B6CF6', color2: '#5A4BD6', ink: '#5446CF', soft: '#ECEAFE', onDark: '#B7AEFF',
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
id: 'BuildBear', name: 'BuildBear', year: '2023–24', kind: 'Web3 developer SaaS', color: '#F2A93B', color2: '#D2861A', ink: '#9A5A08', soft: '#FDF0DC', onDark: '#FFC977',
title: 'BuildBear',
intro: 'BuildBear Labs was building “the GitHub of Web3”: production-grade testing environments where dApp teams could fork mainnet, test against real chain state and ship through CI/CD. As its product and marketing designer, I turned that deeply technical tooling into interfaces and stories developers could pick up quickly.',
note: 'BuildBear has since shut down. Product details here come from its public posts and my own work.',
meta: [{ k: 'Industry', v: 'Web3 developer tools' }, { k: 'Client', v: 'BuildBear Labs, Singapore' }, { k: 'Role', v: 'UI/UX & Marketing' }, { k: 'Timeline', v: 'Mar 2023 – Aug 2024' }],
cover: 'BuildBear product image',
sections: [
{ title: 'The product', body: 'Web3 teams were stuck with fragmented tools, unreliable public testnets and slow pipelines. BuildBear gave them persistent EVM sandboxes: fork mainnet or a testnet at an exact block, impersonate any account (contracts and whales included), and run tests in an isolated, customisable environment wired into CI/CD. Security researchers used the same sandboxes to replay known exploits and bug-bounty reports. At its peak it was trusted by teams like Consensys, Chainlink and Gelato, with 200k+ active sandboxes.', cards: ['Mainnet forking at any block', 'Account impersonation', 'Isolated EVM sandboxes', 'CI/CD for Web3'] },
{ title: 'Product design', body: 'BuildBear serves developers working with technical Web3 tooling. I focused on simplifying those technical concepts and improving user journeys, so the product felt approachable without losing depth. I also planned and implemented the design system that kept it consistent.', cards: ['Simplified technical concepts', 'Clearer user journeys', 'Design system'] },
{ title: 'Marketing design', body: 'Beyond the product, I designed marketing creatives, campaign visuals, landing pages and product announcements for social and promotional campaigns. 2023–24 brought a steady run of moments to design for: the Builder’s Mile-High Symposium “Solidity Meets AI” at ETHDenver, partner integrations like SolidityScan, Ethereum upgrade explainers such as Dencun, and customer stories from developers and auditors.', cards: ['ETHDenver symposium campaign', 'Partner and integration launches', 'Ecosystem explainers', 'Customer stories'] }
],
gallery: [{ label: 'Product interface', ratio: '3376 / 2108', video: false }, { label: 'Brand shape study', ratio: '6 / 5', video: false }],
takeaway: 'Good UX thinking and strong visual design together can bridge the gap between a technical product and the people who use it.'
},
{
id: 'LMS', name: 'LMS', year: '2022', kind: 'UX research case study', color: '#2BB3A3', color2: '#178F82', ink: '#0F7268', soft: '#DDF4F1', onDark: '#7FE0D3',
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
id: 'Car Panda', name: 'Car Panda', year: '2022', kind: 'UX research case study · Mobile', color: '#F07263', color2: '#CF5143', ink: '#A9372A', soft: '#FDE5E1', onDark: '#FFA79B',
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
export default function CaseStudy() {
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
  const isBuildBear = raw.id === 'BuildBear';
  const isLMS = raw.id === 'LMS';
  const isCarPanda = raw.id === 'Car Panda';
  const setTake = (el: HTMLParagraphElement | null) => { takeEl.current = el; };
  const takeWords = raw.takeaway.split(' ').map((w, i) => ({ w, d: (seen ? i * 39 : 0) + 'ms', op: seen ? '1' : '0', y: seen ? '0 0' : '0 18px', blur: seen ? 'blur(0)' : 'blur(8px)' }));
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
            <span aria-hidden="true" className="tab-ind" style={{ ...tabInd, borderRadius: "8px", background: "#FFFFFF" }} />
            {tabs.map((tab, i) => (
              <Fragment key={i}>
                <button type="button" role="tab" className="press" aria-selected={tab.active} onClick={tab.pick} style={{ display: "flex", alignItems: "center", gap: "8px", minHeight: "40px", padding: "0 14px", border: "0", borderRadius: "8px", background: "transparent", color: tab.fg, fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>
                  <FolderIcon color={tab.color} color2={tab.color2} open={tab.active} />
                  {tab.label}
                </button>
              </Fragment>
            ))}
          </div>
          <a href="https://calendly.com/workwith-adiiityaa/30min" style={{ display: "inline-flex", alignItems: "center", minHeight: "40px", padding: "0 16px", borderRadius: "8px", background: "#FFFFFF", color: "#15161C", fontSize: "13px", fontWeight: "600", textDecoration: "none" }} className="press cs-talk">Let’s talk</a>
        </div>
      </header>
      {/* Everything below the header fades/rises in on each project switch (CaseStudy.css). */}
      <div className={'cs-body cs-in-' + idx}>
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
          <span className="a-up" style={{ "--d": "182ms", fontSize: "14px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>{p.kind}</span>
          <h1 className="a-up" style={{ "--d": "259ms", margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontWeight: "600", fontSize: "clamp(44px, 6vw, 88px)", lineHeight: "0.98", letterSpacing: "-0.04em" }}>{p.title}</h1>
          <p className="a-up" style={{ "--d": "336ms", margin: "0", fontSize: "21px", lineHeight: "1.55", color: "#34364A", maxWidth: "760px" }}>{p.intro}</p>
          {p.note && <p className="a-up" style={{ "--d": "378ms", margin: "0", fontSize: "14px", lineHeight: "1.5", color: "#4A4C5C", maxWidth: "760px" }}>{p.note}</p>}
        </div>
        <dl className="a-up" style={{ "--d": "413ms", margin: "8px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1px", background: "#DCDDE8", border: "1px solid #DCDDE8", borderRadius: "14px", overflow: "hidden" }}>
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
        {isBuildBear && (
          <>
            <div className="zoom">
              <img src="/assets/placeholder.svg" alt="BuildBear product image" style={{ display: "block", width: "100%", aspectRatio: "16 / 8", objectFit: "cover", borderRadius: "20px", background: "#EEF0F6" }} />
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
        {isCarPanda && (
          <>
            <div className="zoom">
              <img src="/media/carpanda-cover.jpg" alt="Car Panda cover: Product design, case study on CarPanda, a second-hand car buy and sell app, with the car listing screen on an iPhone" width="1881" height="1410" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "20px", background: "#EEF0F6" }} />
            </div>
          </>
        )}
      </section>
      {p.isBrand && (
        <>
          <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "96px 32px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "64px" }}>
            {p.sections.map((s, i) => (
              <Fragment key={i}>
                <div className="reveal" style={{ display: "flex", flexWrap: "wrap", gap: "20px 64px" }}>
                  <div style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "15px", fontWeight: "600", color: p.ink }}>{s.num}</span>
                    <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "28px", fontWeight: "600", letterSpacing: "-0.02em" }}>
                      {s.t1}{" "}
                      <span style={{ color: "#3347E6", fontSize: "1.15em" }}>{s.t2}</span>
                    </h2>
                  </div>
                  <div style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "22px" }}>
                    <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.7", color: "#2A2C3C" }}>{s.body}</p>
                    {s.hasCards && (
                      <>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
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
      {p.isUX && (
        <>
          <section className="reveal" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "28px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "760px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>01 · Overview</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(30px, 3.2vw, 44px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                The{" "}
                <span style={{ color: "#3347E6", fontSize: "1.12em" }}>problem</span>
              </h2>
            </div>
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
          </section>
          <section className="reveal" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "28px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "760px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>02 · Process</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(30px, 3.2vw, 44px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                How I{" "}
                <span style={{ color: "#3347E6", fontSize: "1.12em" }}>approached it</span>
              </h2>
            </div>
            <ol style={{ margin: "0", padding: "0", listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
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
          </section>
          <section className="reveal" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "28px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "760px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>03 · Research</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(30px, 3.2vw, 44px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                Qualitative &{" "}
                <span style={{ color: "#3347E6", fontSize: "1.12em" }}>quantitative</span>
              </h2>
              <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#34364A" }}>{p.ux.researchSub}</p>
            </div>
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
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "10px" }}>
                  {p.ux.quant.stats.map((sx, i) => (
                    <Fragment key={i}>
                      <div style={{ padding: "16px", borderRadius: "12px", background: "#F4F4F8", display: "flex", flexDirection: "column", gap: "6px" }}>
                        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "34px", fontWeight: "600", color: "#3347E6" }}>{sx.v}</span>
                        <span style={{ fontSize: "13px", lineHeight: "1.45", color: "#34364A" }}>{sx.l}</span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
          </section>
          <section className="reveal" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "28px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "760px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>04 · Synthesis</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(30px, 3.2vw, 44px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                Key{" "}
                <span style={{ color: "#3347E6", fontSize: "1.12em" }}>insights</span>
              </h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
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
          </section>
          <section className="reveal" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "28px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "760px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>05 · Users</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(30px, 3.2vw, 44px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                Persona &{" "}
                <span style={{ color: "#3347E6", fontSize: "1.12em" }}>journey</span>
              </h2>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" }}>
              <div className="lift" style={{ flex: "1 1 300px", background: "#FFFFFF", border: "1px solid #E3E4EE", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  {isLMS && (
                    <>
                      <img src="/assets/placeholder.svg" alt="Persona photo" style={{ width: "64px", height: "64px", borderRadius: "50%", flexShrink: "0", objectFit: "cover", display: "block", background: "#EEF0F6" }} />
                    </>
                  )}
                  {isCarPanda && (
                    <>
                      <img src="/assets/placeholder.svg" alt="Persona photo" style={{ width: "64px", height: "64px", borderRadius: "50%", flexShrink: "0", objectFit: "cover", display: "block", background: "#EEF0F6" }} />
                    </>
                  )}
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
                <ol style={{ margin: "0", padding: "0", listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "10px" }}>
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
          </section>
          <section className="reveal" style={{ maxWidth: "1280px", margin: "0 auto", padding: "88px 32px 0", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "28px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "760px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.ink }}>06 · Design</span>
              <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(30px, 3.2vw, 44px)", fontWeight: "600", lineHeight: "1.05", letterSpacing: "-0.02em" }}>
                From structure to{" "}
                <span style={{ color: "#3347E6", fontSize: "1.12em" }}>screens</span>
              </h2>
            </div>
            {p.ux.hasFeatures && (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "stretch" }}>
                  <div style={{ flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "#4A4C5C" }}>{p.ux.featuresTitle}</span>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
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
                      <img src="/assets/placeholder.svg" alt="Sketches" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700" }}>Sketches</span>
                      <span style={{ fontSize: "14px", color: "#4A4C5C" }}>Dashboard, cohort chat and live session on paper</span>
                    </figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/media/lms-hifi-wireframes.png" alt="High-fidelity wireframes of the LMS: dashboard, personal messages, group chat and live session screens" width="1294" height="1000" loading="lazy" decoding="async" style={{ display: "block", width: "100%", height: "auto", objectFit: "contain", borderRadius: "16px", background: "#282828" }} />
                    </div>
                    <figcaption style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700" }}>High-fidelity wireframes</span>
                      <span style={{ fontSize: "14px", color: "#4A4C5C" }}>Dashboard, inbox, cohort chat and live session</span>
                    </figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Final UI" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700" }}>Final UI</span>
                      <span style={{ fontSize: "14px", color: "#4A4C5C" }}>Login, OTP, dashboard, journey, inbox, cohort chat and live session</span>
                    </figcaption>
                  </figure>
                </>
              )}
              {isCarPanda && (
                <>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Task flows for booking a test drive and selling a car" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700" }}>Task flows</span>
                      <span style={{ fontSize: "14px", color: "#4A4C5C" }}>Booking a test drive and selling a car</span>
                    </figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Paper sketches of the core screens" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700" }}>Sketches</span>
                      <span style={{ fontSize: "14px", color: "#4A4C5C" }}>Paper sketches of the core screens</span>
                    </figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Visual design" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700" }}>Visual design</span>
                      <span style={{ fontSize: "14px", color: "#4A4C5C" }}>Final high-fidelity UI</span>
                    </figcaption>
                  </figure>
                </>
              )}
            </div>
          </section>
        </>
      )}
      {p.hasGallery && (
        <>
          <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "64px 32px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "24px" }}>
            <h2 className="reveal" style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "28px", fontWeight: "600", letterSpacing: "-0.02em" }}>
              Photos &{" "}
              <span style={{ color: "#3347E6", fontSize: "1.12em" }}>videos</span>
            </h2>
            <div className="cs-gallery">
              {isDZap && (
                <>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Product UI screens" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Product UI screens</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Marketing creatives" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Marketing creatives</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <video src="/assets/video.mp4" poster="/assets/video-poster.png" autoPlay muted loop playsInline preload="metadata" aria-label="Product walkthrough" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Product walkthrough · video</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <video src="/media/dzap-feature-launch-astralis.mp4" poster="/media/dzap-feature-launch-astralis.jpg" autoPlay muted loop playsInline preload="metadata" aria-label="DZap feature launch animation: Astralis chain added to the Select Chain menu" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Feature launch animation · video</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <video src="/media/dzap-campaign-solana-earn.mp4" poster="/media/dzap-campaign-solana-earn.jpg" autoPlay muted loop playsInline preload="metadata" aria-label="DZap campaign motion graphic: A new standard for earning on Solana" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Campaign motion graphic · video</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Brand visual" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Brand visual</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/media/dzap-product-showcase.webp" alt="DZap Trade screen: swap card with Pay and Receive token pickers, a Private Swap toggle and a Connect button" loading="lazy" decoding="async" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Product showcase</figcaption>
                  </figure>
                </>
              )}
              {isBuildBear && (
                <>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Product interface" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Product interface</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Brand shape study" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Brand shape study</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <video src="/assets/video.mp4" poster="/assets/video-poster.png" autoPlay muted loop playsInline preload="metadata" aria-label="Product demo" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Product demo · video</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <video src="/assets/video.mp4" poster="/assets/video-poster.png" autoPlay muted loop playsInline preload="metadata" aria-label="Campaign reel" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Campaign reel · video</figcaption>
                  </figure>
                </>
              )}
              {isLMS && (
                <>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="Concept artwork" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Concept artwork</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <video src="/assets/video.mp4" poster="/assets/video-poster.png" autoPlay muted loop playsInline preload="metadata" aria-label="Prototype walkthrough" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Prototype walkthrough · video</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <video src="/assets/video.mp4" poster="/assets/video-poster.png" autoPlay muted loop playsInline preload="metadata" aria-label="Live session flow" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Live session flow · video</figcaption>
                  </figure>
                </>
              )}
              {isCarPanda && (
                <>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <img src="/assets/placeholder.svg" alt="App concept artwork" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>App concept artwork</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <video src="/assets/video.mp4" poster="/assets/video-poster.png" autoPlay muted loop playsInline preload="metadata" aria-label="Prototype walkthrough" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Prototype walkthrough · video</figcaption>
                  </figure>
                  <figure className="reveal-pop" style={{ margin: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="lift" style={{ position: "relative" }}>
                      <video src="/assets/video.mp4" poster="/assets/video-poster.png" autoPlay muted loop playsInline preload="metadata" aria-label="Buy and sell flow" style={{ display: "block", width: "100%", objectFit: "cover", borderRadius: "16px", background: "#EEF0F6" }} />
                    </div>
                    <figcaption style={{ fontSize: "14px", color: "#4A4C5C" }}>Buy & sell flow · video</figcaption>
                  </figure>
                </>
              )}
            </div>
          </section>
        </>
      )}
      <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "72px 32px", boxSizing: "border-box" }}>
        <div className="reveal" style={{ borderRadius: "24px", background: "#15161C", color: "#FFFFFF", padding: "clamp(32px, 5vw, 64px)", display: "flex", flexDirection: "column", gap: "18px" }}>
          <span style={{ fontSize: "14px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: p.onDark }}>Takeaway</span>
          <p ref={setTake} aria-label={p.takeaway} style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(26px, 3vw, 40px)", fontWeight: "500", lineHeight: "1.2", letterSpacing: "-0.02em", maxWidth: "960px" }}>
            {takeWords.map((w, i) => (
              <Fragment key={i}>
                <span aria-hidden="true" className="tw" style={{ transitionDelay: w.d, opacity: w.op, translate: w.y, filter: w.blur }}>{w.w}</span>
              </Fragment>
            ))}
          </p>
        </div>
      </section>
      <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "24px 32px 96px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "24px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "12px" }}>
          <h2 style={{ margin: "0", fontFamily: "'Space Grotesk', sans-serif", fontSize: "28px", fontWeight: "600", letterSpacing: "-0.02em" }}>More projects</h2>
          <Link to="/desktop" style={{ fontSize: "15px", fontWeight: "600" }}>Back to desktop</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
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
        <div className="reveal" style={{ maxWidth: "1280px", margin: "0 auto", padding: "48px 32px", boxSizing: "border-box", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "24px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "26px", fontWeight: "600", letterSpacing: "-0.02em" }}>
              Have a project in{" "}
              <span className="hl">mind</span>
              ?
            </span>
            <a href="mailto:workwith.adiiityaa@gmail.com" style={{ fontSize: "16px", fontWeight: "500" }}>workwith.adiiityaa@gmail.com</a>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <a href="https://calendly.com/workwith-adiiityaa/30min" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 18px", borderRadius: "8px", background: "#15161C", color: "#FFFFFF", fontSize: "14px", fontWeight: "600", textDecoration: "none" }} className="press">Book a 30-min call</a>
            <a href="https://www.linkedin.com/in/adityaaurodipta" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 16px", borderRadius: "8px", border: "1px solid #DCDDE8", color: "#15161C", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>LinkedIn</a>
            <a href="https://x.com/onchainadi" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 16px", borderRadius: "8px", border: "1px solid #DCDDE8", color: "#15161C", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>X</a>
            <a href="https://www.instagram.com/theidlewireframer/" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 16px", borderRadius: "8px", border: "1px solid #DCDDE8", color: "#15161C", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>Instagram</a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
