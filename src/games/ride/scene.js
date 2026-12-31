// Paints the ride: sky, far ridges, the two routes with what stands on them, and the dragon that slides and flies.
import { SMALLEST } from '../fit.js';
import { hash } from '../hash.js';
import { boxOf, sharpnessOf } from '../zoom.js';
import { drawRider } from './rider.js';
import { ridgeGrass } from './ridge.js';
import { RING } from './themes.js';
import { rimAt, heightAt, splitAt, inChasm, BUBBLE } from './track.js';

const TAU = Math.PI * 2;
const VIEW_WIDTH = 560, VIEW_HEIGHT = 400; // world units that are always in view
const RIDER_AT = 0.17; // the dragon's chest stays this far from the left edge: its tail is in the picture, and it sees far ahead
const AIR = { wide: 0.14, after: 0.3, ease: 1.4 }; // in the air the eye draws back by this share, after so many seconds of flight, so fast a second: the next climb and its numbers come into sight
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const INK = '#1b2b3a';
const PLANT_TALL = 2.6, PLANT_CLEAR = 8, PLANT_LEAST = 9; // a plant is this many times its size high; px it stays under the back route; smaller ones are left out
const LANDING_FLECKS = 9; // thrown up at once when the belly touches down

// Every number is written in one font, made larger or smaller by the canvas: a font the canvas is given anew has
// to be read anew, and that cost more than all the rest of a number.
const LETTERS = 20, WRITING = `700 ${LETTERS}px ${FONT}`;
// A number on the hill is never smaller than the smallest writing of the games on the glass, as long as it has room on its ball or board:
// most: units it may be high there. wanted: units, as it is drawn where the picture is large enough.
const DIGIT = 0.6; // of its height, how wide a digit is
const lettersOf = (scene, wanted, most) => Math.min(most, Math.max(wanted, SMALLEST / scene.seen));
const onBall = (scene, n, r, share) => lettersOf(scene, r * share, (2 * r - 6) / (DIGIT * String(n).length));

function write(ctx, text, x, y, px) {
    const grown = px / LETTERS;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(grown, grown);
    ctx.fillText(text, 0, 0);
    ctx.restore();
}


/** How many px of the screen's own one unit of the ride will take in the box of 
ode: for pictures made ready before the ride. */
export function pixelsPerUnit(node, most = 2) {
    const box = boxOf(node);
    return Math.min((box.width || 320) / VIEW_WIDTH, (box.height || 400) / VIEW_HEIGHT) * sharpnessOf(node, most);
}

/** slider: the dragon on its belly and in the air (src/dragons/slider.js). walker: on its feet (walker.js). painting: the promise of createPainter (painted.js). */
export function createScene(theme, slider, painting, walker) {
    const scene = { theme, slider, walker, feet: 0, step: 0, far: 0, shown: 0, head: 0, fast: 0, press: 0, lean: 0, face: 'plain', faceFor: 0, good: 0, bad: 0, painter: null, cam: { x: 0, y: null }, spray: [], landed: true, slide: 1, wing: 0, turn: null, clear: 1, width: 0, height: 0, ratio: 1, scale: 1, vw: 0, vh: 0, top: 0 };
    painting.then((painter) => { if (scene.width) painter?.fit(scene); scene.painter = painter; }, console.warn); // drawn until then
    return scene;
}

/** Fits the canvas' pixels to its size on screen. most: device pixels per px at most (fewer on a slow phone). top: px at the upper edge that head and count cover. few: fewer layers of light on the ground. */
export function resizeScene(scene, canvas, most = 2, top = 0, few = false) {
    const box = boxOf(canvas);
    scene.few = few;
    scene.ratio = sharpnessOf(canvas, most);
    scene.width = box.width || 320;
    scene.height = box.height || 400;
    canvas.width = Math.round(scene.width * scene.ratio);
    canvas.height = Math.round(scene.height * scene.ratio);
    scene.scale = Math.min(scene.width / VIEW_WIDTH, (scene.height - top) / VIEW_HEIGHT);
    scene.head = top;
    scene.top = top / scene.scale;
    scene.vw = scene.width / scene.scale;
    scene.vh = scene.height / scene.scale;
    scene.painter?.fit(scene);
}

/** Where a point of the hill is in the picture right now, in px from its upper left corner. */
export const onScreen = (scene, x, y) => [(x - scene.cam.x) * scene.width / scene.vw, (y - scene.cam.y) * scene.height / scene.vh];

