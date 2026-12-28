// The whole picture of a building site on one canvas: the still layers of backdrop.js, the bridge, the wagon, the
// pile and what the finger holds. The camera moves a little closer while the dragon rolls over the bridge.
import { LOWER, MARGIN, paintFar, paintNear, paintShore, shoreTop } from './backdrop.js';
import { WATER } from './crossing.js';
import { drawTrain, drawTumble } from './convoy.js';
import { chips, createEffects, drawEffects, drip, petals, plop, splash } from './effects.js';
import { drawDock } from './dock.js';
import { createFloats } from './floats.js';
import { landscapeOf } from './landscape.js';
import { partsFor } from './parts.js';
import { cellsBetween, pieceText } from './budget.js';
import { drawPile, drawPrices, drawStock } from './pile.js';
import { drawSign } from './sign.js';
import { drawDeck, drawGirder, drawJoint, drawPlank, drawRope, drawShade, drawStrut, drawTag, tagHalf, tagHigh } from './timber.js';
import { GOLD, INK, TIMBER } from './themes.js';
import { sharpnessOf } from '../zoom.js';
import { inHour } from '../hour.js';
import { hexInHour } from '../hour-colour.js';
import { cellX, toX, toY } from './view.js';
import { ROAD, behindPx, flatAt, horizonOf, nearOf } from './eye.js';
import { REACH, ROPE, STEEL, laidPlanks, madeOf, openings, reachOf, slotFor, strutFault } from './site.js';

const TAG = 14; // px of the writing under a plank that lies

const SHOWN = 0.13, SOFT = 0.011; // a joint gives by hundredths of a cell; the picture shows it larger, up to SHOWN cells more
const CLOSER = 0.09; // how much nearer the camera comes during the drive; the far land comes a third of that
const SHORE_OUT = 60; // px the shore in front sinks further than its own height during the drive: its reeds stand 42 px above its edge, and nothing of it is left as a sliver
const THIN = 0.42; // a rope, as thick as a strut
// Where the price of a piece hangs, of its length from the deck (prices()). Under the deck hang the planks' tags, so there it hangs lower, as long as they are there. PRICE_BEYOND: px from its far joint.
const AROUND = [[0, 1], [1, 0], [-1, 0], [1, 1], [-1, 1], [2, 0], [-2, 0], [2, 1], [-2, 1], [0, 2]]; // places around the far end of a piece, in widths and heights of its tag, the nearest first
const PRICE_ABOVE = [0.5, 0.3, 0.72], PRICE_BELOW = [0.66, 0.82, 0.5], PRICE_BEYOND = 20, PRICE_SHORT = 24; // PRICE_SHORT: px of a cell under which a price is too wide for its piece
const NEAR_BEND = 0.24; // cells the middle of a bar bends out at full load

// The still layers, each on a canvas of its own. again: called when a picture has arrived that belongs on it.
const LAYERS = {
    far: ({ view, theme, ratio }, again) => paintFar(view, theme, ratio, again),
    near: ({ view, theme, level, ratio }, again) => paintNear(view, theme, level, ratio, again),
    shore: ({ view, theme, ratio }, again) => paintShore(view, theme, ratio, again),
};

/** strips: friend's moving pictures { stand, walk, fly } (dragonStripSteps). tall: how tall it is beside a grown dragon. hour: the light of dusk or night on land and water (games/hour.js); bridge, wagon and signs stay bright. */
export function createScene(theme, strips, tall, hour = null) {
    const waters = theme.water.map((colour) => hexInHour(colour, hour)); // the water moves: its colours take the hour, the still layers are multiplied
    return { theme: { ...theme, parts: partsFor(Math.random) }, next: null, strips, coming: null, tall, hour, waters, floats: createFloats(theme.floats, hour), view: null, ratio: 1, layers: {}, late: new Set(), effects: createEffects(), time: 0, close: 0, shake: 0, stale: false };
}

/** The dragon's moving pictures in another size: they take the place of the ones shown as soon as all of them are painted. */
export function restrip(scene, strips) {
    scene.coming = strips;
}

