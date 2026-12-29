// A hill in the meadow as a place in depth: the slope with its plants, the sky and the far hills behind its crest, and one live dragon that stands or hops on it.
// The eye only moves a little to the sides, so near things pass far ones. What lies on it is up to the scene (storage/meadow.js, farm/place.js);
// the hill itself is described in data/schoolway.js. While snow lies in the light it is given, hill and far hills are white.
import { hangInDepth } from '../ambient/deep.js';
import { BEAT_MS } from '../ambient/timing.js';
import { artPath } from '../art.js';
import { calm } from '../calm.js';
import { AIR, BY_NIGHT, EYE, FAR as OUTSIDE, FORMS, GRASS, HILL, MOVING, SNOW, TALL, farFor, leanOn } from '../data/schoolway.js';
import { createLean } from '../encounter/lean.js';
import { hopAt } from '../encounter/way.js';
import { fidelity } from '../fidelity.js';
import { evened } from '../kit/evened.js';
import { quieter, snowOn, snowOver } from '../kit/snow.js';
import { varied } from '../kit/varied.js';
import { isWinter } from '../kit/winter.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';
import { driftAt } from './drifts.js';
import { fitted } from './fitted.js';
import { groundMesh, hill, seenAt } from './ground.js';
import { windowCamera } from './maths.js';
import { createStage } from './stage.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas, and how much of its height the dragon fills
const LOW_PX = 480; // a window this low shows only the slope
const HOP_SECONDS = 0.8;

const NEAR = 4.5, BEYOND = 6; // the ground reaches from here to so far behind the crest
const smooth = hill(HILL);
export const blend = (a, b, t) => a.map((one, i) => one + (b[i] - one) * t);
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

const turn = () => new Promise((next) => { setTimeout(next, 0); }); // the page gets its turn between two pictures
/** picture: loaded; paint(picture): another one instead of it. Where that cannot be painted the first one stays. */
function replaced(picture, paint) {
    try { const now = paint(picture); letGo(picture); return now; } catch (error) { console.warn(error); return picture; }
}

/**
 * canvas: where it is drawn; light: of the hour and the weather (data/light.js, encounter/light.js); plants: [{ art, x, z, height, built: it does not grow, white: snow is painted on it already }], each gets a look of its own (kit/varied.js); arts: more pictures the scene needs;
 * outside: names of those on which snow lies in winter, like on the plants; far: what hangs behind the crest, as FAR in data/schoolway.js, else the sky and the hills there;
 * shape(height, seen, low, { near, far }): the hill in another form, laid anew for every size of the window -> { height(x, z), step: of its net, rowsAt: as for groundMesh }; low: only the slope is seen;
 * middle(): px from the left of what the eye stands straight before, else the middle of the window; laid(land): called whenever the window has got its size: now the scene lays its own things; lost(): it cannot be shown any longer.
 * -> null where there is no WebGL or a picture is missing, else {
 *   land                      what laid() gets, see below
 *   stand({ x, y, tall }, on) where the dragon stands: px of its feet and its height; on: 'ground', or the z of a thing it stands on
 *   hop({ x, y, tall }, on)   it hops there; resolves when it has come
 *   show(dragon, floor)       dragon(): its canvas now; floor: the floor in it (0 top .. 1 bottom)
 *   painted(now)              whenever the dragon has painted itself: draws the picture. -> how many px a thing at z moves with the eye: shift(z)
 *   leave()
 * }
 * land: { stage, light, shadow: a soft round picture, height(x, z), picture(name), placeAt(x, y): px -> [x, y, z] on the ground, or null, pxOf([x, y, z]) -> { x, y, unit: px of one unit there },
 *         unit(): px of one unit in the plane z = 0, seen(): the window in that plane, enlarge(z): how much larger than there a thing is seen, plant(key, { art, x, z, height, turned }) }
 */
