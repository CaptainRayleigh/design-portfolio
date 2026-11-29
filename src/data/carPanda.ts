/**
 * Car Panda case study content, following Aditya's Notion doc "Car Panda – UX / UI Case Study".
 * Each section renders as a numbered section on /work/carpanda (see CarPandaBody in pages/CaseStudy.tsx).
 *
 * Image-only sections (Lo-fi paper sketching, Wireframes, Visual design) have `images: []` and stay
 * hidden until images are added. Numbering skips hidden sections automatically.
 * The doc's User testing section was still an unfilled template (Eg: tasks, ___% results), so it's left out.
 */

export type CPImage = { src: string; alt: string; w: number; h: number; caption?: string };

export type CPBlock =
  | { type: 'text'; text: string }
  | { type: 'lead'; text: string }
  | { type: 'list'; title?: string; items: string[]; numbered?: boolean }
  | { type: 'cards'; items: { title: string; items: string[] }[] }
  | { type: 'chips'; title: string; label?: string; items: string[] }
  | { type: 'channels'; items: { name: string; note?: string }[] }
  | { type: 'table'; title: string; intro?: string; columns: string[]; rows: string[][][] }
  | { type: 'callout'; title: string; text: string }
  | { type: 'stats'; title: string; items: { v: string; l: string }[] }
  | { type: 'journey'; label: string; stages: [string, string][] }
  | { type: 'persona'; name: string; role: string; goals: string; pains: string }
  | { type: 'links'; items: { label: string; href: string }[] }
  | { type: 'image'; src: string; alt: string; w: number; h: number; caption?: string; /** cap the shown width (tall boards) */ maxW?: number };

export type CPSection = {
  /** Heading; the last word (or `hl`) is set in the project's italic highlight. */
  title: string;
  hl?: string;
  blocks: CPBlock[];
  /** Image-only sections: shown once this has at least one image. */
  images?: CPImage[];
};

