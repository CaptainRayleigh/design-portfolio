/**
 * Headroom: a macOS notch widget concept for tracking AI token budgets.
 * Content from "Headroom - Behance case study.pdf"; images are cut from that PDF into public/media/headroom-*.
 */

export const HEADROOM_TAGS = ['Product concept', 'Case study', 'macOS notch', 'AI tools', 'UI design'];

/** Sample budgets used throughout the concept, with each provider's accent colour. */
export const PROVIDERS = [
  { name: 'Claude', used: 73, remaining: '27,000', color: '#F08A6E' },
  { name: 'ChatGPT', used: 21, remaining: '79,000', color: '#B79CF5' },
  { name: 'Perplexity', used: 52, remaining: '48,000', color: '#5FD4C0' },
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
  ['Provider tabs', 'The highlighted tab makes it clear whose budget you’re viewing.'],
  ['Tokens used', 'A large count sits next to the budget total.'],
  ['Progress and remaining', 'The bar supports a quick scan. The remaining count gives the exact amount.'],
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
  { src: '/media/headroom-mac-perplexity.jpg', w: 1640, h: 1040, label: 'Perplexity', stat: '52% used · 48,000 remaining', color: '#5FD4C0', alt: 'Headroom on a MacBook: the notch widget on the Perplexity tab, 52,000 of 100,000 tokens used, 48,000 remaining' },
  { src: '/media/headroom-mac-claude.jpg', w: 1105, h: 712, label: 'Claude', stat: '73% used · 27,000 remaining', color: '#F08A6E', alt: 'Headroom on a MacBook: the notch widget on the Claude tab, 73,000 of 100,000 tokens used, 27,000 remaining' },
  { src: '/media/headroom-mac-chatgpt.jpg', w: 1105, h: 712, label: 'ChatGPT', stat: '21% used · 79,000 remaining', color: '#B79CF5', alt: 'Headroom on a MacBook: the notch widget on the ChatGPT tab, 21,000 of 100,000 tokens used, 79,000 remaining' },
];
