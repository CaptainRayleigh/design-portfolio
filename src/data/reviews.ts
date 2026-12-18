/**
 * Reviews shown in the "Comments and reviews" section of the DZap and BuildBear case studies (desktop and phone).
 * Keyed by lowercase project id. DZap's are real (Shivam Chopra, CEO; Shoydon Alphonso, Frontend Dev); BuildBear's are still placeholders and hidden.
 * Add `photo` (a file in public/media) once you have one; without it, the card shows the reviewer's initials.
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
    {
      quote: "Aditya brought strong product thinking, creativity, and ownership to his work at DZap. He has a great ability to simplify complex DeFi concepts into intuitive user experiences. His contributions across our product ecosystem, combined with his attention to detail and willingness to challenge ideas, made him a valuable part of the team. I’d happily recommend him to any team looking for a thoughtful, product-driven designer.",
      name: 'Shivam Chopra',
      role: 'CEO, DZap',
    },
    {
      quote: "He has excellent design thinking and a strong ability to approach every problem from a user-first perspective. His designs consistently focused on making the UI more intuitive, seamless, and user-friendly. What stood out most was his attention to detail and willingness to iterate continuously to improve the overall user experience. On a personal note, we also connected over our shared love for gaming, which made collaborating with him even more enjoyable!",
      name: 'Shoydon Alphonso',
      role: 'Frontend Dev, DZap',
    },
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
export const HIDDEN_REVIEWS: string[] = ['buildbear'];

/** The reviews to show for a project (empty when it has none or they're hidden). */
export const reviewsFor = (id: string): Review[] => (HIDDEN_REVIEWS.includes(id.toLowerCase()) ? [] : REVIEWS[id.toLowerCase()] ?? []);

/** "Reviewer Name" → "RN" */
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
