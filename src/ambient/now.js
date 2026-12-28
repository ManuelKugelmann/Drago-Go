// The light of the lamps as it is just now: by the clock and, under an open sky, by its weather.
import { skyInside } from '../map/outdoors.js';
import { daytime } from '../map/life.js';
import { PLAIN_FROM, detail } from '../fidelity.js';
import { shineOf, thicknessOf, withShine } from './shine.js';

/** outside: under an open sky. burns: a fire. -> as of shineOf */
export const shineNow = ({ outside = false, burns = false } = {}) => shineOf(daytime(new Date().getHours()), outside ? thicknessOf(skyInside()) : 0, burns);

/** Lines of data/ambient.js with the light round their lamps; on a device that draws less the lamps are enough. */
export const lit = (lines) => (detail('scene') < PLAIN_FROM ? withShine(lines, shineNow) : withShine(lines, shineNow).filter(({ kind }) => kind !== 'shine'));
