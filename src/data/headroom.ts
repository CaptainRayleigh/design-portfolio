/**
 * Headroom: a macOS notch widget concept for tracking AI token budgets.
 * Content from "Headroom - Behance case study.pdf"; images are cut from that PDF into public/media/headroom-*.
 * Browsers keep /media files for a day or more, so give a replaced image a new name (-v2, -v3) instead of overwriting it.
 */

export const HEADROOM_TAGS = ['Product concept', 'Case study', 'macOS notch', 'AI tools', 'UI design'];

/** Example budgets used throughout the concept, with each provider's accent colour. */
export const PROVIDERS = [
  { name: 'Claude', used: 27, remaining: '5,446,799', color: '#F08A6E' },
  { name: 'ChatGPT', used: 62, remaining: '768,000', color: '#B79CF5' },
  { name: 'Perplexity', used: 42, remaining: '584,000', color: '#5FD4C0' },
];

export const PROBLEM = {
  lead: 'When you move between Claude, ChatGPT and Perplexity, it’s hard to know how many tokens you’ve used, how many are left, and which budget you’re looking at.',
  check: ['Leave what you’re doing', 'Find the right usage view', 'Work out what’s left'],
  question: 'How might we make each token budget visible without interrupting the work?',
};

export const PROCESS: [string, string][] = [
  ['Map the check', 'Identify the moment someone leaves their work to look up usage.'],
  ['Pick the essentials', 'Show the provider, tokens used, and what’s left.'],
  ['Explore placement', 'Compare a floating panel with a widget tucked under the notch.'],
  ['Refine the states', 'Keep the layout consistent while the active provider and budget change.'],
];

export const RESEARCH = {
  note: 'This exploratory review maps the usage-check task. These are design hypotheses, not findings from user interviews or usability testing.',
  hypotheses: [
    ['Find the right budget', 'Switching tools adds a lookup step. Put the provider selector first so the number below always has a clear owner.'],
    ['Read what’s left', 'A percentage helps users scan, but the remaining count answers whether there’s room for the next task.'],
    ['Keep limits separate', 'Budgets may mean different things across tools. Show each on its own rather than adding them into one misleading total.'],
  ] as [string, string][],
  validate: 'Can someone identify the active tool and its remaining tokens without leaving their work?',
};

export const WIREFRAMES = [
  { src: '/media/headroom-wireframe-panel.jpg', w: 1148, h: 704, title: 'A · Floating panel', note: 'Compare all three budgets in one place.', verdict: 'Trade-off: more screen space', chosen: false, alt: 'Wireframe A: a floating “Usage overview” panel listing Claude 73%, ChatGPT 21% and Perplexity 52% with progress bars' },
  { src: '/media/headroom-wireframe-notch.jpg', w: 1148, h: 704, title: 'B · Notch widget', note: 'Keep the current budget one glance away.', verdict: 'Chosen direction: less desktop space', chosen: true, alt: 'Wireframe B: a widget under the notch with Claude, ChatGPT and Perplexity tabs, showing 73,000 of 100,000 tokens used and 27,000 remaining' },
];

export const ANATOMY: [string, string][] = [
  ['Provider tabs', 'Mini meters compare all three budgets. The highlighted tab marks the provider in focus.'],
  ['Tokens used', 'See the exact usage, budget, and percentage together.'],
  ['Progress and remaining', 'See how many tokens are left and when the budget resets.'],
];

export const SETTINGS = [
  { src: '/media/headroom-settings-general.jpg', w: 1104, h: 1114, title: 'General', note: 'Set launch behavior and learn the notch controls.', alt: 'Headroom Settings, General tab: an “Open at login” switch, tips for using the widget, and a Quit Headroom button' },
  { src: '/media/headroom-settings-services.jpg', w: 1104, h: 1114, title: 'Services', note: 'Set plans, token budgets, and reset intervals.', alt: 'Headroom Settings, Services tab: Claude at 27% used, with a Pro plan, a weekly reset and a 7,500,000 token budget' },
  { src: '/media/headroom-settings-sources.jpg', w: 1104, h: 1114, title: 'Sources', note: 'See what’s live, off, or logged by hand.', alt: 'Headroom Settings, Sources tab: Claude Code logs marked Live, provider usage APIs marked Off, and Perplexity marked Manual' },
  { src: '/media/headroom-settings-account.jpg', w: 1104, h: 1114, title: 'Account', note: 'Know which values are real and which are samples.', alt: 'Headroom Settings, Account tab: demo mode shows sample numbers for ChatGPT and Perplexity, and real Claude Code usage for Claude' },
];

/** The "Coded output" section is hidden for now. Set to true to bring it back; the sections after it renumber themselves. */
export const SHOW_CODED_OUTPUT = false;

export const CODE = `struct TokenBudget {
    let used: Int
    let limit: Int

    var remaining: Int { max(0, limit - used) }
}`;

export const CODE_STEPS: [string, string][] = [
  ['Load the selected budget', 'Keep the used count and limit separate for each provider.'],
  ['Derive the display', 'Calculate remaining tokens and progress from the same budget.'],
  ['Handle unavailable data', 'If there’s no valid limit, show “Unavailable” rather than zero.'],
];

export const MOCKUPS = [
  { src: '/media/headroom-mac-perplexity-v2.jpg', w: 1640, h: 1040, label: 'Perplexity', stat: '42% used · 584,000 remaining', color: '#5FD4C0', alt: 'Headroom on a MacBook: the notch widget on the Perplexity tab, 416,000 of 1,000,000 tokens used, 584,000 remaining' },
  { src: '/media/headroom-mac-claude-v2.jpg', w: 1105, h: 712, label: 'Claude', stat: '27% used · 5,446,799 remaining', color: '#F08A6E', alt: 'Headroom on a MacBook: the notch widget on the Claude tab, 2,053,201 of 7,500,000 tokens used, 5,446,799 remaining' },
  { src: '/media/headroom-mac-chatgpt-v2.jpg', w: 1105, h: 712, label: 'ChatGPT', stat: '62% used · 768,000 remaining', color: '#B79CF5', alt: 'Headroom on a MacBook: the notch widget on the ChatGPT tab, 1,232,000 of 2,000,000 tokens used, 768,000 remaining' },
];
