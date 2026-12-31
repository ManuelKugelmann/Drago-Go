// The light of the hour inside a cavern, the same as everywhere outside (data/light.js). Pure.
import { LIGHTS } from '../../data/light.js';
import { blend, blendLight } from '../../map/three/sunlit.js';

/** So much of a cavern's own light falls on those who sleep in it. */
const BY_FIRE = 0.95;
const SUN = { day: 1, dusk: 0.65, night: 0.35 }; // how full the magic sun is, where one hangs

/** Where no lantern hangs yet: so much of the light is there. share: 0 .. 1 */
export function dimmed(hour, share) {
    const less = ([r, g, b, ...faded], part = share) => [r * part, g * part, b * (part + (1 - part) * 0.14), ...faded];
    return { ...hour, place: less(hour.place), things: less(hour.things, 0.4 + 0.6 * share), mates: less(hour.mates, 0.4 + 0.6 * share), dragon: hour.dragon.map((part) => part * (0.4 + 0.6 * share)), sun: hour.sun * share };
}

const LIT = { strength: { day: 0.5, dusk: 0.9, night: 1.2 }, reach: 3.4 }; // what a lantern throws on the ground round it
/** With the light of the lantern whose colour the child has chosen. lamp: { at, color: [r, g, b] }, or null */
export const withLantern = (hour, lamp, dark) => (lamp ? { ...hour, glows: [...hour.glows, { ...lamp, strength: blend(dark, (time) => LIT.strength[time]), reach: LIT.reach }] } : hour);

/** world: of data/worlds.js. dark: of darkNow() in sunset.js, or 'day', 'dusk', 'night'. -> { place, dragon, things, mates … } as in LIGHTS, sun: 0..1, shine: its colour, glows: what shines there now */
export const hourIn = (world, dark) => blendLight(dark, (time) => at(world, time));
function at(world, time) {
    const hour = { ...LIGHTS[time], ...world.light?.there?.[time] }, own = world.light?.[time], glows = Array.isArray(world.glows) ? world.glows : world.glows?.[time] ?? [];
    // who sleeps by a fire or on the glowing rock lies in that light, too
    const mates = own ? hour.mates.map((part, i) => (i < 3 ? Math.min(hour.dragon[i], Math.max(part, own[i] * BY_FIRE)) : part)) : hour.mates;
    return { ...hour, place: own ?? hour.place, mates, sun: SUN[time], shine: world.sun?.[time] ?? world.sun?.colour, glows };
}
