// The light of the lamps as it is just now: by the sun and, under an open sky, by its weather.
import { skyInside } from '../map/outdoors.js';
import { darkNow } from '../sunset.js';
import { detail } from '../fidelity.js';
import { atStep, shineOf, thicknessOf, withShine } from './shine.js';

/** outside: under an open sky. burns: a fire. -> as of shineOf */
export const shineNow = ({ outside = false, burns = false } = {}) => shineOf(darkNow(), outside ? thicknessOf(skyInside()) : 0, burns);

/** Lines of data/ambient.js with the light round their lamps, as many of them as this device shows. */
export const lit = (lines) => atStep(withShine(lines, shineNow), detail('scene'));
