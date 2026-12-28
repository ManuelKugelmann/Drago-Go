// The course: a winding way over hills, laid out for the questions that stand along it. Pure.
// It is measured in seconds, not in metres: the way to a gate is as long as the child needs to read and think.
// Units are metres; `curve` is how sharply the way bends (1/m, right is positive), kept per piece of SEGMENT metres.
import { integer, pick } from '../../tasks/chance.js';
import { thinkSeconds, levelFor } from './rules.js';

export const SEGMENT = 3;
export const LANE = 4;         // a third of the way: what a row of sparks swings over
export const HALF = LANE * 1.5; // half the width of the way
const CRUISE = 26;      // metres a second, times the pace of the grade
export const BOOST = { seconds: 1.5, more: 0.62, fade: 16 }; // a gust: so much faster, so long, then slower again
export const SHOWN = { right: 1.4, wrong: 2.2 }; // seconds the result of a gate stands before the next question
const START = 1.2, FINISH = 2.6; // extra seconds before the first gate and after the last
const CALM = 2.1;              // seconds of straight, level way before a gate, so nobody is carried through a wrong one
const AFTER = 14;              // metres straight behind a gate
const AHEAD = 260;             // the land goes on behind the finish
const HIGHEST = 14, SHARPEST = 0.034, STEEPEST = 0.24;

const cruiseFor = (grade) => CRUISE * levelFor(grade).pace;
/** The middle of an arch, metres from the middle of the way. lane: 0 is the leftmost of `count` arches that share the way's width. */
export const laneX = (lane, count = 3) => (lane - (count - 1) / 2) * ((2 * HALF) / count);
/** The arch a dragon at x flies through. */
export const nearestLane = (x, count = 3) => Math.min(count - 1, Math.max(0, Math.floor(((x + HALF) * count) / (2 * HALF))));

/** The metres a gust carries further than plain gliding would. */
const boostMetres = (cruise) => { const more = cruise * BOOST.more; return more * BOOST.seconds + (more * more) / (2 * BOOST.fade); };

const ease = (t) => t * t * (3 - 2 * t);

export function createTrack({ gates, grade, random }) {
    const cruise = cruiseFor(grade);
    const stops = []; // where the gates stand
    let end = 0;
    gates.forEach((gate, i) => {
        end += cruise * (thinkSeconds(gate, grade) + (i ? SHOWN.right : START)) + (i ? boostMetres(cruise) : 0);
        stops.push(end);
    });
    const length = end + boostMetres(cruise) + cruise * FINISH;
    const count = Math.ceil((length + AHEAD) / SEGMENT) + 1;
    const track = { cruise, length, stops, count, curve: new Float32Array(count), height: new Float32Array(count + 1), sparks: [], things: [] };

    let height = 0, side = random() < 0.5 ? -1 : 1;
    const bend = (from, to, sharp) => { // eases in, holds, eases out
        for (let i = Math.ceil(from / SEGMENT); i * SEGMENT < to; i++) {
            const t = (i * SEGMENT - from) / (to - from);
            track.curve[i] += sharp * ease(Math.min(1, Math.min(t, 1 - t) * 3.2));
        }
    };
    const climb = (from, to, up) => {
        const start = height;
        for (let i = Math.ceil(from / SEGMENT); i <= track.count; i++) track.height[i] = start + up * ease(Math.min(1, Math.max(0, (i * SEGMENT - from) / (to - from))));
        height = start + up;
    };
    let from = 0;
    for (const stop of [...stops, length]) {
        const a = from + (from ? AFTER : 24), b = stop - cruise * (stop === length ? 1 : CALM), way = b - a;
        // one long bend or an S, never the same side twice in a row
        const parts = way > 110 && random() < 0.6 ? 2 : 1;
        for (let k = 0; k < parts; k++) {
            const p = a + (way * k) / parts, q = a + (way * (k + 1)) / parts;
            bend(p, q, side * SHARPEST * (0.55 + 0.45 * random()));
            if (stop !== length) sparkRow(track, random, p + (q - p) * 0.22, side, cruise);
            side = -side;
        }
        // over a hill and down again, or through a dip; the higher the land already is, the more likely it goes down
        const most = (way * 0.42 * STEEPEST) / 1.5; // easing is half as steep again in its middle
        const up = Math.min(most, 6 + 6.5 * random()) * (height > HIGHEST / 2 ? -1 : height < -HIGHEST / 2 ? 1 : pick(random, [-1, 1]));
        climb(a, a + way * 0.42, up);
        climb(a + way * 0.5, a + way * 0.95, -up * (0.6 + 0.5 * random()));
        from = stop;
    }
    plant(track, random);
    return track;
}

