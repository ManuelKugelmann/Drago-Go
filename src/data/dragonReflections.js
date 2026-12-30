// What a dragon's eyes mirror (src/dragons/form/shade.js, EYE): the sky over its land, what stands far off along the edge of it, and the ground. By day; the light of the hour lies over the whole dragon.
import { SPECIES } from './dragons.js';

/** [red, green, blue] of the sky, of what is far away, of the ground */
export const REFLECTIONS = {
    ice: [[0.80, 0.92, 1], [0.62, 0.74, 0.86], [0.90, 0.95, 1]],
    desert: [[0.86, 0.92, 0.96], [0.78, 0.58, 0.40], [0.92, 0.74, 0.50]],
    forest: [[0.84, 0.95, 0.86], [0.20, 0.34, 0.22], [0.34, 0.42, 0.22]],
    water: [[0.76, 0.92, 1], [0.34, 0.56, 0.62], [0.30, 0.62, 0.68]],
    fire: [[0.86, 0.76, 0.74], [0.42, 0.24, 0.22], [0.96, 0.46, 0.20]],
    mountain: [[0.80, 0.90, 1], [0.44, 0.48, 0.56], [0.52, 0.50, 0.46]],
    sky: [[0.78, 0.90, 1], [0.96, 0.96, 1], [0.90, 0.93, 1]],
};
const LANDS = Object.fromEntries(SPECIES.map(({ id, category }) => [id, category]));

/** category: its own land, if its body is that of a kind of another; land: the place it is in, left out: its own one */
export const reflectionsOf = ({ species, category = LANDS[species] }, land = category) => (Object.hasOwn(REFLECTIONS, land ?? '') ? REFLECTIONS[land] : REFLECTIONS.mountain);
