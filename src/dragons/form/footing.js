// Where a dragon as a 3D form touches the ground or comes near it: soft spots of shade under its feet, its belly and its tail. Pure.
import { HANDS_FROM } from './rig.js';

const PAW = 0.045; // so high the bone of a paw is over the ground at the most
const FOOT = { ahead: 0.035, wide: 0.1, much: 0.85, gone: 0.16 }; // the middle of a paw lies ahead of its bone; so wide, so strong, lifted so high it leaves no shade; heights
const TRUNK = { wide: 0.3, much: 0.95, gone: 0.75 }, TAIL = { wide: 0.12, much: 0.4, gone: 0.42 };

/** The bones it is told by. rest: { bone: [x, y, z] }, fours: whether it goes on four legs (fours.js) */
export const FOOTING = 7;
export const footingOf = (rest, fours) => ['hind4L', 'hind4R', ...(rest.fore4L[1] > HANDS_FROM && !fours ? [] : ['fore4L', 'fore4R']), 'hip', 'tail2', 'tail4'];

const near = (high, gone) => Math.max(0, 1 - Math.max(0, high) / gone) ** 1.5;

/** place(bone) -> [x, y, z] where it is now, heights, from its feet; ground: how high the ground lies there. -> [x, z, wide, much] for each of footingOf(), the farther up the wider and weaker */
export function spotsUnder(rest, place, ground = 0, fours = false) {
    return footingOf(rest, fours).map((bone) => {
        const [x, y, z] = place(bone), paw = bone[4] === '4' && bone.length === 6, kind = paw ? FOOT : bone === 'hip' ? TRUNK : TAIL, high = y - ground - (paw ? Math.min(rest[bone][1], PAW) : 0), close = near(high, kind.gone);
        return [x + (paw ? FOOT.ahead : 0), z, kind.wide * (1.5 - 0.5 * close), kind.much * close];
    });
}
