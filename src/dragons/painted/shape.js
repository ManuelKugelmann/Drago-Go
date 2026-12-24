// The shape of a dragon other than it was painted (data/dragonShapes.js): spots of its body that are larger, smaller or
// somewhere else. Every painting knows where its spots are, so the shape is the same in every pose. Pure.
import { DRAWN, SHAPES } from '../../data/dragonShapes.js';

const NONE = [];
export const ON_HEAD = new Set(['horn', 'eye', 'snout', 'chin']);
/** look: dragon.look -> the spots its shape changes */
export const spotsOf = (look) => (look && Object.hasOwn(SHAPES, look.shape ?? '') ? SHAPES[look.shape] : NONE);

/** How large it is drawn, a share of the size of one that is as painted. */
export const drawnOf = (look) => (Object.hasOwn(DRAWN, look?.shape ?? '') ? DRAWN[look.shape] : 1);

/** -> places for swell() (body.js). whereIs: (name of a spot) -> [x, y], none if this picture does not show it; size: how long a cell of the sheet is there */
export const placesOf = (spots, whereIs, size = 1) => spots.flatMap(({ at, off = [0, 0], reach, grow = 0, move = [0, 0] }) => {
    const spot = whereIs(at);
    return spot ? [[spot[0] + off[0] * size, spot[1] + off[1] * size, reach * size, grow, move[0] * size, move[1] * size]] : [];
});

// From the front and from behind: where the spots are (x from the middle, y up from the feet, shares of the height), on both sides.
const FROM_AHEAD = { eye: [0.075, 0.8], horn: [0.12, 1], snout: [0, 0.75], chin: [0, 0.68], nape: [0, 0.62], chest: [0, 0.45], haunch: [0.16, 0.2] };
const HIGHEST = 0.035; // what goes up further than this would pull the forehead along
export const CELL = 1.25; // how long a cell of the sheet is, in heights of the standing dragon

/** The same for the views in views.js; what goes ahead or back cannot be seen there. */
export const placesAhead = (spots) => spots.flatMap(({ at, off = [0, 0], reach, grow = 0, move = [0, 0] }) => {
    const spot = FROM_AHEAD[at];
    if (!spot) return [];
    const [x, y] = spot, one = (side) => [side * x, y - off[1] * CELL, reach * CELL, grow, 0, Math.min(HIGHEST, -move[1] * CELL)];
    return x ? [one(-1), one(1)] : [one(1)];
});
