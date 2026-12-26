// The meadow of the first questions (asking.js) as a place in depth: a hill with a trodden way, stones, plants and the live dragon, all in one
// world. The eye only moves a little to the sides, so near things pass far ones. What it holds: src/data/schoolway.js.
import { hangInDepth } from '../ambient/deep.js';
import { BEAT_MS } from '../ambient/timing.js';
import { artPath } from '../art.js';
import { calm } from '../calm.js';
import { AIR, BY_NIGHT, EYE, FAR, FORMS, GRASS, HILL, MOVING, PLANTS, STONE, TALL, TRODDEN, TUFTS, farFor, leanOn } from '../data/schoolway.js';
import { createLean } from '../encounter/lean.js';
import { hopAt } from '../encounter/way.js';
import { fidelity } from '../fidelity.js';
import { fitted } from '../scene3d/fitted.js';
import { groundMesh, hill, layOn, seenAt, smooth, stoneMesh, wayMesh } from '../scene3d/ground.js';
import { windowCamera } from '../scene3d/maths.js';
import { createStage } from '../scene3d/stage.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas, and how much of its height the dragon fills
const LOW_PX = 480; // a window this low shows only the slope
const HOP_SECONDS = 0.8;
const NUMBER_PX = 128;

const height = hill(HILL);
const blend = (a, b, t) => a.map((one, i) => one + (b[i] - one) * t);
const grass = (x, z, normal) => {
    const up = Math.max(0, Math.min(1, (3 - z) / (3 - HILL.crest))), light = Math.max(0, normal[0] * -0.45 + normal[1] * 0.8 + normal[2] * 0.4), patch = 1 + 0.07 * Math.sin(x * 1.3 + z * 0.8) + 0.05 * Math.sin(x * 0.5 - z * 1.9);
    return blend(GRASS.low, GRASS.high, up).map((one) => one * patch * (GRASS.shade + (1 - GRASS.shade) * light));
};

