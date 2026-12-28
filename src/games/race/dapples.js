// The shade of trees that stand beside the way and are not in the picture: soft patches with light falling through, some of them reach over the way.
import { sheet } from './art.js';
import { seeded } from '../../dragons/random.js';

const WIDE = 88, DEEP = 96, SIDE = 256; // metres it covers, as deep as all pictures of the ground repeat (course.js); px a side
const TREES = 13, TAU = Math.PI * 2;
const TONE = [0.66, 0.76, 0.84]; // what the ground is multiplied with in full shade: a cool one

/** much: how clearly the shade lies there, 0..1. -> what createSurface takes: a picture (white: shade), the metres it covers, its tone and how much of it */
export function prepareDapples(much) {
    const canvas = sheet(SIDE, SIDE), ctx = canvas.getContext('2d', { alpha: false }), random = seeded(4242), px = SIDE / WIDE, pz = SIDE / DEEP;
    ctx.fillRect(0, 0, SIDE, SIDE);
    const blob = (x, z, r, colour) => {
        ctx.fillStyle = colour;
        for (const at of [z, z - DEEP, z + DEEP]) { ctx.beginPath(); ctx.ellipse((x + WIDE / 2) * px, at * pz, r * px, r * 0.8 * pz, 0, 0, TAU); ctx.fill(); }
    };
    for (let i = 0; i < TREES; i++) {
        const x = (i % 2 ? 1 : -1) * (5 + 32 * random() ** 1.4), z = (i + 0.7 * random()) * (DEEP / TREES), wide = 3 + 3.5 * random();
        const near = (far) => [x + (random() * 2 - 1) * wide, z + (random() * 2 - 1) * wide * far];
        for (let k = 0; k < 11; k++) blob(...near(0.6), 1.1 + 1.5 * random(), '#fff');
        for (let k = 0; k < 12; k++) blob(...near(0.7), 0.25 + 0.4 * random(), '#333');
    }
    return { canvas, wide: WIDE, deep: DEEP, much, tone: TONE };
}