/** Whether a moving picture of the dragon is still being painted. */
export const isStripping = (scene) => Object.values(scene.coming ?? scene.strips).some((strip) => strip.next);

// Every bridge stands at another place of the land, as soon as its pictures are there.
function nextPlace(scene) {
    if (scene.next && landscapeOf(scene.next)) scene.theme = scene.next;
    scene.next = { ...scene.theme, parts: partsFor(Math.random, scene.theme.parts) };
    landscapeOf(scene.next);
}

/** most: device pixels per px at most (fewer on a slow phone). */
export function layoutScene(scene, canvas, view, level, most = 2) {
    const ratio = sharpnessOf(canvas, most);
    canvas.width = Math.round(view.width * ratio);
    canvas.height = Math.round(view.height * ratio);
    if (level !== scene.level) nextPlace(scene);
    Object.assign(scene, { view, ratio, level, stale: true });
}

/** Whether all still layers are there; until then nothing is drawn. */
export const isPainted = ({ layers }) => Object.keys(LAYERS).every((name) => layers[name]);

// Paints the still layers. One in every picture while the game opens and when a picture has arrived for one of them, since each takes long; all at once for a new size or level.
function refresh(scene, ctx) {
    const atOnce = scene.stale && isPainted(scene);
    if (scene.stale) {
        if (!atOnce) scene.layers = {}; // none of another size stays
        scene.late = new Set(Object.keys(LAYERS));
        shadeWater(scene, ctx);
        scene.stale = false;
    }
    for (const name of scene.late) {
        scene.late.delete(name);
        const layer = inHour(LAYERS[name](scene, () => scene.late.add(name)), scene.hour);
        scene.layers[name] = layer;
        if (name === 'far') shadeWater(scene, ctx); // a painted land has come, or none
        if (atOnce) continue;
        ctx.drawImage(layer, 0, 0, 1, 1); // the browser paints a canvas only when it is used: now, and not all of them together later
        return;
    }
}

function shadeWater(scene, ctx) {
    const { view, waters } = scene;
    const veil = ctx.createLinearGradient(0, toY(view, WATER), 0, toY(view, WATER - 2.2)), painted = landscapeOf(scene.theme);
    for (const [at, alpha] of painted ? [[0, 0], [0.4, 0.2], [1, 0.3]] : [[0, 0.42], [0.35, 0.72], [1, 1]]) veil.addColorStop(at, `${waters[at === 1 && !painted ? 2 : 1]}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`); // the painted river is water already
    scene.veil = veil;
}

/** Things to be seen when something happens; x, y in cells. */
export function burst(scene, what, x, y) {
    const { view, effects } = scene;
    if (what === 'splash') { splash(effects, toX(view, x), toY(view, WATER)); scene.shake = 0.25; }
    if (what === 'snap') { chips(effects, toX(view, x), toY(view, y)); scene.shake = 0.3; }
    if (what === 'plop') plop(effects, toX(view, x), toY(view, WATER));
    if (what === 'across') petals(effects, toX(view, x), toY(view, 2));
}

const shownAt = (rest, now) => { const off = now - rest; return now + Math.sign(off) * SHOWN * (1 - Math.exp(-Math.abs(off) / SOFT)); };

/** shore: where the upper edge of the shore in front lies just now, in the water's own px: what floats keeps before it. */
function water(ctx, scene, shore) {
    const { view, time } = scene, top = toY(view, WATER);
    ctx.fillStyle = scene.veil;
    ctx.beginPath();
    ctx.moveTo(-MARGIN, view.height + 60);
    for (let x = -MARGIN; x <= view.width + MARGIN; x += 12) ctx.lineTo(x, top + 1.8 * Math.sin(x / 21 + time * 1.6) + 1.2 * Math.sin(x / 9 - time * 2.1));
    ctx.lineTo(view.width + MARGIN, view.height + 60);
    ctx.fill();
    ctx.lineCap = 'round';
    ctx.strokeStyle = scene.waters[0];
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 13; i++) {
        const row = i % 5, x = ((i * 97 + time * (7 + row * 2)) % (view.width + 80)) - 40, y = top + 9 + row * 13, wide = 9 + ((i * 37) % 17) + 4 * Math.sin(time * 1.3 + i);
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + wide / 2, y - 2.5, x + wide, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    scene.floats(ctx, view.width, top + 40, Math.max(top + 90, view.height - 10), time, (y) => flatAt(view, y), shore);
}

