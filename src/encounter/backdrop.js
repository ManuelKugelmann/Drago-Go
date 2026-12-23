// The painting behind a meeting: a body with depth where scripts/cut-places.py has made one (public/art/deep/), else the flat painting on the
// floor and on a far wall. Either way it lies on the floor y = 0 and is, seen from where the eye rests, as it was painted.
import { artPath, numbersPath } from '../art.js';
import { STAGE } from '../data/meetings.js';
import { windowCamera } from '../scene3d/maths.js';
import { hangRelief, reliefMesh, unpackLayer } from '../scene3d/relief.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';

const FLOOR_WIDE = 40; // how far floor and wall go to each side, world units
const MIRRORED = 1.3; // the window may be so much wider than the painting; a wider one would show the mirror image beside it
const TALLEST = 6.6; // the painting is at least so high in the plane of the dragon: beside a small one a tree stays a tree

const shapeOf = (picture) => { const [wide, tall] = sizeOf(picture); return wide / tall; };

async function loadBody(id, seen) {
    try {
        const numbers = await (await fetch(numbersPath(`deep/${id}`))).json(); // the knots of the net are as far apart to the side as down
        const hung = hangRelief(numbers, { eye: STAGE.eye, top: STAGE.tallest, bottom: STAGE.lowest, aspect: numbers.columns / numbers.rows, least: TALLEST });
        if (seen > hung.wide * MIRRORED) return null;
        const [near, behind] = await Promise.all(['near', 'behind'].map((layer) => unpacked(artPath(`deep/${id}-${layer}`))));
        return { numbers, near, behind, hung };
    } catch { return null; }
}

const SPARE = 0.25; // of the painting's width, past each edge of the window: the eye moves, and what is far moves with it
function hangBody(stage, { numbers, near, behind, hung }, lamps, seen) {
    const sides = Math.max(0, seen / hung.wide - 1) / 2 + SPARE, far = reliefMesh(numbers, unpackLayer(numbers.behind), hung, STAGE.eye, { sides });
    stage.mesh('behind', far, behind);
    if (lamps) stage.mesh('lamps', far, lamps, { soft: true, glow: true });
    stage.mesh('near', reliefMesh(numbers, unpackLayer(numbers.near), hung, STAGE.eye, { sides, holes: true }), near, { front: true });
    return hung.wide;
}

// The painting hangs so that its floor begins where the far wall stands.
function hangFlat(stage, painting, floor, lamps) {
    const [, up, back] = STAGE.eye, line = up - (up * back) / (back - STAGE.wall), high = (STAGE.tallest - line) / floor, wide = high * shapeOf(painting);
    // It is thrown on from where the eye rests. On the floor it reaches down to STAGE.lowest, however little of it is ground.
    const drawn = (stretch) => ({
        view: windowCamera({ eye: STAGE.eye, window: { left: -wide / 2, right: wide / 2, top: line + floor * high * stretch, bottom: line - (1 - floor) * high * stretch }, near: 0.1, far: 100 }),
        sheet: { width: 2, height: 2, floor: 0.5, lineY: 0 },
        fade: 1,
    });
    const W = FLOOR_WIDE, front = back - 0.4, deep = (back - STAGE.wall) / back;
    stage.surface('floor', [[-W, 0, front], [W, 0, front], [-W, 0, STAGE.wall], [W, 0, STAGE.wall]], painting, drawn(Math.max(1, (line - STAGE.lowest) / ((1 - floor) * high))));
    stage.surface('wall', [[-W, 0, STAGE.wall], [W, 0, STAGE.wall], [-W, 30, STAGE.wall], [W, 30, STAGE.wall]], painting, drawn(1));
    // Lamps lie on the far wall as the painting does, and go on mirrored like it.
    if (lamps) for (const side of [-1, 0, 1]) stage.sheet(`lamps${side}`, { at: [side * wide * deep, 0, STAGE.wall], width: (side ? -1 : 1) * wide * deep, height: high * deep, below: 1 - floor, picture: lamps, onTop: true, glow: 1 });
    return wide;
}

/**
 * id: of data/scenes.js; art: its painting; seen: how wide the painting has to be in the plane of the dragon to fill the window. -> null where there is no picture, else {
 *   deep                                 it has depth of its own
 *   hang(stage, { floor, lamps }) -> how wide the painting is in the plane z = 0. floor: where the ground begins in the flat painting (0 top .. 1 bottom);
 *                                        lamps: picture of what shines on it, or null
 *   widen(seen)                          the window is wider now, because the phone was turned
 *   letGo()
 * }
 */
export async function loadBackdrop(id, art, seen) {
    const body = await loadBody(id, seen), painting = body ? null : await unpacked(artPath(art)).catch(() => null);
    if (!body && !painting) return null;
    let hungFor = seen, again = null;
    return {
        deep: Boolean(body),
        hang(stage, { floor, lamps }) {
            again = body && (() => hangBody(stage, body, lamps, hungFor));
            return body ? again() : hangFlat(stage, painting, floor, lamps);
        },
        widen(now) {
            if (now <= hungFor) return;
            hungFor = now;
            again?.();
        },
        letGo() { for (const picture of [painting, body?.near, body?.behind]) if (picture) letGo(picture); },
    };
}
