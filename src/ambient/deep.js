// The small moving things of a painting (data/ambient.js) in a scene in real depth: each is an upright picture at its own place in the world, so
// near rock covers it and it passes what lies behind it when the eye moves. The scene draws anyway; this only says where they are.
import { AMBIENT } from '../data/ambient.js';
import { LAST_DETAIL, detail } from '../fidelity.js';
import { CELLS, momentOf } from './timing.js';
import { drawKind } from './kinds.js';

const SHARP = 96; // px of a little picture: these things are soft
const BEFORE = 0.95; // of the way to what is painted there: so it is before it, not in it
const SHINES = ['lamp', 'star', 'firefly', 'dust', 'glint', 'flake', 'spark', 'drop']; // these only make brighter; the others are bodies that come and go by their size

const drawn = (kind, cell, tint) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SHARP;
    drawKind(canvas, kind, cell, tint);
    return canvas;
};

/** A line of the data -> its drawings, one for each of its pictures, and shines: it only makes brighter. */
export const picturesOf = ({ kind, tint }) => ({ shines: SHINES.includes(kind), cells: Array.from({ length: CELLS[kind] }, (_, cell) => drawn(kind, cell, tint)) });

/** stage: scene3d/stage.js. name: of the painting, or lines of its own. pointAt(x, y, away) -> the point of the world that is seen there in the painting, so far from its painter's eye.
 *  depth(x, y) -> how far what is painted there is; not needed where every line has its `away`. across: units that the painting is wide, one unit away. -> draw(seconds); null: none of them is seen */
export function hangInDepth(stage, name, { pointAt, depth, across }) {
    if (detail('scene') >= LAST_DETAIL) return () => {};
    const things = ((typeof name === 'string' ? AMBIENT[name] : name) ?? []).map((thing, i) => ({ thing, key: `ambient${i}`, away: thing.away ?? Math.min(...thing.at.map(([x, y]) => depth(x, y))) * BEFORE, ...picturesOf(thing) }));
    return (seconds) => {
        for (const { thing, key, shines, away, cells } of things) {
            const moment = seconds === null ? null : momentOf(thing, seconds);
            if (!moment || moment.show <= 0) { stage.remove(key); continue; }
            const size = thing.size * across * away * moment.size * (shines ? 1 : Math.min(1, moment.show * 1.2)), [x, y, z] = pointAt(...moment.at, away);
            stage.sheet(key, { at: [x, y - size / 2, z], width: size, height: size, picture: cells[moment.cell], shared: true, glow: shines ? 1 : 0, haze: [0, 0, 0, shines ? 1 - moment.show : 0] });
        }
    };
}