// The bars of a bridge as drawn: from the drive while there is one, else as built with the loads of the last drive.
function eachBar(scene, model, draw) {
    const { view } = scene, { run, site, tint } = model;
    if (run) {
        const { nodes, bars } = run.truss, made = new Map(site.struts.map((strut) => [strut.id, strut.of]));
        for (const bar of bars) {
            const p = nodes[bar.a], q = nodes[bar.b];
            const ax = shownAt(p.x0, p.x), ay = shownAt(p.y0, p.y), bx = shownAt(q.x0, q.x), by = shownAt(q.y0, q.y);
            // a rope that is pushed together hangs down by what it is too long
            const bend = bar.slack ? Math.sqrt(Math.max(0, bar.rest ** 2 - (bx - ax) ** 2 - (by - ay) ** 2)) * 0.4 : bar.loose ? 0 : bar.kind === 'plank' ? bar.bend * 0.09 : Math.max(0, -bar.force) * 0.05;
            draw(bar.kind, toX(view, ax), toY(view, ay), toX(view, bx), toY(view, by), Math.min(bar.slack ? 1 : NEAR_BEND, bend) * view.cell, bar.loose ? 0.25 : bar.load, bar.id, made.get(bar.id));
        }
        return;
    }
    for (const plank of laidPlanks(site)) draw('plank', toX(view, plank.at), toY(view, 0), toX(view, plank.at + plank.cells), toY(view, 0), 0, (tint?.[`p${plank.id}`] ?? 0) * 0.5, `p${plank.id}`);
    for (const strut of site.struts) {
        const [ax, ay] = strut.a.split(',').map(Number), [bx, by] = strut.b.split(',').map(Number);
        draw('strut', toX(view, ax), toY(view, ay), toX(view, bx), toY(view, by), 0, (tint?.[strut.id] ?? 0) * 0.9, strut.id, strut.of);
    }
}

// Within a budget every piece carries what it costs, as long as it is being built: on the piece, at the first of its places where no other
// tag hangs (hung: [{ x, y, half }], the planks' tags) and the finger that shows a tap does not lie; the last place is beyond its far end.
// Where all of these are taken (a small site, two pieces to one rock) it hangs at the nearest free place around its far end, away from the deck.
// The longest pieces choose first. No price hangs over the banks, where the dragon stands.
function prices(ctx, scene, model, hung) {
    const { view } = scene, level = toY(view, 0), high = tagHigh(TAG) / 2, pieces = [];
    const { guide: hand } = model, taken = [...hung, ...(hand && hand.from.x === hand.to.x && hand.from.y === hand.to.y ? [{ ...hand.from, half: 16, high: 16 }] : [])];
    const floor = view.panel.top - 16 - Math.min(30, view.cell * 0.9); // the shore in front lies over what hangs lower (paintShore in backdrop.js, with its swell)
    const said = view.cell < PRICE_SHORT ? 'short' : 'full'; // on a small site only how many cells it has: what a cell costs lies beside the pile
    eachBar(scene, model, (kind, ax, ay, bx, by, bow, load, id) => { if (model.costs.pieces[id]) pieces.push({ text: model.costs.pieces[id][said], ax, ay, bx, by, long: Math.hypot(bx - ax, by - ay) }); });
    for (const { text, ax, ay, bx, by, long } of pieces.sort((a, b) => b.long - a.long)) {
        const [nx, ny, fx, fy] = Math.abs(ay - level) > Math.abs(by - level) ? [bx, by, ax, ay] : [ax, ay, bx, by]; // its end at the deck, and the far one
        const half = tagHalf(ctx, text, TAG), left = Math.max(half + 3, toX(view, 0) + half + 2), right = Math.min(view.width - half - 3, toX(view, view.gap) - half - 2);
        // two tags may touch at their sides; none hangs up into what stands over the site
        const free = ({ x, y }) => y - high >= view.top && y + high <= floor && !taken.some((tag) => Math.abs(tag.x - x) < tag.half + half - 2 && Math.abs(tag.y - y) < (tag.high ?? high) + high + 2);
        const places = [...(fy > level && hung.length ? PRICE_BELOW : PRICE_ABOVE), 1 + (high + PRICE_BEYOND) / long].map((at) => ({ x: Math.max(left, Math.min(right, nx + (fx - nx) * at)), y: ny + (fy - ny) * at, half }));
        const away = fy > level ? 1 : -1, within = (x) => Math.max(left, Math.min(right, x));
        const around = AROUND.map(([columns, rows]) => ({ x: within(fx + columns * (2 * half + 2)), y: fy + away * rows * (2 * high + 3), half }));
        const place = places.find(free) ?? around.find(free) ?? places[0];
        drawTag(ctx, text, place.x, place.y, TAG);
        taken.push(place);
    }
}

