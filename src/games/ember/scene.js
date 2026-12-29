// What of a round is to be seen: strews sparks and the void along the ways of the packets (flow.js calls a packet of the void
// "fluff", its side "the grey"), lets the void turn into light where the rivers meet, and fills the list the painter draws (gl.js, or flat.js without WebGL). It only looks at the round
// and never changes it. All lists are made once.
import { CLOUD, EMBER, FREE, LANES, LINE_LOW, laneX, lineAt, lineY, wayX } from './flow.js';
import { SOURCE, TIRED } from './sim.js';
import { screenY } from './layout.js';
import { FLOATS, TINTS } from './gl.js';
import { BLOT, DEEP, GLOW, MOTE, RING, SHAPE, SPARK, STAR, WISP } from './sprites.js';
import { VOID_TONES } from '../../data/ember.js';

export const MOST_SPARKS = 2048;
const PUFFS = 240, TAU = Math.PI * 2;
// sparks per packet of the river, patches per packet of the void, by level of pace.js
const SPARKS_EACH = [14, 9, 5, 3], FLUFFS_EACH = [5, 4, 3, 2], GATE_SPARKS = [30, 22, 14, 8];

const ELEMENT = 0, PALE = 1, WARM = 2, GOLD = 3, DARK = 4, MIDDLE = 5, SICKLY = 6, THIN = 7; // the last four are the void's: violet, and a dull green

/** The colours of the sparks for a dragon's category, three numbers 0..1 each. */
export function tintsFor(color) {
    const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
    // clearer than the colour on the map: light laid over light turns white
    const [low, high] = [Math.min(...rgb(color)) * 0.72, Math.max(...rgb(color))];
    const own = rgb(color).map((each) => (each - low) / (high - low)), list = new Float32Array(TINTS * 3).fill(1);
    [own, own.map((each) => each * 0.5 + 0.5), rgb('#fff1c9'), rgb('#ffcf66'), ...Object.values(VOID_TONES).map(rgb)]
        .forEach((tint, i) => list.set(tint, i * 3));
    return list;
}

const SOFT = 0.35; // the river's sparks cover each other a little, so they keep their colour where many fly together
const HASH = 2048;
const hashed = Float32Array.from({ length: HASH }, (_, i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); });
const h = (i) => hashed[i & (HASH - 1)];
const within = (value) => Math.min(1, Math.max(0, value));

