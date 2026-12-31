// The small moving things of a painting (data/ambient.js) in a scene in real depth: each is an upright picture at its own place in the world, so
// near rock covers it and it passes what lies behind it when the eye moves. The scene draws anyway; this only says where they are.
import { AMBIENT } from '../data/ambient.js';
import { LAST_DETAIL, detail } from '../fidelity.js';
import { pictureOf } from './kinds.js';
import { lit } from './now.js';
import { CELLS, momentOf, whereStill } from './timing.js';

const SHARP = 96, SHINE_SHARP = 160; // px of a little picture: these things are soft
const BEFORE = 0.95; // of the way to what is painted there: so it is before it, not in it
const SHINES = ['lamp', 'shine', 'star', 'firefly', 'dust', 'glint', 'flake', 'spark', 'drop']; // these only make brighter; the others are bodies that come and go by their size

/** A line of the data -> its drawings, one for each of its pictures, and shines: it only makes brighter. */
export const picturesOf = (line) => ({ shines: SHINES.includes(line.kind), cells: Array.from({ length: CELLS[line.kind] }, (_, cell) => pictureOf(line, line.kind === 'shine' ? SHINE_SHARP : SHARP, cell)) });

/** stage: scene3d/stage.js. name: of the painting, or lines of its own. pointAt(x, y, away) -> the point of the world that is seen there in the painting, so far from its painter's eye.
 *  depth(x, y) -> how far what is painted there is; not needed where every line has its `away`. across: units that the painting is wide, one unit away. -> draw(seconds); null: nothing moves, only the lamps are seen */
export function hangInDepth(stage, name, { pointAt, depth, across }) {
    const still = detail('scene') >= LAST_DETAIL, things = lit((typeof name === 'string' ? AMBIENT[name] : name) ?? []).map((thing, i) => ({ thing, key: `ambient${i}`, away: thing.away ?? Math.min(...thing.at.map(([x, y]) => depth(x, y))) * BEFORE, ...picturesOf(thing) }));
    return (seconds) => {
        for (const { thing, key, shines, away, cells } of things) {
            const moment = seconds === null || still ? whereStill(thing) : momentOf(thing, seconds);
            if (!moment || moment.show <= 0) { stage.remove(key); continue; }
            const size = thing.size * across * away * moment.size * (shines ? 1 : Math.min(1, moment.show * 1.2)), [x, y, z] = pointAt(...moment.at, away);
            stage.sheet(key, { at: [x, y - size / 2, z], width: size, height: size, picture: cells[moment.cell], shared: true, glow: shines ? 1 : 0, haze: [0, 0, 0, shines ? 1 - moment.show : 0] });
        }
    };
}