function bridge(ctx, scene, model, front) {
    const { view } = scene, { cell } = view, thick = Math.max(6.5, cell * 0.27), deck = Math.max(9, cell * 0.36);
    if (!front) { // the far side of the bridge, as the eye sees it (eye.js): nearer to the middle of the horizon, and smaller
        const small = nearOf(ROAD);
        eachBar(scene, model, (kind, ax, ay, bx, by, bow, load, id, of) => {
            const rope = of === ROPE, low = kind === 'plank' ? deck / 2 : 0, [fx, fy] = behindPx(view, ax, ay + low, ROAD), [gx, gy] = behindPx(view, bx, by + low, ROAD);
            drawShade(ctx, fx, fy, gx, gy, (kind === 'plank' ? deck : rope ? thick * THIN : thick) * small, rope ? 0 : bow * small);
        });
        eachBar(scene, model, (kind, ax, ay, bx, by, bow, load, id) => { // the top of the deck: a narrow band up to its far edge
            if (kind === 'plank') drawDeck(ctx, ax, ay, bx, by, bow, model.site.planks[Number(id.slice(1))].cells, (x, y) => behindPx(view, x, y, ROAD));
        });
        return;
    }
    eachBar(scene, model, (kind, ax, ay, bx, by, bow, load, id, of) => {
        if (kind !== 'strut') return;
        if (of === ROPE) drawRope(ctx, ax, ay, bx, by, thick * THIN, bow + 1.5, load);
        else (of === STEEL ? drawGirder : drawStrut)(ctx, ax, ay, bx, by, thick, bow, load);
    });
    const tags = [];
    eachBar(scene, model, (kind, ax, ay, bx, by, bow, load, id) => {
        if (kind !== 'plank') return;
        drawPlank(ctx, ax, ay, bx, by, deck, bow, load, model.site.planks[Number(id.slice(1))].cells);
        tags.push({ text: model.tags[id], x: (ax + bx) / 2, y: (ay + by) / 2 + deck + 11 + bow * 2 });
    });
    // What stands on a plank hangs under it; a long word under a short plank hangs a row lower than its neighbour instead of covering it.
    // On a small site within a budget the planks' numbers go once the deck is closed: they are done, and the prices of the pieces need their room.
    let edge = -Infinity, low = false;
    const hung = [], priced = model.costs && !model.run; // hung: where a tag hangs already
    for (const { text, x, y } of priced && view.cell < PRICE_SHORT ? [] : tags.sort((a, b) => a.x - b.x)) {
        const half = tagHalf(ctx, text, TAG);
        low = x - half < edge && !low;
        drawTag(ctx, text, x, y + (low ? tagHigh(TAG) + 2 : 0), TAG);
        hung.push({ x, y: y + (low ? tagHigh(TAG) + 2 : 0), half });
        edge = x + half + 2;
    }
    if (priced) prices(ctx, scene, model, hung);
}