export async function createHillside(canvas, { light, plants: grown, arts = [], outside = [], far = OUTSIDE, shape = null, middle = null, laid, lost }) {
    const plants = varied(grown), snowy = isWinter(light), meadow = snowy ? SNOW.ground : 'race/forest-ground', inSnow = (picture) => (snowy ? replaced(picture, (one) => snowOver(one, far.part)) : picture);
    const farHere = farFor((TALL.high.top - TALL.high.bottom) * (canvas.clientWidth / Math.max(1, canvas.clientHeight)), far).art;
    const names = [...new Set([farHere, meadow, ...plants.map((plant) => plant.art), ...arts])];
    const pictures = new Map(await Promise.all(names.map(async (name) => [name, await unpacked(artPath(name)).catch(() => null)])));
    const missing = [...pictures.values()].some((picture) => !picture);
    let stage = null;
    try { stage = missing || !canvas.isConnected ? null : createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) { pictures.forEach((picture) => picture && letGo(picture)); return null; }

    if (snowy) {
        pictures.set(farHere, inSnow(pictures.get(farHere)));
        pictures.set(meadow, replaced(pictures.get(meadow), (one) => quieter(one, SNOW.colour, SNOW.strokes)));
        const lies = new Map([...outside.map((art) => [art, false]), ...plants.filter((plant) => !plant.white).map((plant) => [plant.art, !plant.built])]);
        for (const [art, grows] of lies) { pictures.set(art, replaced(pictures.get(art), (one) => snowOn(one, grows))); await turn(); }
        if (!canvas.isConnected) { stage.dispose(); pictures.forEach(letGo); return null; }
    }
    else pictures.set(meadow, replaced(pictures.get(meadow), evened));
    stage.forms({ ...FORMS, sun: light.sun });
    stage.light(light.place);
    const size = fitted(canvas), lean = createLean(), shadow = softSpot(snowy ? SNOW.spot : '28 34 16');
    let planted = new Set(); // keys of what grows there as the window is now
    let height = smooth, seen = null, unitPx = 1, dragon = null, below = 0.09, at = null, tall = 1, walk = null, drawnAt = 0;

    const airAt = (x, y, away) => [AIR.left + x * (AIR.right - AIR.left), AIR.top - y * (AIR.top - AIR.bottom), 0].map((one, i) => EYE[i] + ((one - EYE[i]) * away) / EYE[2]);
    const air = hangInDepth(stage, snowy ? [] : light.motes ? BY_NIGHT : MOVING, { pointAt: airAt, depth: (x, y) => EYE[2] - seenAt(smooth, { eye: EYE, window: AIR }, x, y)[2], across: (AIR.right - AIR.left) / EYE[2] });
    const placeAt = (x, y) => seenAt(height, { eye: EYE, window: seen }, x / canvas.clientWidth, y / canvas.clientHeight);
    const enlarge = (z) => EYE[2] / (EYE[2] - z);
    const plant = (key, { art, x, z, height: high, turned }) => {
        const picture = pictures.get(art), [w, h] = sizeOf(picture), y = height(x, z);
        planted.add(key);
        stage.sheet(`shadow-${key}`, { at: [x, y, z - 0.02], width: (high * w) / h, height: high * 0.16, below: 0.5, picture: shadow, onTop: true, shared: true });
        stage.sheet(key, { at: [x, y, z], width: ((turned ? -high : high) * w) / h, height: high, below: 0.03, picture, foot: high * (snowy ? 0.05 : 0.09), tufts: !snowy, haze: [0.8, 0.9, 0.94, z < HILL.crest ? 0.16 : 0], shared: true });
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
        stage.mesh('ground', groundMesh(height, { left: -reach, right: reach, near: NEAR, far: beyond, step: form?.step, rowsAt: form?.rowsAt, paint: painted(snowy ? SNOW : GRASS) }), pictures.get(meadow));
        layFar();
        planted = new Set();
        plants.forEach((one, i) => plant(`plant${i}`, one));
        laid(land);
        for (const key of before) if (!planted.has(key)) for (const one of [key, `shadow-${key}`]) stage.remove(one); // a window of another shape has other plants
    }

    // what is far away: in the middle of the window, a wide window gets a wide painting
    async function layFar() {
        const { z, foot, part } = far, middle = (seen.left + seen.right) / 2 / enlarge(z), { art, wide, tall: high } = farFor(seen.right - seen.left, far), left = middle - wide / 2, right = middle + wide / 2;
        if (!pictures.has(art)) { // the window has become wide
            const picture = await unpacked(artPath(art)).catch(() => null);
            if (!stage || !picture || pictures.has(art)) return letGo(picture);
            pictures.set(art, inSnow(picture));
            return layFar();
        }
        stage.panel('far', [[left, foot, z], [right, foot, z], [left, foot + high, z], [right, foot + high, z]], pictures.get(art), [0, 0, 1, part]);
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
    return {
        land,
        stand(spot, on = 'ground') { walk?.done(); walk = null; ({ place: at, tall } = spotOf(spot, on)); },
        hop(spot, on = 'ground') {
            const { place, tall: then } = spotOf(spot, on);
            walk?.done();
            return new Promise((resolve) => { walk = { from: at, to: place, tall: [tall, then], since: null, done: resolve }; });
        },
        show(canvasNow, floor) { dragon = canvasNow; below = 1 - floor; },
        painted(now = performance.now()) {
            if (!stage || document.hidden) return null;
            const gap = Math.min(0.1, (now - drawnAt) / 1000);
            drawnAt = now;
            size.fit();
            if (walk) {
                walk.since ??= now;
                const t = Math.min(1, (now - walk.since) / 1000 / HOP_SECONDS);
                at = hopAt(walk.from, walk.to, t);
                tall = walk.tall[0] + (walk.tall[1] - walk.tall[0]) * t;
                if (t === 1) { walk.done(); walk = null; }
            }
            const aside = lean.at(gap) * leanOn(seen.right - seen.left), live = dragon?.();
            if (live?.width && at) {
                const high = tall / FIGURE;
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
