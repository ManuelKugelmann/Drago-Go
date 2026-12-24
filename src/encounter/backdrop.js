// The painting behind a meeting: a body with depth where scripts/cut-places.py has made one (public/art/deep/), else the flat painting on the
// floor and on a far wall. Either way it lies on the floor y = 0 and is, seen from where the eye rests, as it was painted.
import { artPath } from '../art.js';
import { PLACES, STAGE } from '../data/meetings.js';
import { bodyNumbers, bodyPictures, hangBody, letBodyGo } from '../scene3d/body.js';
import { windowCamera } from '../scene3d/maths.js';
import { hangRelief } from '../scene3d/relief.js';
import { aroundOf } from '../scene3d/around.js';
import { letGo, pointsOf, sizeOf, unpacked } from '../unpacked.js';

const SMALL = [24, 42]; // points of the painting that are enough to know its colours
const FLOOR_WIDE = 40; // how far floor and wall go to each side, world units
const MIRRORED = 1.3; // the window may be so much wider than the painting; a wider one would show the mirror image beside it
const TALLEST = 6.6; // the painting is at least so high in the plane of the dragon: beside a small one a tree stays a tree

const shapeOf = (picture) => { const [wide, tall] = sizeOf(picture); return wide / tall; };

async function loadBody(id, seen, relit) {
    for (const name of PLACES[id]?.wide ? [id, `${id}-wide`] : [id]) { // the painting for a window held upright, and the one for tablets and desktops
        const numbers = await bodyNumbers(name), hung = numbers && hangRelief(numbers, { eye: STAGE.eye, top: STAGE.tallest, bottom: STAGE.lowest, aspect: numbers.aspect, least: TALLEST });
        if (!hung || seen > hung.wide * MIRRORED) continue;
        const pictures = await bodyPictures(name, relit);
        if (pictures) return { numbers, pictures, hung };
    }
    return null;
}

const BELOW = 0.2; // of its height
const SPARE = 0.25; // of the painting's width, past each edge of the window: the eye moves, and what is far moves with it
function hangDeep(stage, { numbers, pictures, hung }, lamps, seen) {
    let floor = null;
    const things = hangBody(stage, numbers, pictures, { hung, eye: STAGE.eye, sides: Math.max(0, seen / hung.wide - 1) / 2 + SPARE, below: BELOW, lamps, front: true, under: (positions) => { floor = positions; } });
    return { wide: hung.wide, things, floor };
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
 * id: of data/scenes.js; art: its painting; seen: how wide the painting has to be in the plane of the dragon to fill the window;
 * relit: light may fall on it from elsewhere than in the painting. -> null where there is no picture, else {
 *   deep                                 it has depth of its own
 *   shaped                               it is known which way every spot of it faces
 *   hang(stage, { floor, lamps }) -> { wide: how wide the painting is in the plane z = 0, things: triangles of what stands near in it (scene3d/apart.js), floor: triangles of its far layer with the painted ground, null for a flat painting (scene3d/under.js) }. floor: where the ground begins in the flat painting (0 top .. 1 bottom);
 *                                        lamps: picture of what shines on it, or null
 *   widen(seen)                          the window is wider now, because the phone was turned; -> as hang, null where nothing changed
 *   around(glows)                        the colours of the place around what stands in it (scene3d/around.js)
 *   letGo()
 * }
 */
export async function loadBackdrop(id, art, seen, relit = false) {
    const body = await loadBody(id, seen, relit), painting = body ? null : await unpacked(artPath(art)).catch(() => null);
    if (!body && !painting) return null;
    let hungFor = seen, again = null;
    return {
        deep: Boolean(body),
        shaped: Boolean(body?.pictures.nearShape && body.pictures.behindShape),
        hang(stage, { floor, lamps }) {
            again = body && (() => hangDeep(stage, body, lamps, hungFor));
            return body ? again() : { wide: hangFlat(stage, painting, floor, lamps), things: [], floor: null };
        },
        widen(now) {
            if (now <= hungFor) return null;
            hungFor = now;
            return again?.();
        },
        around: (glows) => aroundOf(pointsOf(body ? [body.pictures.behind, body.pictures.near] : [painting], ...SMALL), ...SMALL, glows),
        letGo() { if (body) letBodyGo(body.pictures); else letGo(painting); },
    };
}
