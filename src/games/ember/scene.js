// What of a round is to be seen: strews sparks and fluff along the ways of the packets, lets fluff turn into light where
// the rivers meet, and fills the list the painter draws (gl.js, or flat.js without WebGL). It only looks at the round
// and never changes it. All lists are made once.
import { CLOUD, EMBER, FREE, LANES, LINE_LOW, laneX, lineAt, lineY, wayX } from './flow.js';
import { SOURCE, TIRED } from './sim.js';
import { screenY } from './layout.js';
import { FLOATS, TINTS } from './gl.js';
import { FLUFF, GLOW, MOTE, RING, SHAPE, SLEEPY, SPARK, STAR, WOOL } from './sprites.js';

export const MOST_SPARKS = 2048;
const PUFFS = 240, TAU = Math.PI * 2;
// sparks per packet of the river, fluffs per packet of the grey, by level of pace.js
const SPARKS_EACH = [14, 9, 5, 3], FLUFFS_EACH = [5, 4, 3, 2], GATE_SPARKS = [30, 22, 14, 8];

const ELEMENT = 0, PALE = 1, WARM = 2, GOLD = 3, DARK = 4, MIDDLE = 5, LIGHT = 6, LILAC = 7;

/** The colours of the sparks for a dragon's category, three numbers 0..1 each. */
export function tintsFor(color) {
    const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
    // clearer than the colour on the map: light laid over light turns white
    const [low, high] = [Math.min(...rgb(color)) * 0.72, Math.max(...rgb(color))];
    const own = rgb(color).map((each) => (each - low) / (high - low)), list = new Float32Array(TINTS * 3).fill(1);
    [own, own.map((each) => each * 0.5 + 0.5), rgb('#fff1c9'), rgb('#ffcf66'), rgb('#4b4379'), rgb('#665d92'), rgb('#a59dcb'), rgb('#b9a9f2')]
        .forEach((tint, i) => list.set(tint, i * 3));
    return list;
}

const SOFT = 0.35; // the river's sparks cover each other a little, so they keep their colour where many fly together
const HASH = 2048;
const hashed = Float32Array.from({ length: HASH }, (_, i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); });
const h = (i) => hashed[i & (HASH - 1)];
const within = (value) => Math.min(1, Math.max(0, value));

export function createScene() {
    const floats = () => new Float32Array(PUFFS);
    return {
        sparks: new Float32Array(MOST_SPARKS * FLOATS), count: 0, level: 0, time: 0, seen: 0,
        bright: 0, power: 0, // how far the light has swept over the valley at the end; how strong the river is just now
        won: 0, // seconds since the source turned into a star
        woken: 0, tired: 0, // how far the grey is awake, how tired the sun is: 0..1, following the round softly
        puff: { x: floats(), y: floats(), vx: floats(), vy: floats(), age: floats().fill(9), life: floats().fill(1), size: floats(), grow: floats(), alpha: floats(), add: floats(), cell: floats(), tint: floats(), next: 0 },
    };
}

function put(scene, x, y, size, turn, alpha, add, cell, tint) {
    if (alpha < 0.01 || scene.count >= MOST_SPARKS) return;
    const { sparks } = scene, at = scene.count * FLOATS;
    sparks[at] = x; sparks[at + 1] = y; sparks[at + 2] = size; sparks[at + 3] = turn;
    sparks[at + 4] = alpha; sparks[at + 5] = add; sparks[at + 6] = cell; sparks[at + 7] = tint;
    scene.count += 1;
}

function puff(scene, x, y, vx, vy, life, size, grow, alpha, add, cell, tint) {
    const { puff: all } = scene, at = all.next;
    all.next = (at + 1) % PUFFS;
    all.x[at] = x; all.y[at] = y; all.vx[at] = vx; all.vy[at] = vy; all.age[at] = 0; all.life[at] = life;
    all.size[at] = size; all.grow[at] = grow; all.alpha[at] = alpha; all.add[at] = add; all.cell[at] = cell; all.tint[at] = tint;
}

/** Sparks that burst out of a place, for an opening gate, a caught cloud and the star. */
export function burst(scene, x, y, many, force) {
    for (let i = 0; i < many; i++) {
        const a = h(scene.seen + i * 3 + 7) * TAU, fast = force * (0.35 + 0.65 * h(i * 5 + scene.seen));
        puff(scene, x, y, Math.cos(a) * fast, Math.sin(a) * fast - force * 0.2, 0.6 + 0.6 * h(i * 7), 8 + 9 * h(i * 11), -5, 0.95, 1, i % 3 ? SPARK : SHAPE, i % 2 ? GOLD : ELEMENT);
    }
    puff(scene, x, y, 0, 0, 0.5, 30, 190, 0.7, 1, RING, WARM);
}

