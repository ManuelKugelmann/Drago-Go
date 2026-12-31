// The painting behind a meeting: a body with depth where scripts/cut-places.py has made one (public/art/deep/), else the flat painting on the
// floor and on a far wall. Either way it lies on the floor y = 0 and is, seen from where the eye rests, as it was painted.
import { artPath } from '../art.js';
import { AMBIENT } from '../data/ambient.js';
import { PLACES, STAGE } from '../data/meetings.js';
import { SUMMER } from '../map/three/seasons.js';
import { SUMMERLY, isWinter } from '../kit/winter.js';
import { bodyNumbers, bodyPictures, hangBody, letBodyGo, unhangBody } from '../scene3d/body.js';
import { windowCamera } from '../scene3d/maths.js';
import { edgeShifts, hangRelief, reliefSpots, unpackLayer } from '../scene3d/relief.js';
import { hangInDepth } from '../ambient/deep.js';
import { blossomsOf, fadedIn } from './blossoms.js';
import { coverWith, shiftAtEdge } from './cover.js';
import { overcast } from './overcast.js';
import { underVault } from './vault.js';
import { aroundOf } from '../scene3d/around.js';
import { meanOf } from '../scene3d/rooted.js';
import { letGo, pointsOf, sizeOf, unpacked } from '../unpacked.js';

const SMALL = [24, 42]; // points of the painting that are enough to know its colours
const FLOOR_WIDE = 40; // how far floor and wall go to each side, world units

const TALLEST = 6.6; // the painting is at least so high in the plane of the dragon: beside a small one a tree stays a tree

const shapeOf = (picture) => { const [wide, tall] = sizeOf(picture); return wide / tall; };

const topOf = (sees) => Math.max(STAGE.tallest, sees.top), reachOf = (sees) => Math.min(STAGE.lowest, sees.bottom); // how far up and down the painting goes
const hungAt = (numbers, sees, least) => hangRelief(numbers, { eye: STAGE.eye, top: topOf(sees), bottom: STAGE.lowest, reach: reachOf(sees), aspect: numbers.aspect, least });
// a painting at its least size for this window, and how its edges move there
const leastOf = (numbers, sees) => { const least = hungAt(numbers, sees, TALLEST); return { least, edges: edgeShifts(numbers, unpackLayer(numbers.behind), least, STAGE.eye) }; };
const leanOf = (sees, deep) => (deep ? STAGE.lean.deep : STAGE.lean.flat) * sees.across; // how far the eye would like to go to a side
const covered = (known, sees) => coverWith(known.map(({ least, edges }) => ({ ...least, shift: shiftAtEdge(edges, STAGE.eye, sees.bottom, reachOf(sees)) })), sees.wide, leanOf(sees, true));

const SUMMERTIME = { light: {}, season: SUMMER };
const HEAVENLY = ['bird', 'star'];
/** What moves in a painting (data/ambient.js); the birds and stars of its sky are not there under the vault, petals fall only while something blooms, and over snow nothing flies that belongs to summer. */
export const movesIn = (name, vaulted, now = SUMMERTIME) => (AMBIENT[name] ?? []).filter(({ kind, petal }) => !(vaulted && HEAVENLY.includes(kind)) && !(petal && fadedIn(now) > 0.5) && !(isWinter(now.light) && SUMMERLY.includes(kind)));

// The paintings of a place as numbers: the one for a window held upright first, then the one for tablets and desktops.
async function paintingsOf(id) {
    const names = PLACES[id]?.wide ? [id, `${id}-wide`] : [id];
    return (await Promise.all(names.map(async (name) => { const numbers = await bodyNumbers(name); return numbers && { name, numbers }; }))).filter(Boolean);
}
/** Which of them covers what the window sees (cover.js). known: [{ numbers }], the upright one first. -> one of them */
export const bestFor = (known, sees) => known[covered(known.map(({ numbers }) => leastOf(numbers, sees)), sees).index];
// One of them with its pictures; null where they are missing.
async function loadBody(id, { name, numbers }, relit, vaulted, sky, now) {
    const [near, behind] = ['near', 'behind'].map((layer) => blossomsOf(`deep/${name}-${layer}`, now)), pictures = await bodyPictures(name, relit, name, true);
    if (!pictures) return null;
    [pictures.near, pictures.behind] = await Promise.all([pictures.near && near(pictures.near), behind(pictures.behind)]);
    if (vaulted) pictures.behind = await underVault(pictures.behind, id, name !== id);
    else if (sky) pictures.behind = await overcast(pictures.behind, id, name !== id, sky);
    return { name, numbers, pictures, moves: movesIn(`encounter-${name}`, vaulted, now) };
}

