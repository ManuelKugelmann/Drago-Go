// What shines on the farm from dusk on: the lamp in the greenhouse. Its panes, warm, and the light around them lie over the greenhouse as it is (scripts/light-glass.py).
import { BUILDS } from '../data/farmBuilds.js';

const LIT = { glass: { art: 'farm/glass-light', of: [264, 261], room: [96, 56, 96, 72] } }; // the light; the size of the building's picture, px; how much further the light goes: left, top, right, bottom
const PLAIN = [1, 1, 1, 0];

/** light: of the hour (data/light.js). -> the pictures that are needed for it. Pure. */
export const litArts = (light) => (light.signs < 1 ? Object.values(LIT).map(({ art }) => art) : []);

/** Where the light of a building lies: size: as in layout.js. -> { width, height, below } as for a sheet at the building's foot, null for one without. Pure. */
export function litSheet(id, size) {
    if (!LIT[id]) return null;
    const { of: [wide, high], room: [left, top, right, bottom] } = LIT[id], unit = (BUILDS[id].high * size) / high, height = (high + top + bottom) * unit;
    return { width: (wide + left + right) * unit, height, below: (bottom + 0.02 * high) / (high + top + bottom) }; // the building itself stands 0.02 in the ground (buildings.js)
}

/** land: of the hill; at: { x, z, size } of layout.js. Lays the light over a building that stands there. */
export function layLight(land, id, { x, z, size }, light) {
    const sheet = light.signs < 1 && litSheet(id, size);
    if (sheet) land.stage.sheet(`build-${id}-light`, { at: [x, land.height(x, z), z + 0.02], ...sheet, picture: land.picture(LIT[id].art), onTop: true, shared: true, light: PLAIN });
}