// Where sparks and fluff met since the last picture: fluff that is met turns into a mote of light that rises.
function meetings(scene, flow, layout) {
    const all = flow.hitX.length;
    if (flow.hits - scene.seen > 40) scene.seen = flow.hits - 40;
    for (; scene.seen < flow.hits; scene.seen += 1) {
        const at = scene.seen % all, i = scene.seen, share = flow.hitX[at], x = share * layout.width, y = screenY(layout, lineY(flow, share));
        const side = h(i) - 0.5;
        if (flow.hitKind[at] === EMBER) {
            puff(scene, x + side * 22, y + 4, side * 60, -24 - 40 * h(i + 1), 0.42, 9 + 7 * h(i + 2), -8, 0.85, 1, SPARK, h(i + 3) < 0.5 ? PALE : WARM);
        } else if (flow.hitLight[at]) {
            const cloud = flow.hitKind[at] === CLOUD;
            puff(scene, x + side * 10, y, side * 30, 6, 0.4, cloud ? 34 : 18, cloud ? 60 : 22, 0.5, 0, WOOL, LIGHT); // the wool thins out …
            for (let k = 0; k < (cloud ? 6 : 1); k++) puff(scene, x + (h(i + k) - 0.5) * 30, y + 4, (h(i + k * 3) - 0.5) * 70, -26 - 44 * h(i + k * 5), 1.1 + 0.7 * h(i + k), 7 + 5 * h(i + k * 2), -3, 0.95, 1, MOTE, h(i + k * 7) < 0.6 ? GOLD : PALE); // … and light is left
            if (cloud) puff(scene, x, y, 0, 0, 0.45, 20, 110, 0.45, 1, RING, WARM);
        } else if (flow.hitKind[at] === CLOUD || i % 3 === 0) {
            puff(scene, x + side * 16, y, side * 46, 14 + 20 * h(i + 1), 0.8, 16, 16, 0.6, 0, FLUFF, MIDDLE);
        }
    }
}

function puffs(scene, dt) {
    const { puff: all } = scene;
    for (let i = 0; i < PUFFS; i++) {
        if (all.age[i] >= all.life[i]) continue;
        all.age[i] += dt;
        all.x[i] += all.vx[i] * dt;
        all.y[i] += all.vy[i] * dt;
        all.vx[i] *= 1 - 1.6 * dt;
        const left = within(1 - all.age[i] / all.life[i]);
        put(scene, all.x[i], all.y[i], Math.max(1, all.size[i] + all.grow[i] * all.age[i]), i + all.age[i], all.alpha[i] * left * (2 - left), all.add[i], all.cell[i], all.tint[i]);
    }
}

function river(scene, round, layout, slot, each) {
    const { flow } = round, { time } = scene, { width } = layout;
    const y = flow.y[slot], gate = flow.gate[slot], age = round.t - flow.born[slot], strong = 0.75 + 0.25 * Math.min(1, flow.amount[slot] * 1.4);
    const room = gate >= 0 ? (flow.toY[slot] - y) / 0.05 : (lineY(flow, flow.x[slot]) - y) / 0.035;
    const fade = within(age * 7) * within(room + 0.25), wide = flow.spread[slot] * width * 3.6 * (gate >= 0 ? within(room * 0.4 + 0.3) : 1);
    put(scene, flow.x[slot] * width, screenY(layout, y), 74, 0, 0.13 * fade * strong, SOFT, GLOW, ELEMENT);
    for (let k = 0; k < each; k++) {
        const a = h(slot * 17 + k * 5), b = h(slot * 29 + k * 11 + 3), c = h(slot * 7 + k * 23 + 9);
        const along = y + (b - 0.5) * 0.055, sway = Math.sin(time * (2 + 3 * c) + a * 40);
        const x = wayX(flow, slot, along) * width + (a - 0.5) * wide * (0.75 + 0.4 * sway), high = screenY(layout, along);
        const flicker = 0.72 + 0.28 * Math.sin(time * (9 + 9 * b) + c * 50);
        if (k % 4 === 1) put(scene, x, high, 13 + 7 * c, a * 6 + time * (b - 0.5) * 3, fade * flicker, SOFT, SHAPE, c < 0.6 ? ELEMENT : PALE);
        else put(scene, x, high, 6 + 7 * c * strong, 0, fade * flicker * 0.85, SOFT, SPARK, c < 0.62 ? ELEMENT : c < 0.8 ? PALE : c < 0.92 ? GOLD : WARM);
    }
}