// Far ridge with angular peaks: two octaves of straight-line noise.
function ridge(ctx, scene, layer, parallax, base, amp, color, span) {
    const shift = scene.cam.x * parallax * scene.scale;
    const peak = (u) => {
        const a = u / span, i = Math.floor(a), f = a - i, b = u / (span * 0.31), j = Math.floor(b), g = b - j, l = layer * 1000;
        return 0.75 * (hash(i + l) * (1 - f) + hash(i + 1 + l) * f) + 0.25 * (hash(j + l + 500) * (1 - g) + hash(j + 1 + l + 500) * g);
    };
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, scene.height);
    for (let x = 0; x <= scene.width + 6; x += 6) ctx.lineTo(x, base - amp * peak(x + shift));
    ctx.lineTo(scene.width, scene.height);
    ctx.fill();
}

function sky(ctx, scene) {
    if (scene.painter) return scene.painter.sky(ctx, scene);
    const { theme, width, height } = scene;
    const fill = ctx.createLinearGradient(0, 0, 0, height * 0.85);
    fill.addColorStop(0, theme.sky[0]);
    fill.addColorStop(1, theme.sky[1]);
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = theme.sun;
    ctx.beginPath();
    ctx.arc(width * 0.72, height * 0.2, Math.min(width, height) * 0.06, 0, TAU);
    ctx.fill();
    ridge(ctx, scene, 0, 0.04, height * 0.5, height * 0.16, theme.ridges[0], 170);
    ridge(ctx, scene, 1, 0.1, height * 0.58, height * 0.13, theme.ridges[1], 120);
    ridge(ctx, scene, 2, 0.2, height * 0.66, height * 0.1, theme.ridges[2], 90);
}

function tree(ctx, x, y, s) {
    ctx.fillRect(x - s * 0.05, y - s * 0.3, s * 0.1, s * 0.3 + 2);
    for (let tier = 0; tier < 3; tier++) {
        const half = s * (0.42 - tier * 0.09), base = y - s * (0.22 + tier * 0.5);
        ctx.beginPath();
        ctx.moveTo(x - half, base);
        ctx.lineTo(x, base - s * 0.75);
        ctx.lineTo(x + half, base);
        ctx.fill();
    }
}

const BEHIND = 0.35; // of its size: so far down behind the crest a plant has its foot
const WAITS = [-130, 90]; // world units round the top of the hill, where the dragon waits: nothing grows there, it stands free against what lies behind

/** What grows behind the crest of a hill, drawn before the hill: the dragon rides past in front of it and nothing stands in its way. */
function plants(ctx, scene, track, lane, x0, x1) {
    for (let i = Math.floor(x0 / 130) - 1; i <= Math.ceil(x1 / 130) + 1; i++) {
        const density = hash(i * 2 + lane * 7919);
        if (density < 0.4) continue;
        for (let k = 0; k < (density > 0.82 ? 3 : density > 0.62 ? 2 : 1); k++) {
            const x = i * 130 + hash(i + lane * 31 + k * 17) * 100;
            if (inChasm(track, lane, x) || (x > WAITS[0] && x < WAITS[1])) continue;
            // where the routes lie apart, a plant of the front route stays lower than the back route: nothing stands before the dragon up there
            const room = lane || splitAt(track, x) < 0.02 ? Infinity : rimAt(track, 0, x) - rimAt(track, 1, x) - PLANT_CLEAR;
            const size = Math.min((16 + hash(i * 5 + k * 3 + lane) * 24) * (lane ? 0.8 : 1), room / PLANT_TALL);
            if (size < PLANT_LEAST) continue;
            const y = heightAt(track, lane, x) + size * BEHIND;
            if (scene.painter) scene.painter.plant(ctx, x, y, size, lane, i * 3 + k); // of four kinds: those of one place and the first of the next are all different
            else tree(ctx, x, y, size);
        }
    }
}

const STREWN = { from: 58, apart: 74, every: 104 }; // world units: under the edge of the slope, from row to row, from place to place
const PATCH = { places: 3, rows: 2, full: 0.36, dense: 0.88, bare: 0.14 }; // what grows stands together: so many places and rows are a patch, so many patches are full, and so many places are taken in a full one and in the others

/** What grows on the front slope, in rows under its edge: the lower it stands the nearer it is, and the larger. */
function strewn(ctx, scene, track, x0, x1, bottom) {
    const { from, apart, every } = STREWN;
    for (let row = 0; row < 9; row++) for (let i = Math.floor(x0 / every) - 1; i <= Math.ceil(x1 / every); i++) {
        const seed = i * 13 + row * 5021;
        const patch = Math.floor((i + (Math.floor(row / PATCH.rows) % 2) * 1.5) / PATCH.places) * 37 + Math.floor(row / PATCH.rows) * 911;
        if (hash(seed) > (hash(patch) < PATCH.full ? PATCH.dense : PATCH.bare)) continue;
        const x = (i + (row % 2) / 2 + hash(seed + 1) * 0.8) * every, down = from + (row + hash(seed + 2) * 0.7) * apart, side = 30 + down * 0.13;
        if (inChasm(track, 0, x)) continue;
        const y = heightAt(track, 0, x) + down + side * 0.6;
        if (y - side < bottom) scene.painter.small(ctx, x, y, Math.min(84, side), i + row * 3); // no two beside each other are alike
    }
}