/** A number as it is cut into a stone: dark, with a bright lower edge. */
function carved(text) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = canvas.height = NUMBER_PX;
    ctx.font = `800 ${NUMBER_PX * (text.length > 2 ? 0.6 : 0.72)}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgb(255 250 235 / 0.75)';
    ctx.fillText(text, NUMBER_PX / 2, NUMBER_PX * 0.56);
    ctx.fillStyle = '#33261c';
    ctx.fillText(text, NUMBER_PX / 2, NUMBER_PX * 0.53);
    return canvas;
}

function softSpot() {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = canvas.height = 64;
    const tone = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    tone.addColorStop(0, 'rgb(28 34 16 / 0.62)');
    tone.addColorStop(0.62, 'rgb(28 34 16 / 0.4)');
    tone.addColorStop(1, 'rgb(28 34 16 / 0)');
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
}

/**
 * canvas: where it is drawn; light: of the hour (data/light.js); column(): the part of the window with the answers { left, top, width, height } in px; lost(): it cannot be shown any longer.
 * -> null where there is no WebGL or a picture is missing, else {
 *   stones(list)              puts the stones there: [{ x, y, size: shares of the column in hundredths (path-value.js), text, lit }]; null takes them away
 *   stand({ x, y, tall }, on) where the dragon stands: px of its feet and its height; on: 'ground', or the z of a thing it stands on
 *   hop({ x, y, tall }, on)   it hops there; resolves when it has come
 *   show(dragon, floor)       dragon(): its canvas now; floor: the floor in it (0 top .. 1 bottom)
 *   painted(now)              whenever the dragon has painted itself: draws the picture. -> how many px a thing at z moves with the eye: shift(z)
 *   leave()
 * }
 */
export async function createMeadow(canvas, { light, column, lost }) {
    const farHere = farFor((TALL.high.top - TALL.high.bottom) * (canvas.clientWidth / Math.max(1, canvas.clientHeight))).art;
    const names = [...new Set([farHere, ...PLANTS.map((plant) => plant.art), 'map/ground/meadow', 'map/ground/gravel', 'encounter/grass', 'encounter/flowers'])];
    const pictures = new Map(await Promise.all(names.map(async (name) => [name, await unpacked(artPath(name)).catch(() => null)])));
    const missing = [...pictures.values()].some((picture) => !picture);
    let stage = null;
    try { stage = missing || !canvas.isConnected ? null : createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) { pictures.forEach((picture) => picture && letGo(picture)); return null; }

    stage.forms({ ...FORMS, sun: light.sun });
    stage.light(light.place);
    const size = fitted(canvas), lean = createLean(), shadow = softSpot(), carvings = new Map();
    let seen = null, unitPx = 1, listed = null, dragon = null, below = 0.09, at = null, tall = 1, walk = null, drawnAt = 0;

    const airAt = (x, y, away) => [AIR.left + x * (AIR.right - AIR.left), AIR.top - y * (AIR.top - AIR.bottom), 0].map((one, i) => EYE[i] + ((one - EYE[i]) * away) / EYE[2]);
    const air = hangInDepth(stage, light.motes ? BY_NIGHT : MOVING, { pointAt: airAt, depth: (x, y) => EYE[2] - seenAt(height, { eye: EYE, window: AIR }, x, y)[2], across: (AIR.right - AIR.left) / EYE[2] });
    const share = (x, y) => [x / canvas.clientWidth, y / canvas.clientHeight];
    const placeAt = (x, y) => seenAt(height, { eye: EYE, window: seen }, ...share(x, y));
    const enlarge = (z) => EYE[2] / (EYE[2] - z); // how much larger than in the plane z = 0 a thing is seen
    const sheet = (key, { art, x, z, height: high }) => {
        const picture = pictures.get(art), [w, h] = sizeOf(picture), y = height(x, z);
        stage.sheet(`shadow-${key}`, { at: [x, y, z - 0.02], width: (high * w) / h, height: high * 0.16, below: 0.5, picture: shadow, onTop: true, shared: true });
        stage.sheet(key, { at: [x, y, z], width: (high * w) / h, height: high, below: 0.03, picture, foot: high * 0.09, tufts: true, haze: [0.8, 0.9, 0.94, z < HILL.crest ? 0.16 : 0], shared: true });
    };

    function lay() {
        const { clientWidth: wide, clientHeight: high } = canvas, part = column(), { top, bottom } = high <= LOW_PX ? TALL.low : TALL.high;
        unitPx = high / (top - bottom);
        const middle = (part.left + part.width / 2) / unitPx;
        seen = { left: -middle, right: wide / unitPx - middle, top, bottom };
        const reach = Math.max(-seen.left, seen.right) * 2.2 + 2;
        stage.mesh('ground', groundMesh(height, { left: -reach, right: reach, near: 4.5, far: HILL.crest - 6, paint: grass }), pictures.get('map/ground/meadow'));
        layFar();
        PLANTS.forEach((plant, i) => sheet(`plant${i}`, plant));
        TUFTS.forEach(([across, down], i) => {
            const place = placeAt(part.left + across * part.width, part.top + (down - 0.23) / 0.77 * part.height);
            if (place) sheet(`tuft${i}`, { art: i % 3 ? 'encounter/grass' : 'encounter/flowers', x: place[0], z: place[2], height: i % 3 ? 0.42 : 0.5 });
        });
        if (listed) layStones();
    }

    // the sky and the hills far away: in the middle of the window, a wide window gets a wide painting
    async function layFar() {
        const { z, foot, part } = FAR, middle = (seen.left + seen.right) / 2 / enlarge(z), { art, wide, tall: high } = farFor(seen.right - seen.left), left = middle - wide / 2, right = middle + wide / 2;
        if (!pictures.has(art)) { // the window has become wide
            const picture = await unpacked(artPath(art)).catch(() => null);
            if (!stage || !picture || pictures.has(art)) return letGo(picture);
            pictures.set(art, picture);
            return layFar();
        }
        stage.panel('far', [[left, foot, z], [right, foot, z], [left, foot + high, z], [right, foot + high, z]], pictures.get(art), [0, 0, 1, part]);
    }

    function layStones() {
        const part = column(), places = listed.map(({ x, y }) => placeAt(part.left + (x / 100) * part.width, part.top + (y / 100) * part.height));
        const line = smooth([[places[0][0] - 0.2, 4], ...places.map(([x, , z]) => [x, z])]), room = Math.min(part.width, part.height * 0.95), half = (0.075 * room) / unitPx; // in a low window the rows lie closer
        stage.mesh('way', wayMesh(height, line, { wide: () => half, color: TRODDEN }), pictures.get('map/ground/gravel'), { soft: true });
        listed.forEach(({ size: large, text, lit, y }, i) => {
            const [x, , z] = places[i], radius = ((0.098 + 0.02 * (1 - large) * 4) * room) / unitPx / enlarge(z) * (0.82 + 0.18 * large);
            const { mesh, top } = stoneMesh(height, { at: [x, z], radius, high: radius * 0.3, seed: i * 2.1, color: (shine) => blend(STONE.dark, STONE.bright, shine).map((one) => one * (lit ? 1.18 : 1)) });
            stage.mesh(`under${i}`, layOn({ ...top, middle: [x + radius * 0.1, height(x, z) + 0.05, z + radius * 0.1] }, { wide: radius * 2.9, tall: radius * 2.7 }), shadow, { soft: true });
            stage.mesh(`stone${i}`, mesh, pictures.get('map/ground/gravel'));
            if (!carvings.has(text)) carvings.set(text, carved(text));
            stage.mesh(`number${i}`, layOn(top, { wide: radius * 1.35, tall: radius * 1.7 }), carvings.get(text), { soft: true });
            for (const key of ['stone', 'number']) stage.lightOn(`${key}${i}`, light.things); // the answers are easy to see at every hour
        });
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
        stones(list) {
            if (listed) listed.forEach((_, i) => { for (const key of ['under', 'stone', 'number']) stage.move(`${key}${i}`, null); });
            listed = list;
            if (!list) return stage.move('way', null);
            layStones();
            list.forEach((_, i) => { for (const key of ['under', 'stone', 'number']) stage.move(`${key}${i}`, [0, 0, 0]); });
            stage.move('way', [0, 0, 0]);
        },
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