function fluff(scene, round, layout, slot, each) {
    const { flow } = round, { time } = scene, { width } = layout, y = flow.y[slot], cloud = flow.kind[slot] === CLOUD;
    const fade = within((round.t - flow.born[slot]) * 3) * within((y - lineY(flow, flow.x[slot])) / 0.02 + 0.6) * within(1 - scene.won * 1.5);
    if (cloud) {
        for (let k = 0; k < 2; k++) {
            const a = h(slot * 13 + k * 7), bob = Math.sin(time * 1.6 + a * 30);
            const x = flow.x[slot] * width + (a - 0.5) * 34, high = screenY(layout, y) + bob * 3 + (h(slot + k) - 0.5) * 26;
            put(scene, x, high, 38 + 16 * a, bob * 0.2, 0.95 * fade, 0, k === 0 && slot % 2 ? SLEEPY : FLUFF, k ? MIDDLE : LIGHT);
        }
        return;
    }
    for (let k = 0; k < each; k++) {
        const a = h(slot * 19 + k * 3), b = h(slot * 31 + k * 13), c = h(slot * 5 + k * 17), along = y + (b - 0.5) * 0.09;
        const out = within((along - 0.86) / 0.17), lane = wayX(flow, slot, along) * width; // near the source it still drifts out of it
        const x = lane + (layout.sunX - lane) * out * out * 0.9 + (a - 0.5) * 46 + Math.sin(time * (0.8 + c) + a * 30) * 7;
        put(scene, x, screenY(layout, along), 15 + 19 * b * b, Math.sin(time * 0.7 + c * 40) * 0.5, fade * (0.7 + 0.3 * b), 0, k % 2 ? WOOL : FLUFF, c < 0.34 ? DARK : c < 0.72 ? MIDDLE : LIGHT);
    }
}

// The grey comes out of a big ball of wool that is fast asleep; at the end it wakes up as a star.
// The more sparks got through to it, the more of its wool is gone and the more light shines out of it.
function source(scene, layout) {
    const { time, won, woken } = scene, x = layout.sunX, y = layout.topY;
    const asleep = within(1 - won * 1.6);
    if (asleep > 0) {
        if (woken > 0.02) put(scene, x, y - 2, 96 + 70 * woken, 0, 0.55 * woken * asleep, 1, GLOW, GOLD);
        for (let i = 0; i < 13; i++) {
            const a = (i / 13) * TAU + time * 0.16, far = 22 + 9 * h(i * 3) + Math.sin(time * 0.9 + i) * 2;
            const left = within((1 - woken) * 13 - i * 0.8); // the tufts go one after the other
            put(scene, x + Math.cos(a) * far * 1.35, y + Math.sin(a) * far * 0.62, 26 + 14 * h(i), 0, 0.9 * asleep * left, 0, i % 2 ? WOOL : FLUFF, i % 3 ? DARK : MIDDLE);
        }
        // tickled, it wobbles in its sleep
        put(scene, x, y - 2, 72 + 4 * Math.sin(time * 1.5), Math.sin(time * 0.75) * 0.06 + Math.sin(time * 9) * 0.12 * woken, asleep, 0, SLEEPY, LILAC);
    }
    if (won > 0) {
        const grown = within(won * 1.4), pulse = 1 + 0.08 * Math.sin(time * 5);
        put(scene, x, y - 2, 190 * grown * pulse, 0, 0.75 * grown, 1, GLOW, GOLD);
        put(scene, x, y - 2, 128 * grown * pulse, time * 0.25, grown, 1, STAR, WARM);
        put(scene, x, y - 2, 74 * grown * pulse, 0.785 - time * 0.2, 0.8 * grown, 1, STAR, GOLD);
    }
}

function gateLights(scene, round, layout) {
    const { gates, shown } = round, { time, level } = scene, { boxes } = layout, most = GATE_SPARKS[level];
    for (let gate = 0; gate < boxes.length; gate++) {
        const share = gates ? within(gates.charge[gate] / gates.takes) : 0, right = shown && shown.right === gate && shown.picked !== gate;
        if (!gates && !right) continue;
        const x = boxes[gate].left + boxes[gate].width / 2, y = boxes[gate].top + 15;
        put(scene, x, y, 96, 0, right ? 0.6 : 0.1 + 0.45 * share, 1, GLOW, right ? GOLD : ELEMENT);
        const many = right ? most : 3 + share * most;
        for (let i = 0; i < many; i++) {
            const a = h(i * 3 + gate * 41) * TAU + time * (1.6 + 1.4 * h(i * 7)), far = 0.5 + 0.5 * h(i * 5);
            put(scene, x + Math.cos(a) * 46 * far, y + Math.sin(a) * 10 * far - h(i * 11) * 12 * share, 7 + 5 * h(i), 0, 0.5 + 0.5 * share, 1, i % 4 ? SPARK : SHAPE, i % 3 ? ELEMENT : WARM);
        }
    }
}