function route(ctx, scene, track, lane) {
    const { cam, theme } = scene;
    const x0 = Math.floor((cam.x - 20) / 8) * 8, x1 = cam.x + scene.vw + 28, bottom = cam.y + scene.vh + 10; // fixed grid keeps chasm walls steady
    const rim = [];
    for (let x = x0; x <= x1; x += 8) rim.push([x, heightAt(track, lane, x)]);
    const outline = () => { for (const [x, y] of rim) ctx.lineTo(x, y); };
    const body = () => { ctx.moveTo(x0, bottom); outline(); ctx.lineTo(x1, bottom); ctx.closePath(); };
    ctx.fillStyle = lane ? theme.inkBack : theme.ink; // the drawn trees
    plants(ctx, scene, track, lane, x0, x1);
    if (scene.painter) {
        scene.painter.ground(ctx, lane, body, rim, cam.y + scene.vh * 0.45, bottom, scene.few);
        scene.painter.ridge(ctx, lane, () => ridgeGrass(track, lane, x0, x1, scene.few));
        if (!lane) strewn(ctx, scene, track, x0, x1, bottom);
    } else {
        ctx.beginPath();
        body();
        const colors = lane ? theme.back : theme.front;
        const fill = ctx.createLinearGradient(0, cam.y + scene.vh * 0.35, 0, bottom);
        fill.addColorStop(0, colors[0]);
        fill.addColorStop(1, colors[1]);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.beginPath();
        outline();
        ctx.strokeStyle = lane ? 'rgb(255 255 255 / 0.35)' : 'rgb(255 255 255 / 0.8)';
        ctx.lineWidth = lane ? 1.5 : 2.5;
        ctx.stroke();
    }
}

function post(ctx, x, y, height, width) {
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x, y - height);
    ctx.stroke();
}

// The signpost before a fork: the first number of the back route (arrow up) and of the front route (arrow down).
function signpost(ctx, scene, e, y, lane) {
    const { painter } = scene;
    ctx.strokeStyle = scene.theme.ink;
    (painter?.post ?? post)(ctx, e.x, y, 118, 4);
    for (const side of [1, 0]) {
        const top = y - (side ? 108 : 70), chosen = lane === side;
        if (painter) painter.board(ctx, e.x - 4, top - 16, chosen);
        else {
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = chosen ? '#e4572e' : scene.theme.ink;
            ctx.lineWidth = chosen ? 4 : 2;
            ctx.beginPath();
            ctx.roundRect(e.x - 4, top - 16, 80, 32, 8);
            ctx.fill();
            ctx.stroke();
        }
        ctx.fillStyle = INK;
        ctx.beginPath();
        const tip = side ? -7 : 7;
        ctx.moveTo(e.x + 6, top - tip);
        ctx.lineTo(e.x + 14, top + tip);
        ctx.lineTo(e.x + 22, top - tip);
        ctx.fill();
        write(ctx, e.gate[side].n, e.x + 48, top + 1.5, lettersOf(scene, 22, 28));
    }
}