const ROW = 6, ROW_STEP = 6.5;

// Six sparks along the inner side of a bend, in a gentle arc: the line a glider would take.
function sparkRow(track, random, from, side, cruise) {
    const row = track.sparks.length / ROW, step = ROW_STEP * (cruise / CRUISE);
    const [a, b] = random() < 0.5 ? [side * LANE, side * LANE * 0.4] : [0, side * LANE];
    for (let i = 0; i < ROW; i++) track.sparks.push({ z: from + i * step, x: a + (b - a) * ease(i / (ROW - 1)), row, taken: false });
}

// What grows beside the way. `kind` is a number the look of the land turns into a tree or a stone (lands.js).
function plant(track, random) {
    const free = (z) => track.stops.every((stop) => Math.abs(z - stop) > 7);
    const end = track.length + AHEAD - 10;
    for (const side of [-1, 1]) {
        for (let z = 10; z < end; z += 5 + 9 * random()) if (free(z)) track.things.push({ z, x: side * (HALF + 2.6 + 5 * random() ** 1.5), kind: random(), size: 0.8 + 0.45 * random(), near: true, flip: random() < 0.5 });
        for (let z = 16; z < end; z += 9 + 14 * random()) track.things.push({ z, x: side * (HALF + 11 + 22 * random()), kind: random(), size: 0.85 + 0.5 * random(), near: false, flip: random() < 0.5 });
    }
    // now and then a row of the same thing: posts flying past are what speed looks like
    for (let i = 0; i < track.stops.length; i++) {
        const side = pick(random, [-1, 1]), from = (i ? track.stops[i - 1] : 0) + 26, kind = random();
        for (let k = 0; k < integer(random, 7, 10); k++) track.things.push({ z: from + k * 7, x: side * (HALF + 1.5), kind, size: 1, near: true, row: true, flip: false });
    }
    track.things.push(...banks(track, end));
    track.things.sort((a, b) => a.z - b.z);
}

const BANK = 3.4; // metres from one piece of the bank to the next: they reach over each other
const spread = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
// What grows on both edges of the way, all along it. Seen only in a land that has pictures for it (rim), and not by chance: everything else stands where it stood.
function banks({ stops }, end) {
    const made = [];
    for (const side of [-1, 1]) for (let z = 3, n = side * 500; z < end; z += BANK, n++) {
        if (stops.some((stop) => Math.abs(z - stop) < 3.5)) continue; // the posts of a gate
        made.push({ z: z + spread(n), x: side * (HALF + 1.05 + 0.7 * spread(n + 0.3)), kind: spread(n + 0.6), size: 0.8 + 0.45 * spread(n + 0.8), near: true, rim: true, flip: spread(n + 0.1) < 0.5 });
    }
    return made;
}

const at = (list, z) => { const i = Math.max(0, Math.min(list.length - 2, Math.floor(z / SEGMENT))), t = Math.min(1, Math.max(0, z / SEGMENT - i)); return list[i] + (list[i + 1] - list[i]) * t; };
export const heightAt = (track, z) => at(track.height, z);
export const curveAt = (track, z) => at(track.curve, z);
