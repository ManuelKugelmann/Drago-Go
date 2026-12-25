// Where a dragon as a 3D form touches the ground or comes near it: soft spots of shade under its feet, its belly and its tail. Pure.
const HANDS_FROM = 0.2; // forepaws higher than this at rest are hands (poses.js)
const FOOT = { ahead: 0.035, wide: 0.09, much: 0.8, gone: 0.16 }; // the middle of a paw lies ahead of its bone; so wide, so strong, lifted so high it leaves no shade; heights
const TRUNK = { wide: 0.26, much: 0.44, gone: 0.75 }, TAIL = { wide: 0.12, much: 0.4, gone: 0.42 };

/** The bones it is told by. rest: { bone: [x, y, z] } */
export const FOOTING = 7;
export const footingOf = (rest) => ['hind4L', 'hind4R', ...(rest.fore4L[1] > HANDS_FROM ? [] : ['fore4L', 'fore4R']), 'hip', 'tail2', 'tail4'];

const near = (high, gone) => Math.max(0, 1 - Math.max(0, high) / gone) ** 1.5;

/** place(bone) -> [x, y, z] where it is now, heights, from its feet; ground: how high the ground lies there. -> [x, z, wide, much] for each of footingOf(), the farther up the wider and weaker */
export function spotsUnder(rest, place, ground = 0) {
    return footingOf(rest).map((bone) => {
        const [x, y, z] = place(bone), paw = bone[4] === '4' && bone.length === 6, kind = paw ? FOOT : bone === 'hip' ? TRUNK : TAIL, high = y - ground - (paw ? rest[bone][1] : 0), close = near(high, kind.gone);
        return [x + (paw ? FOOT.ahead : 0), z, kind.wide * (1.5 - 0.5 * close), kind.much * close];
    });
}
