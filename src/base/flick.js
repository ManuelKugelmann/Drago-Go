// Where something goes that is let go in the middle of a movement: a berry can be thrown, not only put down. Pure.

const LOOKS_BACK = 90; // ms before letting go that count for how fast it was
const SLOW = 0.35; // px a ms: slower than this it is put down
const FLIES = 320; // ms it would go on at that speed
const STEPS = 12;

/** trail: [{ x, y, t }] of the finger, the last one where it let go; t in ms. -> the points on the way of the berry, the first one where it was let go */
export function thrownPath(trail) {
    const end = trail.at(-1), start = trail.find(({ t }) => end.t - t <= LOOKS_BACK) ?? end, took = end.t - start.t;
    const [vx, vy] = took > 0 ? [(end.x - start.x) / took, (end.y - start.y) / took] : [0, 0];
    if (Math.hypot(vx, vy) < SLOW) return [{ x: end.x, y: end.y }];
    return Array.from({ length: STEPS + 1 }, (_, i) => ({ x: end.x + (vx * FLIES * i) / STEPS, y: end.y + (vy * FLIES * i) / STEPS }));
}
