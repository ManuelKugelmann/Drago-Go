// A hill in the meadow as a place in depth: the slope with its plants, the sky and the far hills behind its crest, and one live dragon that stands or walks on it.
// The eye only moves a little to the sides, so near things pass far ones. What lies on it is up to the scene (storage/meadow.js, farm/place.js);
// the hill itself is described in data/schoolway.js.
import { hangInDepth } from '../ambient/deep.js';
import { BEAT_MS } from '../ambient/timing.js';
import { artPath } from '../art.js';
import { calm } from '../calm.js';
import { AIR, BY_NIGHT, EYE, FAR as OUTSIDE, FORMS, GRASS, HILL, MOVING, TALL, farFor, leanOn } from '../data/schoolway.js';
import { createLean } from '../encounter/lean.js';
import { goAlong } from '../encounter/way.js';
import { fidelity } from '../fidelity.js';
import { varied } from '../kit/varied.js';
import { pieceOf, sunlight } from '../parallax/valleySun.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';
import { driftAt } from './drifts.js';
import { fitted } from './fitted.js';
import { groundMesh, hill, seenAt } from './ground.js';
import { windowCamera } from './maths.js';
import { createStage } from './stage.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas, and how much of its height the dragon fills
/** How wide the live dragon's canvas is, CSS px, so that it is painted just as large as it is shown where it stands `tall` px high. */
export const canvasWide = (tall) => Math.ceil((tall / FIGURE) * LIVE_ASPECT);
const LOW_PX = 480; // a window this low shows only the slope
const PACE = 1.8, LEAST_SECONDS = 0.6; // how many of its heights it gets on in a second; how long a way takes at least
const BEFORE_FAR = 0.1, OF_ITS_OWN = [1, 1, 1]; // the light of the magic sun hangs so far before the painting, and no hour changes it

const NEAR = 4.5, BEYOND = 6; // the ground reaches from here to so far behind the crest
const smooth = hill(HILL);
export const blend = (a, b, t) => a.map((one, i) => one + (b[i] - one) * t);
/** The light on what is built and stands far back in the place: of all of it the same, by night a little more than the grass has. */
export const onBuilt = (light) => blend(light.place, [...light.things, 0], 0.36);
const painted = ({ low, high, shade, drift: patches }) => (x, z, normal) => {
    const up = Math.max(0, Math.min(1, (3 - z) / (3 - HILL.crest))), light = Math.max(0, normal[0] * -0.45 + normal[1] * 0.8 + normal[2] * 0.4), drift = driftAt(x, z, patches);
    return blend(low, high, up).map((one, i) => one * drift[i] * (shade + (1 - shade) * light));
};

function softSpot(tint) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = canvas.height = 64;
    const tone = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    tone.addColorStop(0, `rgb(${tint} / 0.62)`);
    tone.addColorStop(0.62, `rgb(${tint} / 0.4)`);
    tone.addColorStop(1, `rgb(${tint} / 0)`);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
}


/**
 * canvas: where it is drawn; light: of the hour and the weather (data/light.js, encounter/light.js); plants: [{ art, x, z, height, built: it does not grow }], each gets a look of its own (kit/varied.js); arts: more pictures the scene needs;
 * far: what hangs behind the crest, as FAR in data/schoolway.js, with a sun of its own as in data/backdrops.js, else the sky and the hills there;
 * shape(height, seen, low, { near, far }): the hill in another form, laid anew for every size of the window -> { height(x, z), step: of its net, rowsAt: as for groundMesh }; low: only the slope is seen;
 * dress(name, picture): how a picture looks just now, a canvas or a promise of one, none: as it was painted; grass: the tones of the ground, as GRASS there; moving(list): what moves in the air just now, out of MOVING there;
 * middle(): px from the left of what the eye stands straight before, else the middle of the window; laid(land): called whenever the window has got its size: now the scene lays its own things; lost(): it cannot be shown any longer.
 * -> null where there is no WebGL or a picture is missing, else {
 *   land                      what laid() gets, see below
 *   stand({ x, y, tall }, on) where the dragon stands: px of its feet and its height; on: 'ground', or the z of a thing it stands on
 *   go({ x, y, tall }, { on, leaps, heads, went })   it walks there, or leaps over what lies before it; heads(way): turns it to where it goes; went(far, leaps): so many of its heights since the last picture; resolves when it has come
 *   seenFrom()                from how high the eye looks down on the dragon where it is now, radians: `above` of dragons/canvas.js
 *   show(dragon, floor)       dragon(): its canvas now; floor: the floor in it (0 top .. 1 bottom)
 *   painted(now)              whenever the dragon has painted itself: draws the picture. -> how many px a thing at z moves with the eye: shift(z)
 *   leave()
 * }
 * land: { stage, light, shadow: a soft round picture, height(x, z), picture(name), placeAt(x, y): px -> [x, y, z] on the ground, or null, pxOf([x, y, z]) -> { x, y, unit: px of one unit there },
 *         unit(): px of one unit in the plane z = 0, seen(): the window in that plane, enlarge(z): how much larger than there a thing is seen, plant(key, { art, x, z, height, turned }) }
 */
