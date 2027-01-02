// One breath of a dragon that stands in the page, as steps too small to be seen: between two of them nothing moves, and the browser need not put the page together anew. Pure.

/** seconds: in, and the same out again; much: how much taller it is then; step: ms it stays as it is -> { keys, duration } for animate() */
export function breathOf({ seconds, much }, step) {
    const duration = seconds * 2000, many = Math.round(duration / step);
    return { duration, keys: Array.from({ length: many + 1 }, (_, i) => ({ offset: i / many, easing: 'steps(1, end)', transform: `scaleY(${(1 + (much * (1 - Math.cos((i / many) * 2 * Math.PI))) / 2).toFixed(5)})` })) };
}

/** When it has begun, on the page's clock: late seconds after `now`'s step. All that breathe take their steps at the same moments, or there would be one for each of them. */
export const begunAt = (now, late, step) => (Math.floor(now / step) - Math.round((late * 1000) / step)) * step;
