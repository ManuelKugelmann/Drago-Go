// The light of the hour inside a cavern, the same as everywhere outside (data/light.js). Pure.
import { LIGHTS } from '../../data/light.js';

const SUN = { day: 1, dusk: 0.65, night: 0.35 }; // how full the magic sun is, where one hangs

/** world: of data/worlds.js. time: 'day', 'dusk' or 'night'. -> { place, dragon, things } as in LIGHTS, sun: 0..1 */
export const hourIn = (world, time) => ({ ...LIGHTS[time], place: world.light?.[time] ?? LIGHTS[time].place, sun: SUN[time] });
