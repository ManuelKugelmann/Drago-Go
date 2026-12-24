// What a berry looks like in a dragon's mouth, as numbers: where it is bitten, and where its light comes from. Pure.
const DAY = 0.45; // the sun is no spot: its side shows, no more
const BITES = [[0.95, -0.1, 0.62], [0.5, 0.45, 0.72]]; // [towards the dragon, down, reach], shares of its radius, one after the other

/** size: 1 whole .. 0 eaten (motion.js) -> the bites it lacks */
export const bitesOf = (size) => BITES.slice(0, Math.max(0, Math.round((1 - size) * 3)));

/** lit: { sun: [right, up, towards us], lights: [{ at, color, strength }] }, at: [right, up] in heights of the dragon from its feet. -> { way: [right, up] of length 1, color, strength 0..1 } of the strongest light there, or null */
export function brightestAt({ sun, lights = [] }, [x, y]) {
    const seen = [...lights.map(({ at, color, strength }) => {
        const dx = at[0] - x, dy = at[1] - y, far = dx * dx + dy * dy + (at[2] ?? 0) ** 2;
        return { dx, dy, color, strength: Math.min(1, strength) * Math.min(1, 1.6 / (1 + 2.6 * far)) };
    }), ...(sun ? [{ dx: sun[0], dy: sun[1], color: [1, 0.95, 0.82], strength: DAY }] : [])].sort((a, b) => b.strength - a.strength)[0];
    if (!seen || seen.strength <= 0.02) return null;
    const long = Math.hypot(seen.dx, seen.dy) || 1;
    return { way: [seen.dx / long, seen.dy / long], color: seen.color, strength: seen.strength };
}