const SPARE = 0.25; // of the painting's width, past each edge of a window that is wider than the largest hang of the painting
// It hangs as large as the window needs. Only a window that even that does not cover sees the painting go on mirrored beside its edge.
// -> { hung: of hangRelief, sides: net past each edge, of its width, lean: how far the eye may go }
function deepFit({ numbers }, sees) {
    const { least, edges } = leastOf(numbers, sees), { grows, covers, lean } = covered([{ least, edges }], sees);
    return { hung: grows > 1 ? hungAt(numbers, sees, least.high * grows) : least, sides: covers ? 0 : (sees.wide / (least.wide * grows) - 1) / 2 + SPARE, lean: covers ? lean : leanOf(sees, true) };
}
const lampsOf = ({ name }, lamps) => (name.endsWith('-wide') ? lamps.wide : lamps.upright); // what shines on this painting of the place
// moves: the small things that move in it, each at its own depth; in the flat painting below, too
function hangDeep(stage, { name, numbers, pictures, moves }, lamps, { hung, sides, lean }) {
    let floor = null;
    const things = hangBody(stage, numbers, pictures, { hung, eye: STAGE.eye, sides, lamps: lampsOf({ name }, lamps), front: true, under: (positions) => { floor = positions; } });
    const spots = reliefSpots(numbers, [numbers.behind, numbers.near].filter(Boolean).map(unpackLayer), hung, STAGE.eye);
    return { wide: hung.wide, things, floor, lean, moving: hangInDepth(stage, moves, { ...spots, across: hung.wide / STAGE.eye[2] }) };
}

// The painting hangs so that its floor begins where the far wall stands, and so large that the window does not see past it: it grows
// about the line where its floor begins.
const FLOOR_LINE = STAGE.eye[1] - (STAGE.eye[1] * STAGE.eye[2]) / (STAGE.eye[2] - STAGE.wall);
const leastFlat = (floor, sees) => (topOf(sees) - FLOOR_LINE) / floor; // how high it hangs at least
function flatFit({ shape }, floor, sees) {
    const { grows, lean } = coverWith([{ wide: leastFlat(floor, sees) * shape, low: Infinity, shift: shiftAtEdge([], STAGE.eye, sees.bottom, reachOf(sees)) }], sees.wide, leanOf(sees, false));
    return { hung: { high: leastFlat(floor, sees) * grows, lowest: reachOf(sees) }, sides: 0, lean };
}
// Where a spot of the flat painting is in the world: the small things that move in it lie before its wall and its floor, behind the dragon.
const flatSpots = (floor, wide, high) => ({
    pointAt(u, v, away) { const share = away / STAGE.eye[2]; return [STAGE.eye[0] + ((u - 0.5) * wide - STAGE.eye[0]) * share, STAGE.eye[1] + (FLOOR_LINE + (floor - v) * high - STAGE.eye[1]) * share, STAGE.eye[2] - away]; },
    depth(u, v) { const falls = STAGE.eye[1] - FLOOR_LINE - (floor - v) * high; return Math.min(STAGE.eye[2] - STAGE.wall, falls > 0 ? (STAGE.eye[1] * STAGE.eye[2]) / falls : Infinity); },
});
function hangFlat(stage, { name, picture: painting, shape }, floor, lamps, { hung: { high, lowest }, lean }) {
    const [, , back] = STAGE.eye, line = FLOOR_LINE, wide = high * shape;
    // It is thrown on from where the eye rests. On the floor it reaches down to `lowest`, however little of it is ground.
    const drawn = (stretch) => ({
        view: windowCamera({ eye: STAGE.eye, window: { left: -wide / 2, right: wide / 2, top: line + floor * high * stretch, bottom: line - (1 - floor) * high * stretch }, near: 0.1, far: 100 }),
        sheet: { width: 2, height: 2, floor: 0.5, lineY: 0 },
        fade: 1,
    });
    const W = FLOOR_WIDE, front = back - 0.4, deep = (back - STAGE.wall) / back;
    stage.surface('floor', [[-W, 0, front], [W, 0, front], [-W, 0, STAGE.wall], [W, 0, STAGE.wall]], painting, drawn(Math.max(1, (line - lowest) / ((1 - floor) * high))));
    stage.surface('wall', [[-W, 0, STAGE.wall], [W, 0, STAGE.wall], [-W, 30, STAGE.wall], [W, 30, STAGE.wall]], painting, drawn(1));
    // Lamps lie on the far wall as the painting does.
    if (lamps) stage.sheet('lamps', { at: [0, 0, STAGE.wall], width: wide * deep, height: high * deep, below: 1 - floor, picture: lamps, onTop: true, glow: 1 });
    return { wide, things: [], floor: null, lean, moving: hangInDepth(stage, name, { ...flatSpots(floor, wide, high), across: wide / back }) };
}