function knots(ctx, scene, model) {
    const { view, time } = scene, { run, site } = model;
    if (run) {
        run.joints.forEach((joint, index) => { const now = run.truss.nodes[index]; drawJoint(ctx, joint.kind, toX(view, shownAt(joint.x, now.x)), toY(view, shownAt(joint.y, now.y)), { time }); });
        return;
    }
    for (const joint of model.joints) {
        const bare = joint.kind !== 'bank' && joint.kind !== 'firm' && !site.struts.some((strut) => strut.a === joint.key || strut.b === joint.key);
        drawJoint(ctx, joint.kind, toX(view, joint.x), toY(view, joint.y), { bare, time });
    }
}

// The rope over the open part of the gap, a knot in it for every metre where the child still counts, and how long it is.
function gauge(ctx, scene, model) {
    const { view, time } = scene, { site } = model, y = toY(view, 0);
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (const { from, to } of openings(site)) {
        ctx.setLineDash([1, 7]);
        ctx.beginPath();
        ctx.moveTo(toX(view, from) + 12, y);
        ctx.lineTo(toX(view, to) - 12, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fff3d6';
        if (model.count) for (let x = from + 1; x < to; x++) { ctx.beginPath(); ctx.arc(toX(view, x), y, 3.6, 0, Math.PI * 2); ctx.fill(); }
        const call = model.call === 'gap' ? 1.5 * Math.sin(time * 9) : 0;
        if (!model.drag?.over) drawTag(ctx, '?', toX(view, (from + to) / 2), y + 19 + call, 17);
    }
    if (!openings(site).length) return;
    const over = toY(view, 1.35), left = toX(view, 0), right = toX(view, view.gap), middle = (left + right) / 2;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (const [x, side] of [[left, 1], [right, -1]]) { ctx.moveTo(x + 7 * side, over - 5); ctx.lineTo(x, over); ctx.lineTo(x + 7 * side, over + 5); ctx.moveTo(x, over); ctx.lineTo(middle - side * 26, over); }
    ctx.stroke();
    drawTag(ctx, model.gap, middle, over, 18);
}

function ring(ctx, x, y, radius, colour, width = 3) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.lineWidth = width;
    ctx.strokeStyle = colour;
    ctx.stroke();
}

function dashed(ctx, x1, y1, x2, y2, colour, width) {
    ctx.setLineDash([8, 7]);
    ctx.lineCap = 'round';
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
}

const placeOf = (view, key) => { const [x, y] = key.split(',').map(Number); return { x: toX(view, x), y: toY(view, y) }; };

