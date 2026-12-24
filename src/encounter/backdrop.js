// The painting behind a meeting: a body with depth where scripts/cut-places.py has made one (public/art/deep/), else the flat painting on the
// floor and on a far wall. Either way it lies on the floor y = 0 and is, seen from where the eye rests, as it was painted.
import { artPath } from '../art.js';
import { PLACES, STAGE } from '../data/meetings.js';
import { bodyNumbers, bodyPictures, hangBody, letBodyGo } from '../scene3d/body.js';
import { windowCamera } from '../scene3d/maths.js';
import { edgeShifts, hangRelief, unpackLayer } from '../scene3d/relief.js';
import { coverWith, shiftAtEdge } from './cover.js';
import { aroundOf } from '../scene3d/around.js';
import { letGo, pointsOf, sizeOf, unpacked } from '../unpacked.js';

const SMALL = [24, 42]; // points of the painting that are enough to know its colours
const FLOOR_WIDE = 40; // how far floor and wall go to each side, world units

const TALLEST = 6.6; // the painting is at least so high in the plane of the dragon: beside a small one a tree stays a tree

const shapeOf = (picture) => { const [wide, tall] = sizeOf(picture); return wide / tall; };

const hungAt = (numbers, least) => hangRelief(numbers, { eye: STAGE.eye, top: STAGE.tallest, bottom: STAGE.lowest, aspect: numbers.aspect, least });
const covered = (known, sees) => coverWith(known.map(({ least, edges }) => ({ ...least, shift: shiftAtEdge(edges, STAGE.eye, sees.bottom, STAGE.lowest) })), sees.wide, sees.lean);

// The painting for a window held upright and the one for tablets and desktops: the one that covers what the window sees (cover.js).
async function loadBody(id, sees, relit) {
    const names = PLACES[id]?.wide ? [id, `${id}-wide`] : [id];
    const known = (await Promise.all(names.map(async (name) => {
        const numbers = await bodyNumbers(name), least = numbers && hungAt(numbers, TALLEST);
        return numbers && { name, numbers, least, edges: edgeShifts(numbers, unpackLayer(numbers.behind), least, STAGE.eye) };
    }))).filter(Boolean);
    if (!known.length) return null;
    const best = known[covered(known, sees).index];
    for (const one of [best, ...known.filter((other) => other !== best)]) {
        const pictures = await bodyPictures(one.name, relit);
        if (pictures) return { ...one, pictures };
    }
    return null;
}

const BELOW = 0.2; // of its height
const SPARE = 0.25; // of the painting's width, past each edge of a window that is wider than the largest hang of the painting
// It hangs as large as the window needs. Only a window that even that does not cover sees the painting go on mirrored beside its edge.
function hangDeep(stage, { numbers, pictures, least, edges }, lamps, sees) {
    const { grows, covers, lean } = covered([{ least, edges }], sees), hung = grows > 1 ? hungAt(numbers, least.high * grows) : least;
    let floor = null;
    const things = hangBody(stage, numbers, pictures, { hung, eye: STAGE.eye, sides: covers ? 0 : (sees.wide / hung.wide - 1) / 2 + SPARE, below: BELOW, lamps, front: true, under: (positions) => { floor = positions; } });
    return { wide: hung.wide, things, floor, lean: covers ? lean : sees.lean };
}

// The painting hangs so that its floor begins where the far wall stands, and so large that the window does not see past it: it grows
// about the line where its floor begins.
function hangFlat(stage, painting, floor, lamps, sees) {
    const [, up, back] = STAGE.eye, line = up - (up * back) / (back - STAGE.wall), least = (STAGE.tallest - line) / floor;
    const { grows, lean } = coverWith([{ wide: least * shapeOf(painting), low: Infinity, shift: shiftAtEdge([], STAGE.eye, sees.bottom, STAGE.lowest) }], sees.wide, sees.lean);
    const high = least * grows, wide = high * shapeOf(painting);
    // It is thrown on from where the eye rests. On the floor it reaches down to STAGE.lowest, however little of it is ground.
    const drawn = (stretch) => ({
        view: windowCamera({ eye: STAGE.eye, window: { left: -wide / 2, right: wide / 2, top: line + floor * high * stretch, bottom: line - (1 - floor) * high * stretch }, near: 0.1, far: 100 }),
        sheet: { width: 2, height: 2, floor: 0.5, lineY: 0 },
        fade: 1,
    });
    const W = FLOOR_WIDE, front = back - 0.4, deep = (back - STAGE.wall) / back;
    stage.surface('floor', [[-W, 0, front], [W, 0, front], [-W, 0, STAGE.wall], [W, 0, STAGE.wall]], painting, drawn(Math.max(1, (line - STAGE.lowest) / ((1 - floor) * high))));
    stage.surface('wall', [[-W, 0, STAGE.wall], [W, 0, STAGE.wall], [-W, 30, STAGE.wall], [W, 30, STAGE.wall]], painting, drawn(1));
    // Lamps lie on the far wall as the painting does.
    if (lamps) stage.sheet('lamps', { at: [0, 0, STAGE.wall], width: wide * deep, height: high * deep, below: 1 - floor, picture: lamps, onTop: true, glow: 1 });
    return { wide, things: [], floor: null, lean };
}

/**
 * id: of data/scenes.js; art: its painting; sees: { wide: how wide the window sees in the plane of the dragon, lean: how far the eye would
 * like to go to a side, bottom: the window's lower edge }, all in world units;
 * relit: light may fall on it from elsewhere than in the painting. -> null where there is no picture, else {
 *   deep                                 it has depth of its own
 *   shaped                               it is known which way every spot of it faces
 *   hang(stage, { floor, lamps }) -> { wide: how wide the painting is in the plane z = 0, lean: how far the eye may go to a side without seeing past the painting, things: triangles of what stands near in it (scene3d/apart.js), floor: triangles of its far layer with the painted ground, null for a flat painting (scene3d/under.js) }. floor: where the ground begins in the flat painting (0 top .. 1 bottom);
 *                                        lamps: picture of what shines on it, or null
 *   widen(sees)                          the window sees more now (the phone was turned, the answers lie beside the dragon); -> as hang, null where nothing changed
 *   around(glows)                        the colours of the place around what stands in it (scene3d/around.js)
 *   letGo()
 * }
 */
export async function loadBackdrop(id, art, sees, relit = false) {
    const body = await loadBody(id, sees, relit), painting = body ? null : await unpacked(artPath(art)).catch(() => null);
    if (!body && !painting) return null;
    let hungFor = sees, again = null;
    return {
        deep: Boolean(body),
        shaped: Boolean(body?.pictures.nearShape && body.pictures.behindShape),
        hang(stage, { floor, lamps }) {
            again = () => (body ? hangDeep(stage, body, lamps, hungFor) : hangFlat(stage, painting, floor, lamps, hungFor));
            return again();
        },
        widen(now) {
            if (now.wide <= hungFor.wide && now.lean <= hungFor.lean && now.bottom >= hungFor.bottom) return null;
            hungFor = { wide: Math.max(now.wide, hungFor.wide), lean: Math.max(now.lean, hungFor.lean), bottom: Math.min(now.bottom, hungFor.bottom) };
            return again?.();
        },
        around: (glows) => aroundOf(pointsOf(body ? [body.pictures.behind, body.pictures.near] : [painting], ...SMALL), ...SMALL, glows),
        letGo() { if (body) letBodyGo(body.pictures); else letGo(painting); },
    };
}
