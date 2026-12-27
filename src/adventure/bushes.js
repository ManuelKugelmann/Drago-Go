// The bushes of a place are one picture: so they are not seen the same way round and equally large side by side, each is mirrored
// where its nearest neighbour is not, and a little larger or smaller (kit/varied.js). Always the same at the same place. Pure.
import { varied } from '../kit/varied.js';

const known = new WeakMap();

/** -> Map: a bush's id -> { flip: mirrored, grown: times its usual size } */
export function bushLooks(island) {
    if (!known.has(island)) {
        const bushes = island.things.filter(({ kind }) => kind === 'bush');
        const looks = varied(bushes.map(({ x, y }) => ({ art: 'a bush of the place', x, z: y, height: 1 })));
        known.set(island, new Map(looks.map(({ turned, height }, i) => [bushes[i].id, { flip: turned, grown: height }])));
    }
    return known.get(island);
}