// What the finger is about to do.
function hand(ctx, scene, model) {
    const { view, time } = scene, { drag, site, picked } = model, deck = Math.max(9, view.cell * 0.36);
    if (drag?.kind === 'plank' && drag.moved) {
        const plank = site.planks[drag.id], wide = plank.cells * view.cell, at = drag.over ? slotFor(site, drag.id, cellX(view, drag.x)) : null;
        if (at !== null) { ctx.globalAlpha = 0.6 + 0.2 * Math.sin(time * 6); drawPlank(ctx, toX(view, at), toY(view, 0), toX(view, at + plank.cells), toY(view, 0), deck, 0, 0, plank.cells); ctx.globalAlpha = 1; }
        const y = drag.y - 48;
        drawPlank(ctx, drag.x - wide / 2, y, drag.x + wide / 2, y, deck + 3, 0, drag.over && at === null ? 0.95 : 0, plank.cells);
        drawTag(ctx, plank.text, drag.x, y - 15, 16);
    }
    const from = drag?.kind === 'strut' ? drag.from : picked;
    if (!from) return;
    const start = placeOf(view, from);
    ring(ctx, start.x, start.y, 17, GOLD);
    for (const joint of model.joints) {
        if (joint.key === from || strutFault(site, from, joint.key)) continue;
        ring(ctx, toX(view, joint.x), toY(view, joint.y), 17 + 2 * Math.sin(time * 5), 'rgb(255 243 214 / 0.95)', 2.5);
    }
    if (drag?.kind !== 'strut' || !drag.moved) return;
    if (drag.to) {
        const end = placeOf(view, drag.to), fits = !strutFault(site, from, drag.to);
        if (fits) {
            const steel = madeOf(site, from, drag.to) === STEEL; // beyond the reach of wood it is a girder, and costs as one
            ctx.globalAlpha = 0.8;
            (steel ? drawGirder : drawStrut)(ctx, start.x, start.y, end.x, end.y, Math.max(6.5, view.cell * 0.27), 0, 0);
            ctx.globalAlpha = 1;
            ring(ctx, end.x, end.y, 24, GOLD, 4);
            // within a budget: what the piece would cost, while it is being drawn, over the finger: so many cells, each so much
            if (model.costs) drawTag(ctx, pieceText({ cells: cellsBetween(site, from, drag.to), each: steel ? model.costs.steel : model.costs.wood }), (start.x + end.x) / 2, (start.y + end.y) / 2 - 30, TAG);
        }
        else dashed(ctx, start.x, start.y, end.x, end.y, '#e4572e', 5);
        return;
    }
    const long = Math.hypot(drag.x - start.x, drag.y - start.y) / view.cell; // red: so long is nothing; grey: only steel is
    dashed(ctx, start.x, start.y, drag.x, drag.y, long > reachOf(site) ? '#e4572e' : long > REACH ? '#c3d2dd' : '#fff3d6', 5);
}

// Shows a way of the finger from one place to another, again and again, until the child has done it.
function guide(ctx, scene, from, to) {
    const way = (scene.time % 1.9) / 1.3, t = Math.max(0, Math.min(1, way)), eased = t * t * (3 - 2 * t);
    const x = from.x + (to.x - from.x) * eased, y = from.y + (to.y - from.y) * eased;
    const tap = from.x === to.x && from.y === to.y, press = tap ? Math.sin(Math.min(1, way * 1.6) * Math.PI) : 0; // one place: the finger taps there
    if (tap) ring(ctx, x, y, 13 + 14 * t, `rgb(255 207 74 / ${0.9 * (1 - t)})`, 3);
    else dashed(ctx, from.x, from.y, to.x, to.y, 'rgb(255 207 74 / 0.9)', 4);
    ctx.globalAlpha = way > 1.25 ? 0 : 0.95;
    ctx.beginPath();
    ctx.arc(x, y, 13 - 3.5 * press, 0, Math.PI * 2);
    ctx.fillStyle = '#fff7e2';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = TIMBER.line;
    ctx.stroke();
    ctx.globalAlpha = 1;
}

function marks(ctx, scene, model) {
    const { view, time } = scene, { mark, hint } = model;
    if (mark) ring(ctx, toX(view, mark.x), toY(view, mark.y), 21 + 4 * Math.sin(time * 5), mark.why === 'strut' || mark.why === 'bend' ? '#ff6a4a' : GOLD, 4);
    if (hint) { const p = placeOf(view, hint.a), q = placeOf(view, hint.b); dashed(ctx, p.x, p.y, q.x, q.y, GOLD, 6); }
}

function camera(ctx, scene, focusX, depth) {
    const { view, ratio, close } = scene, zoom = 1 + CLOSER * close * depth, y = horizonOf(view); // about the horizon: far and near land keep one
    const pan = close * depth * Math.max(-MARGIN * 0.6, Math.min(MARGIN * 0.6, (focusX - view.width / 2) * 0.22));
    const wobble = scene.shake > 0 ? Math.sin(scene.time * 70) * 9 * scene.shake : 0;
    const lower = close * LOWER * (view.height - view.panel.top); // the room the pile leaves free
    const down = y * (1 - zoom) + lower + wobble * depth;
    ctx.setTransform(zoom * ratio, 0, 0, zoom * ratio, (focusX * (1 - zoom) - pan) * ratio, down * ratio);
    return { zoom, down };
}

