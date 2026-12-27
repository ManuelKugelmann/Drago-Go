// The same picture is not seen several times side by side: things of one kind take turns in their pictures (data/alike.js) and are a little larger or smaller.
// The pictures are lit from the upper left, so one is mirrored only where the same one stands close by. The same places always give the same scene. Pure.
import { ALIKE } from '../data/alike.js';

const CLOSE = 8, NEAR = 0.5; // so near to its like a picture is mirrored; at this distance and nearer all are equally near
const SIZES = 0.14; // the largest is so much larger than the smallest

/** 0..1, always the same for a place, and another one beside it */
const chance = (x, z, step) => { const far = Math.sin(x * 127.1 + z * 311.7 + step * 74.7) * 43758.5453; return far - Math.floor(far); };

/**
 * things: [{ art, x, z, height, built }] in metres; built: made by hand, it keeps its picture and its size and is not mirrored.
 * -> the same in the same order with art, height and turned (mirrored) of their own; what has `turned` already keeps that
 */
export function varied(things) {
    const seen = [];
    return things.map((thing) => {
        const { art, x, z, height, built } = thing;
        const same = (one) => seen.filter((other) => other.art === one).map((other) => ({ turned: other.turned, away: Math.max(NEAR, Math.hypot(other.x - x, other.z - z)) }));
        const much = (one) => same(one).reduce((sum, { away }) => sum + 1 / away, 0);
        const [chosen, part] = (built ? [[art, 1]] : ALIKE.get(art) ?? [[art, 1]]).map((look, i) => [...look, much(look[0]) + 0.001 * chance(x, z, i)]).reduce((a, b) => (b[2] < a[2] ? b : a));
        const [next] = same(chosen).sort((a, b) => a.away - b.away), turned = thing.turned ?? (!built && next !== undefined && next.away < CLOSE && !next.turned);
        seen.push({ art: chosen, turned, x, z });
        return { ...thing, art: chosen, turned, height: height * part * (built ? 1 : 1 + SIZES * (chance(x, z, 9) - 0.5)) };
    });
}
