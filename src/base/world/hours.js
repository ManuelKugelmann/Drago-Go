// The light of the hour inside a cavern, the same as everywhere outside (data/light.js). Pure.
import { LIGHTS } from '../../data/light.js';

const SUN = { day: 1, dusk: 0.65, night: 0.35 }; // how full the magic sun is, where one hangs

/** Where no lantern hangs yet: so much of the light is there. share: 0 .. 1 */
export function dimmed(hour, share) {
    const less = ([r, g, b, ...faded], part = share) => [r * part, g * part, b * (part + (1 - part) * 0.14), ...faded];
    return { ...hour, place: less(hour.place), things: less(hour.things, 0.4 + 0.6 * share), mates: less(hour.mates, 0.4 + 0.6 * share), dragon: hour.dragon.map((part) => part * (0.4 + 0.6 * share)), sun: hour.sun * share };
}

/** world: of data/worlds.js. time: 'day', 'dusk' or 'night'. -> { place, dragon, things } as in LIGHTS, sun: 0..1 */
export const hourIn = (world, time) => ({ ...LIGHTS[time], place: world.light?.[time] ?? LIGHTS[time].place, sun: SUN[time] });