export async function createHillside(canvas, { light, plants: grown, arts = [], far = OUTSIDE, shape = null, dress = null, grass = GRASS, moving = (list) => list, middle = null, laid, lost }) {
    const plants = varied(grown);
    const farHere = farFor((TALL.high.top - TALL.high.bottom) * (canvas.clientWidth / Math.max(1, canvas.clientHeight)), far).art;
    const load = async (name) => {
        const picture = await unpacked(artPath(name)).catch(() => null), dressed = picture && dress ? await dress(name, picture) : picture;
        if (dressed !== picture) letGo(picture);
        return dressed;
    };
    const names = [...new Set([farHere, grass.ground, ...plants.map((plant) => plant.art), ...arts])];
    const pictures = new Map(await Promise.all(names.map(async (name) => [name, await load(name)])));
    const missing = [...pictures.values()].some((picture) => !picture);
    let stage = null;
    try { stage = missing || !canvas.isConnected ? null : createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) { pictures.forEach((picture) => picture && letGo(picture)); return null; }

    stage.forms({ ...FORMS, sun: light.sun });
    stage.light(light.place);
    const size = fitted(canvas), lean = createLean(), shadow = softSpot(grass.spot);
    let planted = new Set(); // keys of what grows there as the window is now
    let height = smooth, seen = null, unitPx = 1, sunny = null, dragon = null, below = 0.09, at = null, tall = 1, walk = null, drawnAt = 0;

    const airAt = (x, y, away) => [AIR.left + x * (AIR.right - AIR.left), AIR.top - y * (AIR.top - AIR.bottom), 0].map((one, i) => EYE[i] + ((one - EYE[i]) * away) / EYE[2]);
    const air = hangInDepth(stage, moving(light.motes ? BY_NIGHT : MOVING), { pointAt: airAt, depth: (x, y) => EYE[2] - seenAt(smooth, { eye: EYE, window: AIR }, x, y)[2], across: (AIR.right - AIR.left) / EYE[2] });
    const placeAt = (x, y) => seenAt(height, { eye: EYE, window: seen }, x / canvas.clientWidth, y / canvas.clientHeight);
    const enlarge = (z) => EYE[2] / (EYE[2] - z);
    const plant = (key, { art, x, z, height: high, turned, built = false }) => {
        const picture = pictures.get(art), [w, h] = sizeOf(picture), y = height(x, z);
        planted.add(key);
        stage.sheet(`shadow-${key}`, { at: [x, y, z - 0.02], width: (high * w) / h, height: high * 0.16, below: 0.5, picture: shadow, onTop: true, shared: true });
        stage.sheet(key, { at: [x, y, z], width: ((turned ? -high : high) * w) / h, height: high, below: 0.03, picture, foot: high * 0.09, tufts: true, haze: [0.8, 0.9, 0.94, z < HILL.crest ? 0.16 : 0], shared: true, light: built ? onBuilt(light) : null });
    };
    const land = {
        stage, light, shadow, placeAt, enlarge, plant,
        height: (x, z) => height(x, z),
        picture: (name) => pictures.get(name),
        pxOf([x, y, z]) { const more = enlarge(z); return { x: (EYE[0] + (x - EYE[0]) * more - seen.left) * unitPx, y: (seen.top - EYE[1] - (y - EYE[1]) * more) * unitPx, unit: unitPx * more }; },
        unit: () => unitPx,
        seen: () => seen,
    };

    function lay() {
        const before = planted, { clientWidth: wide, clientHeight: high } = canvas, low = high <= LOW_PX, { top, bottom } = low ? TALL.low : TALL.high;
        unitPx = high / (top - bottom);
        const straight = middle?.() ?? wide / 2;
        seen = { left: -straight / unitPx, right: (wide - straight) / unitPx, top, bottom };
        const reach = Math.max(-seen.left, seen.right) * 2.2 + 2, beyond = HILL.crest - BEYOND, form = shape?.(smooth, seen, low, { near: NEAR, far: beyond });
        height = form?.height ?? smooth;
        stage.mesh('ground', groundMesh(height, { left: -reach, right: reach, near: NEAR, far: beyond, step: form?.step, rowsAt: form?.rowsAt, tile: grass.tile, paint: painted(grass) }), pictures.get(grass.ground));
        layFar();
        planted = new Set();
        plants.forEach((one, i) => plant(`plant${i}`, low ? { ...one, ...one.low } : one));
        laid(land);
        for (const key of before) if (!planted.has(key)) for (const one of [key, `shadow-${key}`]) stage.remove(one); // a window of another shape has other plants
    }

    // what is far away: in the middle of the window or a share of it aside, a wide window gets a wide painting
    async function layFar() {
        const { z, foot, part, aside = 0 } = far, middle = ((seen.left + seen.right) / 2 + (seen.right - seen.left) * aside) / enlarge(z), { art, wide, tall: high } = farFor(seen.right - seen.left, far), left = middle - wide / 2, right = middle + wide / 2;
        if (!pictures.has(art)) { // the window has become wide
            const picture = await load(art);
            if (!stage || !picture || pictures.has(art)) return letGo(picture);
            pictures.set(art, picture);
            return layFar();
        }
        stage.panel('far', [[left, foot, z], [right, foot, z], [left, foot + high, z], [right, foot + high, z]], pictures.get(art), [0, 0, 1, part]);
        if (!far.sun || !(sunny ??= sunlight(pictures.get(art), far.sun, light.magic))) return;
        const piece = pieceOf(far.sun), tallest = high / part;
        stage.sheet('sun', { at: [left + (piece.left + piece.width / 2) * wide, foot + high - (piece.top + piece.height) * tallest, z + BEFORE_FAR], width: piece.width * wide, height: piece.height * tallest, picture: sunny, light: OF_ITS_OWN, shared: true });
    }

    function leave() {
        if (!stage) return;
        walk?.done();
        lean.stop();
        size.leave();
        watcher.disconnect();
        stage.dispose();
        stage = null;
        pictures.forEach(letGo);
    }
    canvas.addEventListener('webglcontextlost', () => { if (stage) { leave(); lost(); } });
    const watcher = new ResizeObserver(() => { if (stage && canvas.clientHeight) lay(); });
    watcher.observe(canvas);
    lay();

    const spotOf = ({ x, y, tall: px }, on) => {
        const place = on === 'ground' ? placeAt(x, y) : [seen.left + x / unitPx, seen.top - y / unitPx, 0].map((one, i) => (i === 2 ? on : EYE[i] + (one - EYE[i]) / enlarge(on)));
        return { place, tall: px / unitPx / enlarge(place[2]) };
    };
    const seenFrom = () => (at ? Math.atan2(EYE[1] - at[1], EYE[2] - at[2]) : undefined);
    return {
        land,
        stand(spot, on = 'ground') { walk?.done(); walk = null; ({ place: at, tall } = spotOf(spot, on)); },
        go(spot, { on = 'ground', leaps = false, heads = null, went = null } = {}) {
            const { place, tall: then } = spotOf(spot, on);
            walk?.done();
            return new Promise((resolve) => { 
                const way = { x: place[0] - at[0], z: place[2] - at[2] }, far = Math.hypot(way.x, way.z) / then;
                heads?.(way);
                walk = { from: at, to: place, tall: [tall, then], leaps, foot: on === 'ground' && !leaps, went, since: null, seconds: calm() ? 0.01 : Math.max(LEAST_SECONDS, far / PACE), done: () => { heads?.(null); resolve(); } };
            });
        },
        seenFrom,
        show(canvasNow, floor) { dragon = canvasNow; below = 1 - floor; },
        painted(now = performance.now()) {
            if (!stage || document.hidden) return null;
            const gap = Math.min(0.1, (now - drawnAt) / 1000);
            drawnAt = now;
            size.fit();
            if (walk) {
                walk.since ??= now;
                const t = Math.min(1, (now - walk.since) / 1000 / walk.seconds), before = at;
                at = goAlong([walk.from, walk.to], t, walk.leaps);
                if (walk.foot) at[1] = height(at[0], at[2]);
                tall = walk.tall[0] + (walk.tall[1] - walk.tall[0]) * t;
                walk.went?.(Math.hypot(at[0] - before[0], at[2] - before[2]) / tall, walk.leaps);
                if (t === 1) { walk.done(); walk = null; }
            }
            const aside = lean.at(gap) * leanOn(seen.right - seen.left), live = dragon?.();
            if (live?.width && at) {
                const high = tall / FIGURE / Math.sqrt(Math.cos(seenFrom())); // seen from above it is less high than what stands upright here, and wider than its height would be
                stage.sheet('dragon', { at, width: high * LIVE_ASPECT, height: high, below, picture: live, onTop: true, light: light.dragon });
                stage.repaint('dragon');
            }
            const beat = BEAT_MS[fidelity()];
            air(calm() ? null : (Math.floor(now / beat) * beat) / 1000);
            stage.look(windowCamera({ eye: [aside, EYE[1], EYE[2]], window: seen, near: 0.1, far: 120 }));
            stage.draw();
            return (z) => (calm() ? 0 : aside * (1 - enlarge(z)) * unitPx);
        },
        leave,
    };
}
