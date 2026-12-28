// The strokes of a brush, side by side and over one another, as a tile (dabbed.js lays them on a dragon). Pure.
import { seeded } from '../random.js';

export const DABS = { size: 256, wide: 0.34, reach: 0.05 }; // dots of its side; how much of a dragon that is, heights; so far from its middle a stroke goes at the most, heights
const LONG = [0.032, 0.048], BROAD = [0.008, 0.014], SLANT = 0.45, OVER = 4; // half a stroke, heights; radians from the way of the body; so many lie on one another
const BRISTLES = 9; // across a stroke

/** -> bytes, four for each dot: how far the middle of the stroke seen there is, along and across (128: here), how thick the paint is, by chance how light the stroke is */
export function dabs({ size, wide, reach } = DABS, seed = 11) {
    const chance = seeded(seed), out = new Uint8Array(size * size * 4).fill(128), dots = size / wide, many = Math.round((OVER * wide * wide) / (Math.PI * ((LONG[0] + LONG[1]) / 2) * ((BROAD[0] + BROAD[1]) / 2)));
    const between = ([a, b]) => a + (b - a) * chance();
    for (let n = 0; n < many; n++) {
        const x = chance() * size, y = chance() * size, long = between(LONG) * dots, broad = between(BROAD) * dots, turn = (chance() + chance() - 1) * SLANT, c = Math.cos(turn), s = Math.sin(turn), tone = Math.round(chance() * 255);
        const hairs = Array.from({ length: BRISTLES + 1 }, () => chance()), bend = (chance() - 0.5) * 0.5, right = Math.ceil(long * Math.abs(c) + broad * Math.abs(s) + 1), middleX = Math.round(x), middleY = Math.round(y), down = Math.ceil(long * Math.abs(s) + broad * (1 + Math.abs(bend)) + 1);
        for (let j = -down; j <= down; j++) {
            const row = ((((middleY + j) % size) + size) % size) * size, downwards = 128 - Math.round((j / dots / reach) * 127);
            for (let i = -right; i <= right; i++) {
                const along = (i * c + j * s) / long, across = (j * c - i * s) / broad - bend * along * along, side = Math.abs(across), far = Math.abs(along);
                if (side > 1 || far > 1) continue;
                const at = (across * 0.5 + 0.5) * BRISTLES, one = Math.floor(at), hair = hairs[one] + (hairs[Math.min(BRISTLES, one + 1)] - hairs[one]) * (at - one);
                if (far > Math.sqrt(1 - side * side * 0.7) - 0.22 * hair) continue; // its ends are frayed
                const k = (row + ((((middleX + i) % size) + size) % size)) * 4;
                out[k] = 128 - Math.round((i / dots / reach) * 127);
                out[k + 1] = downwards;
                out[k + 2] = Math.round(255 * (0.35 + 0.4 * hair + 0.25 * side * side * side * side)); // it is thicker at its rim, and every hair draws a line
                out[k + 3] = tone;
            }
        }
    }
    return out;
}
