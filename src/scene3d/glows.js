// What shines near a dragon: the embers of a place, which breathe slowly, and the flames and sparks of the dragon itself. Pure.
const OWN = { strength: 0.6, reach: 1.7 }; // the flames and sparks of a dragon light what is near it

/** The lamps of a place [{ at, color, strength, reach }] as they shine now. still: without breathing. -> { beat: around 1, lamps } */
export function breathing(lamps = [], now, still = false) {
    const beat = still ? 1 : 1 + 0.04 * Math.sin(now / 1150) + 0.02 * Math.sin(now / 640);
    return { beat, lamps: lamps.map((lamp) => ({ ...lamp, strength: lamp.strength * beat })) };
}

/** glows: what shines on a dragon, places in dragon heights from its feet (dragons/canvas.js); all of them together as one lamp of the world. tall: how high the dragon is there. */
export function ownGlow(glows, [x, y, z], tall) {
    const all = glows.reduce((sum, { strength }) => sum + strength, 0);
    if (!all) return [];
    const mean = (key) => [0, 1, 2].map((i) => glows.reduce((sum, one) => sum + one[key][i] * one.strength, 0) / all), [right, up, near] = mean('at');
    return [{ at: [x + right * tall, y + up * tall, z + near * tall], color: mean('color'), strength: Math.min(1, all) * OWN.strength, reach: OWN.reach }];
}

/** The lamps as a dragon at that place wants them: how far they are in its own heights, weaker the farther they are. */
export const seenFrom = (lamps, [x0, y0, z0], tall) => lamps.map(({ at: [x, y, z], color, strength, reach }) => {
    const way = [x - x0, y - y0, z - z0], far = Math.hypot(...way) / reach;
    return { at: way.map((one) => one / tall), color, strength: Math.min(1, strength / (1 + 3 * far * far)) };
});