function lay(ctx, scene, layer) {
    const { view, ratio } = scene, above = layer.height - Math.round(view.height * ratio); // what is painted beyond the upper edge
    ctx.drawImage(layer, -MARGIN, -above / ratio, view.width + 2 * MARGIN, layer.height / ratio);
}

/** model: { site, joints, run, starting, train, tumble, loads, drag, picked, tint, tags, gap, sum, board, done, count, call, mark, hint, guide, dock, till, stock, heap, tag } – what the screen knows. shift: px the picture is moved aside. */
export function drawScene(ctx, scene, model, dt, shift = 0) {
    refresh(scene, ctx);
    if (!isPainted(scene)) return ctx.clearRect(0, 0, 1, 1);
    scene.time += dt;
    scene.shake = Math.max(0, scene.shake - dt);
    scene.close += ((model.run || model.starting ? 1 : 0) - scene.close) * Math.min(1, dt * 3.2);
    const unpainted = Object.values(scene.coming ?? scene.strips).find((strip) => strip.next); // the dragon's moving pictures, one frame of one of them each time
    if (unpainted && !unpainted.next()) unpainted.next = null;
    if (scene.coming && !Object.values(scene.coming).some((strip) => strip.next)) Object.assign(scene, { strips: scene.coming, coming: null });
    const { view, ratio, layers, close } = scene, { run, train } = model;
    const focus = toX(view, Math.max(0, Math.min(view.gap, (train.wagons[0].x + train.dragon.x) / 2)));
    ctx.save();
    camera(ctx, scene, focus, 0.33);
    if (shift) ctx.translate(shift, 0);
    lay(ctx, scene, layers.far);
    const eye = camera(ctx, scene, focus, 1), sunk = close * (view.height - shoreTop(view) + SHORE_OUT); // the shore with the pile sinks out of the picture during the drive
    if (shift) ctx.translate(shift, 0);
    lay(ctx, scene, layers.near);
    bridge(ctx, scene, model, false);
    if (!run) gauge(ctx, scene, model);
    bridge(ctx, scene, model, true);
    knots(ctx, scene, model);
    drawTrain(ctx, view, train, { heaps: [model.heap, ...model.loads], tag: run || train.hitch > 0 ? model.tag : null, strips: scene.strips, tall: scene.tall, time: scene.time, cheer: run?.phase === 'cheer' ? run.since : null });
    drawTumble(ctx, view, model.tumble);
    if (run?.phase === 'fly' && Math.random() < 0.5) drip(scene.effects, toX(view, train.wagons[0].x), toY(view, train.wagons[0].y));
    water(ctx, scene, (shoreTop(view) + sunk - eye.down) / eye.zoom);
    drawEffects(ctx, scene.effects, dt, toY(view, WATER) + 8, flatAt(view, toY(view, WATER)));
    if (!run) marks(ctx, scene, model);
    ctx.setTransform(ratio, 0, 0, ratio, shift * ratio, sunk * ratio);
    lay(ctx, scene, layers.shore);
    if (close < 0.97) {
        if (model.dock) drawDock(ctx, view, model.dock.loaded, model.dock.items, scene.time, model.call === 'dock');
        else drawPile(ctx, view, model.site.planks, model.drag?.kind === 'plank' && model.drag.moved ? model.drag.id : -1, scene.time, model.call === 'pile');
        if (model.costs) drawPrices(ctx, view, model.costs.each);
        else if (model.stock !== null) drawStock(ctx, view, model.stock);
        drawSign(ctx, model.board, model.sum, model.done);
    }
    ctx.setTransform(ratio, 0, 0, ratio, shift * ratio, 0);
    if (!run && !shift) {
        hand(ctx, scene, model);
        if (model.guide && !model.drag) {
            guide(ctx, scene, model.guide.from, model.guide.to);
            drawSign(ctx, model.board, model.sum, model.done); // once more, over the line: that does not strike through the sum
        }
    }
    ctx.restore();
}