// Where a spot of the floor is in the painting, seen from where the eye rests: [u, v], shares of it.
function paintedAt([x, z], { horizon, floor }, { high, wide, low = 1 }) {
    const [eyeX, eyeY, back] = STAGE.eye, share = back / (back - z), falls = eyeY * share;
    return [0.5 + (eyeX + (x - eyeX) * share) / wide, horizon === undefined ? floor + (FLOOR_LINE - eyeY + falls) / high : horizon + falls / (high * low)];
}
const ROUND = 1; // so many points to each side of a spot say which colour the ground has there

/**
 * id: of data/scenes.js; art: its painting; sees: { wide: how wide the window sees in the plane of the dragon, across: how wide the
 * window is that the eye's lean goes by, top, bottom: the window's upper and lower edge }, all in world units;
 * relit: light may fall on it from elsewhere than in the painting; vaulted: the vault of the hollow world stands where it shows the sky; sky: what covers it else (of light.js), null: nothing;
 * now: { light, season } outside, its blossoms go by that (blossoms.js). -> null where there is no picture, else {
 *   deep                                 it has depth of its own
 *   broad                                the painting for wide windows hangs there
 *   shaped                               it is known which way every spot of it faces
 *   hang(stage, { floor, lamps, changed }) -> { wide: how wide the painting is in the plane z = 0, lean: how far the eye may go to a side without seeing past the painting, things: triangles of what stands near in it (scene3d/apart.js), floor: triangles of its far layer with the painted ground, null for a flat painting (scene3d/under.js) }. floor: where the ground begins in the flat painting (0 top .. 1 bottom);
 *                                        lamps: { upright, wide }: pictures of what shines on it, for each of its paintings; none where nothing does
 *                                        changed(hung): the other painting of the place has taken over (widen), hung as hang says
 *   widen(sees)                          the window sees more now (the phone was turned, the answers lie beside the dragon); -> as hang, only { lean } where the painting hangs as before, null where nothing changed.
 *                                        Where the place's other painting covers that window, it is fetched and takes over once its pictures are there: `changed` of hang is told
 *   ambient(seconds)                     the small things that move in the painting are where they are at that time; null: none of them is seen
 *   around(glows)                        the colours of the place around what stands in it (scene3d/around.js)
 *   handedOver()                         the graphics card has its pictures (the stage's ready()): their pixels, held a second time by the page, are given back.
 *                                        It can still be hung anew and asked for its colours.
 *   toneAt(x, z)                         the colour of the painted ground there, [r, g, b] from 0 to 255
 *   letGo()
 * }
 */
