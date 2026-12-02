/**
 * Grid columns that never leave a lone card on the last row.
 *
 * A plain `repeat(auto-fit, minmax(MIN, 1fr))` picks however many columns fit, so 4 cards can land as
 * 3 + 1 and 3 cards as 2 + 1. This returns a `grid-template-columns` value that only switches between
 * column counts that split the cards evenly (4 → 2 → 1, 3 → 1, 6 → 3 → 2 → 1). For counts with no even
 * split, a last row that's one short is allowed (5 → 3 + 2 → 1).
 *
 * It's plain CSS, so it follows the grid's own width (including inside two-column sections) with no
 * JavaScript: each step's column width is `max(this step's width, min(next step, (threshold − 100%) × big))`,
 * which resolves to the widest step whose threshold the grid's width reaches.
 *
 * @param count number of items in the grid
 * @param minPx narrowest an item may get before the grid drops to fewer columns
 * @param gapPx the grid's column gap, so thresholds account for it
 */
export function balancedColumns(count: number, minPx: number, gapPx: number): string {
  const steps: number[] = [];
  for (let c = count; c >= 2; c--) {
    if (count % c === 0 || (c >= 3 && count % c === c - 1)) steps.push(c);
  }
  // Build from one column (always 100%) up to the most columns, so each step wraps the next narrower one.
  let track = '100%';
  for (const c of steps.reverse()) {
    const threshold = c * minPx + (c - 1) * gapPx;
    // 0.1px of slack so rounding never makes auto-fit drop a column at the exact width.
    track = `max(calc((100% - ${(c - 1) * gapPx}px) / ${c} - 0.1px), min(${track}, calc((${threshold}px - 100%) * 9999)))`;
  }
  return `repeat(auto-fit, minmax(${track}, 1fr))`;
}