// Fireflies in the part of the valley that is light, and sparks that rise from the sun.
function air(scene, round, layout) {
    const { time } = scene;
    for (let i = 0; i < 26; i++) {
        const x = h(i * 3) + Math.sin(time * 0.3 + i) * 0.03, y = h(i * 5 + 1) * 1.02 + Math.sin(time * 0.43 + i * 2) * 0.012;
        const light = scene.bright > 0.5 ? 1 : within((LINE_LOW + lineAt(round.flow, x) * (1 - LINE_LOW) - y) * 14);
        put(scene, x * layout.width, screenY(layout, y), 9, 0, light * within(0.25 + 0.75 * Math.sin(time * (0.8 + h(i)) + i * 7)), 1, MOTE, i % 3 ? GOLD : PALE);
    }
    const awake = 1 - scene.tired;
    for (let i = 0; i < 10; i++) {
        const age = (time * 0.7 + i / 10) % 1, a = h(i) * TAU;
        put(scene, layout.sunX + Math.cos(a) * (12 + 26 * age), layout.sunY + Math.sin(a) * 12 - age * 34, 9 * (1 - age), 0, 0.9 * (1 - age) * awake, 1, SPARK, i % 2 ? WARM : GOLD);
    }
    // fluff that has landed sits on the sun and makes it sleepy
    for (let i = 0; i < 6; i++) {
        const there = within(scene.tired * 6 - i * 0.8), a = (i / 6) * TAU + 0.5, bob = Math.sin(time * 1.3 + i * 2);
        put(scene, layout.sunX + Math.cos(a) * 17, layout.sunY + Math.sin(a) * 11 - 4 + bob * 1.5, 24 + 6 * h(i), bob * 0.1, 0.95 * there, 0, i === 1 ? SLEEPY : i % 2 ? WOOL : FLUFF, i % 3 ? MIDDLE : LIGHT);
    }
}

// What gets past the line: sparks fly on into the sleeping grey, fluff tumbles down onto the sun.
function ends(scene, flow, layout) {
    for (let lane = 0; lane < LANES; lane++) {
        const x = laneX(lane) * layout.width, i = Math.floor(scene.time * 60) + lane * 7;
        if (flow.through[lane] > 0 && i % 2 === 0) puff(scene, x + (h(i) - 0.5) * 60, screenY(layout, 1) + 8, (layout.sunX - x) * 1.6, -30 - 30 * h(i + 1), 0.5, 10 + 6 * h(i + 2), -6, 0.95, 1, i % 4 ? SPARK : SHAPE, i % 3 ? ELEMENT : GOLD);
        if (flow.landed[lane] > 0 && i % 3 === 0) puff(scene, x + (h(i) - 0.5) * 50, layout.lowY, (layout.sunX - x) * 1.1, 30, 0.8, 16 + 8 * h(i + 2), 4, 0.85, 0, i % 2 ? WOOL : FLUFF, i % 3 ? MIDDLE : DARK);
    }
}

/** Fills scene.sparks with everything there is to see now. */
export function strew(scene, round, layout, dt) {
    const { flow } = round, sparks = Math.round(SPARKS_EACH[scene.level] * (1 + 0.1 * round.right)), fluffs = FLUFFS_EACH[scene.level];
    scene.time += dt;
    scene.count = 0;
    scene.woken += (within(round.woken / SOURCE.wake) - scene.woken) * Math.min(1, dt * 4);
    scene.tired += (round.tired / TIRED.most - scene.tired) * Math.min(1, dt * 4);
    scene.power += ((round.gift ? 1 : round.right * 0.1 - scene.tired * 0.9) - scene.power) * Math.min(1, dt * 5);
    if (scene.won > 0) {
        scene.won += dt;
        scene.bright = within((scene.won - 0.25) / 1.5) ** 2;
    }
    meetings(scene, flow, layout);
    ends(scene, flow, layout);
    for (let i = 0; i < flow.top; i++) if (flow.kind[i] !== FREE && flow.kind[i] !== EMBER) fluff(scene, round, layout, i, fluffs);
    source(scene, layout);
    air(scene, round, layout);
    for (let i = 0; i < flow.top; i++) if (flow.kind[i] === EMBER) river(scene, round, layout, i, sparks);
    gateLights(scene, round, layout);
    puffs(scene, dt);
}