export const CAR_PANDA: CPSection[] = [
  {
    title: 'Design brief',
    blocks: [
      { type: 'text', text: 'The problem with buying and selling second-hand cars is that there are so many different ways to do it. You can go online, find a car on the app store, or head out to your local dealership. And then you have to decide which one is right for you, which can be a lot of work.' },
      { type: 'text', text: 'That’s where we come in! Car Panda offers a user-centric interface that makes it easy for everyone involved in this process: buyers and sellers alike. We’re creating an app that allows people to find the best deals on good cars, get those deals delivered straight to their phone, and save time by not having to go all over town looking for them.' },
    ],
  },
  {
    title: 'Challenge',
    blocks: [
      { type: 'lead', text: 'Our goal is simple: reduce frustration by making it easier for everyone involved in the second-hand car buying process!' },
      { type: 'text', text: 'It is an app that allows you to get the documentation and history report of a second-hand car even before buying it, as well as providing high-quality 360° images of the car, secure payment gateways and EMI options.' },
    ],
  },
  {
    title: 'End users & assumptions',
    hl: 'assumptions',
    blocks: [
      {
        type: 'cards',
        items: [
          { title: 'End users', items: ['Amateur working professionals who want to buy a second-hand car to go to work every day.', 'People who want to sell their old car to buy a new one.'] },
          { title: 'Assumptions', items: ['Some apps have confusing interfaces.', 'Unnecessary information is required for booking a test drive.', 'Currently, people don’t have an app with a minimal interface.', 'People are unaware if the seller or buyer is genuine or not.'] },
        ],
      },
    ],
  },
  {
    title: 'Research',
    blocks: [
      { type: 'text', text: 'The first step I took was to identify the current scenario for buying and selling second-hand cars. There are four ways to do it:' },
      { type: 'channels', items: [{ name: 'Apps / websites' }, { name: 'Social media' }, { name: 'Friends / contacts' }, { name: 'Local garages', note: 'Out of scope for this case study' }] },
      {
        type: 'table',
        title: 'Competitor analysis',
        intro: 'I studied the pros and cons of existing apps on the Play Store and App Store. The two apps I came across were CarDekho and Cars24.',
        columns: ['Product', 'Pros', 'Cons'],
        rows: [
          [['CarDekho'], ['India’s #1 largest auto portal.', 'Expert reviews of cars.', 'News section to help choose your car.', 'Comparing and decoding the right car.'], ['No proper hierarchy in the user interface design.', 'No history report of the car.', 'No chat bot or personal assistant support.']],
          [['Cars24'], ['Differentiation based on typology.', 'Personal assistant support.', 'User-friendly interface.'], ['Comparison of cars is not available.', 'No options for wish listing.']],
        ],
      },
      { type: 'list', title: 'Similar capabilities', items: ['Both brands have categorized cars based on different filters like brand, budget, etc.', 'Both have a 360° view of the car.'] },
      { type: 'callout', title: 'Competitor analysis summary', text: 'No current apps or websites have solved the problem of buying and selling from a verified and trusted source. The process is still unclear and not user-friendly.' },
      { type: 'text', text: 'Apart from competitor analysis, I went through two research methods to uncover the pain points and opportunities: primary research through 1:1 user interviews, and secondary research through surveys.' },
      {
        type: 'chips',
        title: 'Primary research questions',
        label: 'About customer’s preferences',
        items: ['What is your age?', 'What do you do for a living?', 'Do you own any second-hand vehicle?', 'Do you travel often?', 'How much do you travel in a day?', 'Which brand and model would you prefer?', 'What features do you want your car to have?', 'Premium or standard cars?', 'What kind of cars do you like? (body type)', 'Preferable fuel type? (petrol, diesel, EV, CNG, LPG, hybrid)', 'Transmission type? (manual or automatic)', 'Budget?', 'KMs driven', 'Would you prefer a test drive?', 'Payment method', 'Modified cars or normal / stock cars?', 'Would you want to buy a car near your location?', 'If yes, is delivery required or can you drive it yourself?', 'What RTO would you prefer?', 'Preferable number of owners?', 'Would you prefer a 360° view, or will normal pictures work?', 'Would you want to watch testimonies / reviews before purchasing a car?'],
      },
      { type: 'list', title: 'Key insights from primary research', numbered: true, items: ['Most of the buyers and sellers are working professionals.', 'Apps and websites ask for unnecessary information to book a test drive.', 'There is no return policy after delivery in most apps.', 'Users prefer to buy a vehicle from its first owner.'] },
      {
        type: 'chips',
        title: 'Secondary research questions',
        label: 'Customer’s perception of a particular medium',
        items: ['What apps do you generally use?', 'Good or bad features', 'How would you like your app to look?', 'Chat with seller (video / audio call or text)', 'EMI calculator', 'Vehicle history report', 'NCAP rating (safety rating)', 'After-sale services for a while', 'Verified profiles', 'Recommendation to the nearest seller'],
      },
      { type: 'stats', title: 'Key insights from secondary research', items: [{ v: '40%', l: '(8 out of 20) people said they would prefer an EMI calculator in the app for easy calculations.' }, { v: '35%', l: '(10 out of 28) people said they want the app to look aesthetic.' }, { v: '53%', l: '(9 out of 17) people use Cars24 because of the user-friendly interface.' }] },
    ],
  },
  {
    title: 'User journey & persona',
    hl: 'persona',
    blocks: [
      { type: 'text', text: 'This is the journey that my ideal user had to go through to buy a second-hand car.' },
      { type: 'image', src: '/media/carpanda-journey-map.webp', w: 2000, h: 1126, caption: 'User journey map: buying a second-hand car on an online app or website', alt: 'User journey map of buying a second-hand car on an online app or website, across the homepage, listing page, product page and booking page, with actions, touchpoints, thoughts, feelings, pain points and opportunities' },
      { type: 'journey', label: 'From the homepage to booking a test drive', stages: [['Homepage', 'Creating a profile is time-consuming. Opportunity: make the Choose Location tab bigger.'], ['Listing page', 'Filters are repetitive. Opportunity: limit them to the search bar.'], ['Product page', 'Seller details are unclear. Opportunity: show clearer information about the seller.'], ['Booking page', 'Too much information is needed to book a test drive, and there’s no EMI option on financing. Opportunity: make booking a test drive easier.']] },
      { type: 'persona', name: 'Ranjan Bhardwaj', role: 'UX Designer · 21 · Mumbai · B.Tech', goals: 'Single and financially stable, Ranjan wants to buy a car. He researched cars on Google, compared models and spent a whole month visiting cars before buying one. Today he commutes 40–50 km to work by public transport.', pains: 'Lots of uncategorized information online, trusting a salesperson, and the cognitive load of scattered information.' },
    ],
  },
  {
    title: 'My aim while creating the solution',
    hl: 'solution',
    blocks: [
      { type: 'text', text: 'Based on the pain points and research done on current competitors, the major problems to focus on:' },
      { type: 'list', numbered: true, items: ['Categorizing information.', 'Trusted salesperson.', 'Filtered queries.'] },
    ],
  },
  {
    title: 'User flows',
    blocks: [
      { type: 'text', text: 'The user flow for buying a second-hand car: from the homepage to booking a test drive or a visit.' },
      { type: 'image', src: '/media/carpanda-buyer-flow.png', w: 1545, h: 1487, caption: 'Buyer flow: searching, filtering and choosing a car, then booking a test drive', alt: 'User flow for buying a second-hand car: from the homepage the buyer either searches directly by make and model, or makes a quick search or explores categories; if unsatisfied they use filters; they select a car, look at the car’s and owner’s details, and if it is the exact model they want they add it to the wishlist or book a test drive, sign up, then call or book a visit' },
    ],
  },
  {
    title: 'Information architecture',
    blocks: [
      { type: 'text', text: 'I have tried to arrange all the information that users could interact with or need to use in the app, hierarchically.' },
      { type: 'image', src: '/media/carpanda-information-architecture.png', w: 2000, h: 658, caption: 'Information architecture: buying and selling a second-hand car', alt: 'Information architecture of the app: the home page branches into Buy a car (sort by, view all cars by brand, model year, fuel type, body type and transmission, location, pricing, financing and colour) and Sell a car (view all cars, location and pricing)' },
    ],
  },
  { title: 'Lo-fi paper sketching', hl: 'sketching', blocks: [], images: [] },
  { title: 'Wireframes', blocks: [], images: [] },
  {
    title: 'Moodboard & design system',
    hl: 'system',
    blocks: [
      { type: 'image', src: '/media/carpanda-moodboard-design-system.webp', w: 771, h: 2000, maxW: 560, caption: 'Typography, the Blue Genie colour palette, inspiration and illustrations', alt: 'Moodboard and design system: Poppins typography; the Blue Genie palette of 10 purple-blue shades from #F4F3FF to #302C72 with contrast ratings; six inspiration shots of car and property apps; and five flat illustrations in purple' },
      { type: 'links', items: [{ label: 'Car Panda UI in Figma', href: 'https://www.figma.com/file/3Lgzd8n74gdm4OlbyxVhf3/Car-Panda-UI?node-id=6%3A85' }] },
    ],
  },
  { title: 'Visual design', blocks: [], images: [] },
];

/** Sections to show: everything except image-only sections that don't have images yet. */
export const carPandaVisible = () => CAR_PANDA.filter((s) => !(s.images && s.images.length === 0 && s.blocks.length === 0));
