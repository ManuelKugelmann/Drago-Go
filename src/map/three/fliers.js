// The small ones that fly over the land: butterflies and fireflies, each with its place, and a flock of birds that crosses the sky now and then.
// Pure: metres on the map in, numbers out. How they flutter and glow is up to the graphics card (view/solid/fliers.js).

/** So far from the child they are there; from the second number on they come up. */
export const FLIERS_M = [130, 175];
/** One in so large a square of the land, metres; share of the squares that have one; how high it lives above the ground; its size, with its light; before: its light passes in front of what is so much nearer to the eye. All as much too large as the dragons are. */
export const BUTTERFLIES = { side: 58, share: 0.55, high: [4, 9], size: 3.4 };
export const FIREFLIES = { side: 40, share: 0.75, high: [4, 9], size: 8, before: 4 };
/** At most so many of a kind at once. */
export const MOST = 96;

const dice = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };

/** Who lives around x, y: the same ones whenever the child comes by. -> [x, y, height above the ground, 0..1 its own, …] */
export function homesAround(x, y, { side, share, high: [low, top] }) {
    const homes = [], reach = Math.ceil(FLIERS_M[1] / side), col = Math.floor(x / side), row = Math.floor(y / side);
    for (let i = col - reach; i <= col + reach; i++) for (let j = row - reach; j <= row + reach; j++) {
        if (dice(i, j, side) >= share) continue;
        const at = [(i + 0.2 + 0.6 * dice(i, j, 1)) * side, (j + 0.2 + 0.6 * dice(i, j, 2)) * side];
        // the child walks up to a square on before they are looked for again
        if (Math.hypot(at[0] - x, at[1] - y) < FLIERS_M[1] + side * 1.5) homes.push(...at, low + (top - low) * dice(i, j, 3), dice(i, j, 4));
    }
    return homes.slice(0, MOST * 4);
}

/** A flock comes so often, seconds; it flies so fast, metres a second, from so far before the child to as far behind it, so high above the child's ground; its way bends by at most so many metres. */
export const FLOCK = { every: 46, speed: 21, from: 280, high: 44, aside: 60, bend: 90, birds: 7 };

/** seconds -> { nth, x, y: from the child's place when it came, way: [x, y] where it flies, lean: -1..1 into the bend (1: to the left), birds }; null: none is in the sky. */
export function flockAt(seconds) {
    const nth = Math.floor(seconds / FLOCK.every), gone = (seconds - nth * FLOCK.every) * FLOCK.speed - FLOCK.from;
    if (gone > FLOCK.from) return null;
    const angle = dice(nth, 5, 1) * Math.PI * 2, c = Math.cos(angle), s = Math.sin(angle), lean = dice(nth, 5, 4) * 2 - 1, share = gone / FLOCK.from;
    const aside = (dice(nth, 5, 2) * 2 - 1) * FLOCK.aside * (1 - share * share) + lean * FLOCK.bend * share * share, turn = Math.atan2(2 * share * (lean * FLOCK.bend - (dice(nth, 5, 2) * 2 - 1) * FLOCK.aside), FLOCK.from);
    return { nth, x: c * gone - s * aside, y: s * gone + c * aside, way: [Math.cos(angle + turn), Math.sin(angle + turn)], lean, birds: 3 + Math.floor(dice(nth, 5, 3) * (FLOCK.birds - 2)) };
}

/** Who is out: { butterflies, fireflies, birds: 0..1 }. In the wet, the cold and in fog they sit in the bushes. winter: 0..1, how much of it there is (seasons.js): butterflies and fireflies are gone then. */
export function whoFlies(daytime, { rain, snow, white, fog }, winter = 0) {
    const bad = Math.max(rain, snow, white, fog), out = 1 - Math.min(1, Math.max(0, (bad - 0.2) / 0.3));
    const warm = out * (1 - winter);
    return { butterflies: daytime === 'day' ? warm : 0, fireflies: daytime === 'day' ? 0 : warm, birds: daytime === 'night' ? 0 : out };
}
