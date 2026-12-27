// What shines on the farm from dusk on: the lamp in the greenhouse. Its panes, warm, and the light around them lie over the greenhouse as it is (scripts/light-glass.py);
// before it a wide soft light, larger in fog (ambient/shine.js).
import { pictureOf } from '../ambient/kinds.js';
import { shineNow } from '../ambient/now.js';
import { BUILDS } from '../data/farmBuilds.js';

const LIT = { glass: { art: 'farm/glass-light', of: [264, 261], room: [96, 56, 96, 72] } }; // the light; the size of the building's picture, px; how much further the light goes: left, top, right, bottom
const PLAIN = [1, 1, 1, 0];
const ROUND = { wide: 2, high: 0.45 }; // the light round it: times the width of the building's own light; where its middle is, of its height
let round = null; // its picture, for the air it was drawn for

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
    if (!sheet) return;
    const { much, grows, thick } = shineNow({ outside: true }), wide = sheet.width * ROUND.wide * grows, foot = land.height(x, z);
    if (round?.thick !== thick) round = { thick, picture: pictureOf({ kind: 'shine', thick }, 128) };
    land.stage.sheet(`build-${id}-light`, { at: [x, foot, z + 0.02], ...sheet, picture: land.picture(LIT[id].art), onTop: true, shared: true, light: PLAIN });
    land.stage.sheet(`build-${id}-round`, { at: [x, foot, z + 0.03], width: wide, height: wide, below: 0.5 - (ROUND.high * sheet.height) / wide, picture: round.picture, onTop: true, shared: true, glow: 1, haze: [0, 0, 0, 1 - much] });
}
