// Two bushes or two chests of a place are not the same in one window: things of a kind take turns in their builds (THING_ART in data/adventureArt.js),
// one is mirrored where the nearest of its build is not, and each is a little larger or smaller (kit/varied.js). Always the same at the same place. Pure.
import { THING_ART } from '../data/adventureArt.js';
import { varied } from '../kit/varied.js';

const KINDS = ['bush', 'chest'];
const known = new WeakMap();

// the build that is seen least round each place, the first one where there is a choice
function inTurn(things, count) {
    const seen = [];
    for (const { x, y } of things) {
        const near = Array.from({ length: count }, (_, build) => seen.reduce((sum, one) => sum + (one.build === build ? 1 / Math.hypot(one.x - x, one.y - y) : 0), 0));
        seen.push({ x, y, build: near.indexOf(Math.min(...near)) });
    }
    return seen;
}

/** -> Map: the id of a bush or a chest -> { build: which of its pictures, flip: mirrored, grown: times its usual size } */
export function buildsOf(island) {
    if (!known.has(island)) {
        known.set(island, new Map(KINDS.flatMap((kind) => {
            const things = island.things.filter((thing) => thing.kind === kind), builds = (THING_ART.themes[island.theme]?.[kind] ?? THING_ART[kind]).closed.length;
            const looks = varied(inTurn(things, builds).map(({ x, y, build }) => ({ art: `${kind} ${build}`, build, x, z: y, height: 1 })));
            return looks.map(({ build, turned, height }, i) => [things[i].id, { build, flip: turned, grown: height }]);
        })));
    }
    return known.get(island);
}
