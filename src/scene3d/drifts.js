// Light and shade that lie over a meadow in large soft drifts, never the same twice, over a picture of grass that repeats. Pure.
const chance = (x, z) => { const far = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return far - Math.floor(far); };
const soft = (low, high, value) => { const t = Math.max(0, Math.min(1, (value - low) / (high - low))); return t * t * (3 - 2 * t); };
function cloud(x, z) {
    const [left, back] = [Math.floor(x), Math.floor(z)], [a, b] = [soft(0, 1, x - left), soft(0, 1, z - back)], row = (r) => chance(left, r) * (1 - a) + chance(left + 1, r) * a;
    return row(back) * (1 - b) + row(back + 1) * b;
}
const WIDE = 2.6, DEEP = 1.5; // units: about so large is a patch

/** lit, dark: what the colour of the ground is multiplied with in the light and in the shade. -> the same for this place: [r, g, b] */
export function driftAt(x, z, { lit, dark }) {
    const swept = x + 0.35 * z, much = 0.62 * cloud(swept / WIDE, z / DEEP) + 0.26 * cloud(swept / 0.9 + 7, z / 0.6 + 3) + 0.12 * cloud(swept / 0.35, z / 0.3 + 9), [sun, shade] = [soft(0.5, 0.64, much), 1 - soft(0.34, 0.5, much)];
    return lit.map((one, i) => 1 + (one - 1) * sun + (dark[i] - 1) * shade);
}