export async function loadBackdrop(id, art, sees, relit = false, vaulted = false, sky = null, now = SUMMERTIME) {
    const known = await paintingsOf(id), missing = new Set(), first = known.length ? bestFor(known, sees) : null;
    let body = null;
    for (const one of first ? [first, ...known.filter((other) => other !== first)] : []) {
        body = await loadBody(id, one, relit, vaulted, sky, now);
        if (body) break;
        missing.add(one.name);
    }
    const painting = body ? null : await unpacked(artPath(art)).catch(() => null);
    if (!body && !painting) return null;
    // What is asked of the pictures after the graphics card has them is kept, small: the flat one's shape, and the colours of them all.
    const flat = painting && { name: art, picture: painting, shape: shapeOf(painting) };
    let points = null;
    const colours = () => (points ??= pointsOf(body ? [body.pictures.behind, body.pictures.near].filter(Boolean) : [painting], ...SMALL));
    const letAllGo = () => { if (body) letBodyGo(body.pictures); else letGo(painting); };
    let floorLine = 0, hungFor = sees, fitFor = null, fit = null, again = null, moving = null, takeOver = null, coming = false, handed = false, gone = false;
    const hung = (now) => { moving = now.moving ?? null; return now; };
    // The window has grown so that the place's other painting covers it: that one is fetched, and takes over when its pictures are there.
    // Until then the hung one stays. The window only ever grows here (hungFor), so this happens once at the most.
    function turnOver() {
        const best = body && bestFor(known, hungFor);
        if (!best || best.name === body.name || coming || missing.has(best.name)) return;
        coming = true;
        loadBody(id, best, relit, vaulted, sky, now).catch((error) => { console.warn(error); return null; }).then((next) => {
            coming = false;
            if (!next) missing.add(best.name);
            else if (gone) letBodyGo(next.pictures);
            else takeOver(next);
        });
    }
    return {
        deep: Boolean(body),
        get broad() { return Boolean(body?.name.endsWith('-wide')); },
        get shaped() { return Boolean(body && (body.pictures.nearShape || !body.pictures.near) && body.pictures.behindShape); },
        hang(stage, { floor, lamps, changed }) {
            floorLine = floor;
            fitFor = (seen) => (body ? deepFit(body, seen) : flatFit(flat, floor, seen));
            again = () => (body ? hangDeep(stage, body, lamps, fit) : hangFlat(stage, flat, floor, lamps.upright, fit));
            takeOver = (next) => {
                moving?.(null); // its small things go with it
                unhangBody(stage, { ...body.pictures, lamps: lampsOf(body, lamps) });
                body = next;
                points = null;
                fit = fitFor(hungFor);
                const now = hung(again());
                if (handed) { colours(); letAllGo(); } // the stage has taken its pictures at once
                changed(now);
            };
            fit = fitFor(hungFor);
            return hung(again());
        },
        widen(now) {
            if (!fit || (now.wide <= hungFor.wide && now.across <= hungFor.across && now.top <= hungFor.top && now.bottom >= hungFor.bottom)) return null;
            hungFor = { wide: Math.max(now.wide, hungFor.wide), across: Math.max(now.across, hungFor.across), top: Math.max(now.top, hungFor.top), bottom: Math.min(now.bottom, hungFor.bottom) };
            turnOver();
            const was = fit;
            fit = fitFor(hungFor);
            return fit.sides === was.sides && Object.keys(fit.hung).every((key) => fit.hung[key] === was.hung[key]) ? { lean: fit.lean } : hung(again()); // hung anew only where it has to be larger
        },
        ambient(seconds) { moving?.(seconds); },
        around: (glows) => aroundOf(colours(), ...SMALL, glows),
        toneAt(x, z) {
            const [wide, high] = SMALL, [u, v] = paintedAt([x, z], { horizon: body?.numbers.horizon, floor: floorLine }, body ? fit.hung : { high: fit.hung.high, wide: fit.hung.high * flat.shape });
            const column = Math.max(ROUND, Math.min(wide - 1 - ROUND, Math.floor(u * wide))), row = Math.max(ROUND, Math.min(high - 1 - ROUND, Math.floor(v * high))), points = colours(), near = [];
            for (let y = row - ROUND; y <= row + ROUND; y++) near.push(...points.subarray((y * wide + column - ROUND) * 4, (y * wide + column + ROUND + 1) * 4));
            return meanOf(near);
        },
        handedOver() { handed = true; colours(); letAllGo(); },
        letGo() { gone = true; letAllGo(); },
    };
}