function things(ctx, scene, run, lane) {
    const { cam, theme, painter } = scene, { track, rider, t } = run;
    const size = lane ? 0.88 : 1, r = BUBBLE * size;
    for (const e of track.ents) {
        if (e.lane !== lane || e.x < cam.x - 90 || e.x > cam.x + scene.vw + 60) continue;
        const y = rimAt(track, lane, e.x);
        ctx.strokeStyle = ctx.fillStyle = lane ? theme.inkBack : theme.ink;
        if (e.type === 'rock' && painter) painter.rock(ctx, e.x, y, lane);
        else if (e.type === 'rock') {
            ctx.beginPath();
            for (const [dx, dy] of [[-18, 3], [-11, -13], [-3, -22], [7, -19], [16, -8], [20, 3]]) ctx.lineTo(e.x + dx * 1.5 * size, y + dy * 1.5 * size);
            ctx.fill();
        } else if (e.type === 'sign') signpost(ctx, scene, e, y, rider.lane);
        else if (e.type === 'warn' || e.type === 'gate' || e.type === 'finish') { // flags: chasm ahead, checkpoint, finish
            const tall = e.type === 'warn' ? 40 : e.type === 'gate' ? 80 : 130, flutter = Math.sin(t * 6 + e.x) * 2;
            (painter?.post ?? post)(ctx, e.x, y, tall, e.type === 'warn' ? 2.5 : 4);
            ctx.fillStyle = e.type === 'warn' ? '#f2b84b' : e.type === 'finish' ? '#e4572e' : e.passed ? '#58c9a0' : '#e4572e';
            const wide = e.type === 'warn' ? 17 : e.type === 'gate' ? 28 : 56, high = wide * 0.62;
            if (painter) { painter.flag(ctx, e.type === 'warn' ? 'warn' : e.passed ? 'passed' : 'open', e.x, y - tall, wide, flutter); continue; }
            ctx.beginPath();
            ctx.moveTo(e.x, y - tall);
            ctx.lineTo(e.x + wide, y - tall + high / 2 + flutter);
            ctx.lineTo(e.x, y - tall + high);
            ctx.fill();
        } else if (!e.taken && (e.lane === rider.lane || splitAt(track, e.x) < 0.3)) { // the other route keeps its secrets
            if (e.type === 'coin') {
                const cy = y - e.h, turn = 0.3 + 0.7 * Math.abs(Math.cos(t * 3 + e.x * 0.05));
                if (painter) { painter.coin(ctx, e.x, cy, size, turn); continue; }
                ctx.fillStyle = '#f6c453';
                ctx.beginPath();
                ctx.ellipse(e.x, cy, 7 * size * turn, 7 * size, 0, 0, TAU);
                ctx.fill();
                continue;
            }
            const cy = y - e.h + Math.sin(t * 3 + e.x) * 2.5;
            if (painter) {
                painter.number(ctx, e.x, cy, size);
                ctx.fillStyle = INK;
                write(ctx, e.n, e.x, cy + 1.5, onBall(scene, e.n, r, e.n > 99 ? 0.7 : 0.86));
                continue;
            }
            ctx.fillStyle = 'rgb(27 43 58 / 0.22)';
            ctx.beginPath();
            ctx.arc(e.x, cy + 3, r + 2, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(e.x, cy, r, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = RING;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(e.x, cy, r - 2, 0, TAU);
            ctx.stroke();
            ctx.fillStyle = INK;
            write(ctx, e.n, e.x, cy + 1.5, onBall(scene, e.n, r, e.n > 99 ? 0.76 : 0.92));
        }
    }
}

// What the belly throws up: snow, sand or grass, in the colour of the ground's edge. A landing throws up more at once.
function spray(ctx, scene, run, dt) {
    const p = run.rider, list = scene.spray;
    const fleck = (i) => list.push({ x: p.x - 18 - hash(run.t * 131 + i) * 30, y: p.y - 1, vx: -p.s * 0.15 - hash(run.t * 977 + i) * 40, vy: -30 - hash(run.t * 613 + i) * 70, r: 0.9 + hash(run.t * 389 + i) * 1.5, t: 0.5 });
    if (run.t > 0 && p.ground && !p.walking && !run.done && list.length < 80 && p.s > 90) for (let i = 0; i < (scene.landed ? 1 : LANDING_FLECKS); i++) fleck(i);
    scene.landed = p.ground;
    ctx.fillStyle = scene.theme.look.cap[0];
    for (let i = list.length - 1; i >= 0; i--) {
        const q = list[i];
        q.t -= dt;
        if (q.t <= 0) { list.splice(i, 1); continue; }
        q.vy += 400 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        ctx.globalAlpha = Math.min(1, q.t * 2);
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r, 0, TAU);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

export function drawScene(ctx, scene, run, dt) {
    const p = run.rider, { cam } = scene;
    // in a flight the eye draws back, softly
    const away = !p.ground && p.airTime > AIR.after ? 1 : 0;
    scene.far += Math.sign(away - scene.far) * Math.min(AIR.ease * dt, Math.abs(away - scene.far));
    const seen = scene.scale * (1 - AIR.wide * scene.far * scene.far * (3 - 2 * scene.far)); // px per unit now
    scene.seen = seen;
    scene.vw = scene.width / seen;
    scene.vh = scene.height / seen;
    scene.top = scene.head / seen;
    const targetY = p.y - scene.top - (scene.vh - scene.top) * 0.4; // the hill ahead lies lower, so keep more room below
    cam.x = p.x - scene.vw * RIDER_AT;
    cam.y = cam.y === null ? targetY : cam.y + (targetY - cam.y) * Math.min(1, dt * 6);
    ctx.setTransform(scene.ratio, 0, 0, scene.ratio, 0, 0);
    ctx.font = WRITING;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    sky(ctx, scene);
    const wobble = run.shake > 0 ? Math.sin(run.t * 90) * 3 : 0;
    const k = seen * scene.ratio;
    ctx.setTransform(k, 0, 0, k, -cam.x * k, (-cam.y + wobble) * k);
    route(ctx, scene, run.track, 1);
    things(ctx, scene, run, 1);
    if (p.d > 0.5) drawRider(ctx, scene, run, dt);
    route(ctx, scene, run.track, 0);
    things(ctx, scene, run, 0);
    if (p.d <= 0.5) drawRider(ctx, scene, run, dt);
    spray(ctx, scene, run, dt);
}