/** magic: one of SPARK_MAGIC in src/data/ember.js, how the sparks of this dragon move. */
export function createScene(magic) {
    const floats = () => new Float32Array(PUFFS);
    return {
        magic,
        sparks: new Float32Array(MOST_SPARKS * FLOATS), count: 0, level: 0, time: 0, seen: 0,
        bright: 0, power: 0, // how far the light has swept over the valley at the end; how strong the river is just now
        won: 0, // seconds since the source turned into a star
        woken: 0, tired: 0, // how much light has come back into the source of the void, how pale the sun is: 0..1, following the round softly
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

// Where sparks and the void met since the last picture: the void that is met thins out, and motes of light rise from it.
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
            puff(scene, x + side * 10, y, side * 18, 4, 0.6, cloud ? 40 : 22, cloud ? 70 : 26, 0.4, 0, WISP, THIN); // it thins out …
            for (let k = 0; k < (cloud ? 6 : 1); k++) puff(scene, x + (h(i + k) - 0.5) * 30, y + 4, (h(i + k * 3) - 0.5) * 70, -26 - 44 * h(i + k * 5), 1.1 + 0.7 * h(i + k), 7 + 5 * h(i + k * 2), -3, 0.95, 1, MOTE, h(i + k * 7) < 0.6 ? GOLD : PALE); // … and light is left
            if (cloud) puff(scene, x, y, 0, 0, 0.45, 20, 110, 0.45, 1, RING, WARM);
        } else if (flow.hitKind[at] === CLOUD || i % 3 === 0) {
            puff(scene, x + side * 16, y, side * 20, 6 + 8 * h(i + 1), 1.1, 20, 14, 0.5, 0, BLOT, MIDDLE);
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
    const { flow } = round, { time } = scene, { width } = layout, { tilt, turns, sways, beat, runs, flickers, quick, fine } = scene.magic;
    const y = flow.y[slot], gate = flow.gate[slot], age = round.t - flow.born[slot], strong = 0.75 + 0.25 * Math.min(1, flow.amount[slot] * 1.4);
    const room = gate >= 0 ? (flow.toY[slot] - y) / 0.05 : (lineY(flow, flow.x[slot]) - y) / 0.035;
    const fade = within(age * 7) * within(room + 0.25), wide = flow.spread[slot] * width * 3.6 * (gate >= 0 ? within(room * 0.4 + 0.3) : 1);
    put(scene, flow.x[slot] * width, screenY(layout, y), 74, 0, 0.13 * fade * strong, SOFT, GLOW, WARM); // the river's heart glows warm
    for (let k = 0; k < each; k++) {
        const a = h(slot * 17 + k * 5), b = h(slot * 29 + k * 11 + 3), c = h(slot * 7 + k * 23 + 9);
        const ahead = (b + time * runs * 0.7) % 1, ends = 4 * ahead * (1 - ahead); // those that run ahead come and go softly at the packet's ends
        const along = y + (ahead - 0.5) * 0.055, sway = Math.sin(time * (2 + 3 * c) * beat + a * 40);
        const x = wayX(flow, slot, along) * width + (a - 0.5) * wide * (0.75 + sways * sway), high = screenY(layout, along);
        const flicker = (1 - flickers + flickers * Math.sin(time * (9 + 9 * b) * quick + c * 50)) * (runs ? 0.4 + 0.6 * ends : 1);
        const inner = Math.abs(a - 0.5) < 0.16; // the middle of the river is warm, the dragon's own colour lies round it
        if (k % 4 === 1) put(scene, x, high, (13 + 7 * c) * fine, (a - 0.5) * 6 * tilt + time * (b - 0.5) * 12.6 * turns, fade * flicker, SOFT, SHAPE, c < 0.6 ? ELEMENT : PALE);
        else put(scene, x, high, (6 + 7 * c * strong) * fine, 0, fade * flicker * 0.85, SOFT, SPARK, inner ? (c < 0.5 ? WARM : GOLD) : c < 0.75 ? ELEMENT : PALE);
    }
}

// The void comes down slowly: soft patches that run into each other, darker where they lie over one another. Nothing in it hurries or flickers.
function drift(scene, round, layout, slot, each) {
    const { flow } = round, { time } = scene, { width } = layout, y = flow.y[slot], cloud = flow.kind[slot] === CLOUD;
    const fade = within((round.t - flow.born[slot]) * 3) * within((y - lineY(flow, flow.x[slot])) / 0.02 + 0.6) * within(1 - scene.won * 1.5);
    if (cloud) { // a thicker patch of it
        for (let k = 0; k < 3; k++) {
            const a = h(slot * 13 + k * 7), swell = Math.sin(time * 0.5 + a * 30);
            const x = flow.x[slot] * width + (a - 0.5) * 30, high = screenY(layout, y) + (h(slot + k) - 0.5) * 22;
            put(scene, x, high, 58 + 20 * a + 5 * swell, time * 0.05 * (k - 1) + a * 6, (k ? 0.6 : 0.9) * fade, 0, k ? BLOT : DEEP, k === 2 ? SICKLY : DARK);
        }
        return;
    }
    for (let k = 0; k < each; k++) {
        const a = h(slot * 19 + k * 3), b = h(slot * 31 + k * 13), c = h(slot * 5 + k * 17), along = y + (b - 0.5) * 0.09;
        const out = within((along - 0.86) / 0.17), lane = wayX(flow, slot, along) * width; // near the source it still drifts out of it
        const x = lane + (layout.sunX - lane) * out * out * 0.9 + (a - 0.5) * 50 + Math.sin(time * (0.25 + 0.3 * c) + a * 30) * 9;
        put(scene, x, screenY(layout, along), 26 + 26 * b * b, time * 0.06 * (c - 0.5) + c * 6, fade * (0.42 + 0.3 * b), 0, k % 2 ? WISP : BLOT, c < 0.45 ? DARK : c < 0.85 ? MIDDLE : SICKLY);
    }
}

// The void comes out of a place at the top of the valley where no light is left. Every spark that gets through leaves light there:
// the dark thins out, patch by patch, and at the end a star shines where it was.
function source(scene, layout) {
    const { time, won, woken } = scene, x = layout.sunX, y = layout.topY;
    const dark = within(1 - won * 1.6);
    if (dark > 0) {
        for (let i = 0; i < 11; i++) {
            const a = (i / 11) * TAU + time * 0.05, far = 20 + 12 * h(i * 3);
            const left = within((1 - woken) * 11 - i * 0.7); // they go one after the other
            put(scene, x + Math.cos(a) * far * 1.5, y + Math.sin(a) * far * 0.6, 44 + 18 * h(i), a, 0.6 * dark * left, 0, i % 2 ? WISP : BLOT, i % 4 === 3 ? SICKLY : i % 2 ? DARK : MIDDLE);
        }
        put(scene, x, y - 2, 92 + 5 * Math.sin(time * 0.4), time * 0.03, dark * (1 - 0.7 * woken), 0, DEEP, DARK);
        if (woken > 0.02) put(scene, x, y - 2, 60 + 90 * woken, 0, 0.6 * woken * dark, 1, GLOW, GOLD); // the light that has come back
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
    // the void that has reached the sun makes it pale: a thin veil round it, never a dark thing on top of it
    for (let i = 0; i < 6; i++) {
        const there = within(scene.tired * 6 - i * 0.8), a = (i / 6) * TAU + 0.5 + time * 0.04;
        put(scene, layout.sunX + Math.cos(a) * 20, layout.sunY + Math.sin(a) * 13 - 3, 28 + 6 * h(i), a, 0.38 * there, 0, WISP, i % 3 ? THIN : MIDDLE);
    }
}

// What gets past the line: sparks fly on into the source of the void, the void sinks down onto the sun.
function ends(scene, flow, layout) {
    for (let lane = 0; lane < LANES; lane++) {
        const x = laneX(lane) * layout.width, i = Math.floor(scene.time * 60) + lane * 7;
        if (flow.through[lane] > 0 && i % 2 === 0) puff(scene, x + (h(i) - 0.5) * 60, screenY(layout, 1) + 8, (layout.sunX - x) * 1.6, -30 - 30 * h(i + 1), 0.5, 10 + 6 * h(i + 2), -6, 0.95, 1, i % 4 ? SPARK : SHAPE, i % 3 ? ELEMENT : GOLD);
        if (flow.landed[lane] > 0 && i % 3 === 0) puff(scene, x + (h(i) - 0.5) * 50, layout.lowY, (layout.sunX - x) * 0.7, 18, 1.2, 24 + 10 * h(i + 2), 6, 0.6, 0, i % 2 ? WISP : BLOT, i % 3 ? MIDDLE : DARK);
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
    for (let i = 0; i < flow.top; i++) if (flow.kind[i] !== FREE && flow.kind[i] !== EMBER) drift(scene, round, layout, i, fluffs);
    source(scene, layout);
    air(scene, round, layout);
    for (let i = 0; i < flow.top; i++) if (flow.kind[i] === EMBER) river(scene, round, layout, i, sparks);
    gateLights(scene, round, layout);
    puffs(scene, dt);
}
