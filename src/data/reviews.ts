/**
 * Reviews shown as section 03 on the DZap and BuildBear case studies (desktop and phone).
 * Keyed by lowercase project id. PLACEHOLDER CONTENT: replace the quotes, names, roles and
 * X handles with the real comments, and add `photo` (a file in public/media) once you have it.
 * Without a photo, the card shows the reviewer's initials.
 */
export type Review = {
  quote: string;
  name: string;
  role: string;
  /** X (Twitter) handle without the @. */
  handle?: string;
  /** e.g. '/media/review-dzap-jane.jpg' */
  photo?: string;
};

export const REVIEWS: Record<string, Review[]> = {
  dzap: [
    { quote: 'Placeholder review. Aditya took our most complicated flows and made them feel effortless. The team shipped faster because every screen was clear from day one.', name: 'Reviewer Name', role: 'Role, DZap', handle: 'handle' },
    { quote: 'Placeholder review. A designer who asks the right questions, sweats the details and still moves quickly. Our users noticed the difference.', name: 'Reviewer Name', role: 'Role, DZap', handle: 'handle' },
  ],
  buildbear: [
    { quote: 'Placeholder review. Aditya turned a deeply technical product into something developers enjoyed using, and kept the brand consistent across everything we launched.', name: 'Reviewer Name', role: 'Role, BuildBear', handle: 'handle' },
    { quote: 'Placeholder review. Fast, thoughtful and easy to work with. He made complex ideas simple to explain, in the product and in our marketing.', name: 'Reviewer Name', role: 'Role, BuildBear', handle: 'handle' },
  ],
};

/**
 * Projects whose reviews are kept here but not shown on the site yet (no real reviews so far).
 * Remove an id from this list to show its Comments and reviews section again.
 */
export const HIDDEN_REVIEWS: string[] = ['dzap', 'buildbear'];

/** The reviews to show for a project (empty when it has none or they're hidden). */
export const reviewsFor = (id: string): Review[] => (HIDDEN_REVIEWS.includes(id.toLowerCase()) ? [] : REVIEWS[id.toLowerCase()] ?? []);

/** "Reviewer Name" → "RN" */
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
