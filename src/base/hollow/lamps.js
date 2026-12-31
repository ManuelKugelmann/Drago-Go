// The lamps of the main cavern, as their light falls on its rock by the slope of every spot (public/art/deep/home*-shape.webp): the painted lanterns, the hearth and
// the embers. Pure.
import { blend } from '../../map/three/sunlit.js';
import { LAMPS } from '../../scene3d/shine.js';

const HOURS = { day: 0.3, dusk: 0.65, night: 1 }; // how much of it one sees beside the light of the hour
const GLASS = { color: [1, 0.76, 0.45], strength: 1.8, reach: 250, before: 100 }; // before: so many units nearer to the child than the wall it hangs on
const FIRE = { strength: 1.5, reach: 260, high: 0.35 }; // high: in shares of its opening
const GIVES_WAY = 0.2;
const TINGE = 0.5; // how much of another cavern's colour reaches its opening, as a power

const much = (dark) => blend(dark, (name) => HOURS[name]);
/** dark: of darkNow() in sunset.js, or a name; beat: as it flickers */
export const lanternAt = ([x, y, z], dark, beat = 1) => ({ at: [x, y, z + GLASS.before], color: GLASS.color, strength: GLASS.strength * much(dark) * beat, reach: GLASS.reach });
export const sharesOf = (tint) => [1, 3, 5].map((from) => parseInt(tint.slice(from, from + 2), 16) / 255);
/** door: of data/hollow.js; tint: '#rrggbb' */
export const fireIn = ({ at: [x, y, z], high }, tint, dark, beat = 1) => ({ at: [x, y + high * FIRE.high, z], color: sharesOf(tint), strength: FIRE.strength * much(dark) * beat, reach: FIRE.reach });

/** The light on what is seen through an opening: that of the main cavern falls in, and where it is brighter inside, as by a fire at night, that is seen. around, inside: [r, g, b, how faded] as in data/light.js */
export const seenInside = (around, inside) => [...[0, 1, 2].map((i) => Math.max(around[i], inside[i])), Math.min(around[3] ?? 0, inside[3] ?? 0)];

/** What tells a cavern from another one with the same view: the colour of its air by day beside that of the other one, none of them brighter. own, other: of data/worlds.js -> [r, g, b] to take the light times */
export function airBeside(own, other) {
    const seen = ({ air, light }) => air.map((part, i) => part * (light?.day?.[i] ?? 1)), there = seen(other);
    const parts = seen(own).map((part, i) => (part / there[i]) ** TINGE), bright = parts[0] * 0.3 + parts[1] * 0.59 + parts[2] * 0.11;
    return parts.map((part) => part / bright);
}

/** Those nearest to the middle of what is seen, as many as a stage has. One that has to give way to another has gone out by then: none is lit or put out at once. window: { left, right, bottom, top }, units */
export function lampsNear(lamps, { left, right, bottom, top }, most = LAMPS) {
    const middle = [(left + right) / 2, (bottom + top) / 2], half = Math.max(right - left, top - bottom) / 2;
    const all = lamps.map((lamp) => ({ lamp, near: 1 / (1 + (Math.hypot(lamp.at[0] - middle[0], lamp.at[1] - middle[1]) / half) ** 2) })).sort((a, b) => b.near - a.near);
    const next = all[most]?.near ?? 0;
    return all.slice(0, most).map(({ lamp, near }) => ({ ...lamp, strength: lamp.strength * Math.min(1, (near - next) / GIVES_WAY) }));
}
