// The cap of a mushroom on the head of a 3D form (data/dragonMushrooms.js): turned round its stem, with waves at its rim and lumps on it. Pure.
import { along, mix, outwards, unit } from './parts.js';
import { GRAIN } from './wing-shade.js';

const TAU = Math.PI * 2, LUMP = 9, SHADED = 0.42; // corners round a wart; how much of the colour of the cap's shade its rim takes, so that it lies on it as a soft dome
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((value, i) => value - b[i]);

/** cap: of MUSHROOMS, its colours as [r, g, b], seat: CAP_SEAT, chance: () -> 0..1 -> pieces as in parts.js */
export function capOn({ row, below, around, waves: [many, out, up], grain = 'cap', pores, warts }, { dark, light, under, wart }, { middle, up: high }, chance) {
    const ahead = [high[1], -high[0], 0], last = row.length - 1, wide = Math.max(...row.map(([far]) => far)), start = chance() * TAU;
    /** A place on it. on: row (between two as well), turn: radians round it, from its back */
    const placed = (on, turn) => {
        const [far, over] = along(row.map((one) => one.slice(0, 2)), on / last), rim = (far / wide) ** 6, wave = Math.sin(turn * many + start) + 0.35 * Math.sin(turn * (many - 2) - start), r = far + out * rim * wave, h = over + up * rim * wave;
        return middle.map((value, k) => value - ahead[k] * r * Math.cos(turn) + (k === 2 ? r * Math.sin(turn) : 0) + high[k] * h);
    };
    const atTop = (on) => on > last - 0.31, wayOut = (on, turn) => (atTop(on) ? high : unit(cross(less(placed(on, turn + 0.05), placed(on, turn - 0.05)), less(placed(on + 0.3, turn), placed(Math.max(0, on - 0.3), turn)))));
    const side = Math.sign(wayOut(below, Math.PI).reduce((sum, value, k) => sum + value * ahead[k], 0)) || 1, facing = (on, turn) => (atTop(on) ? high : wayOut(on, turn).map((value) => value * side));
    const gone = row.map((_, j) => row.slice(1, j + 1).reduce((sum, [far, over], i) => sum + Math.hypot(far - row[i][0], over - row[i][1]), 0)); // so far up on its skin
    /** The rows from one to another as one skin; the first corner of each row stands there twice, or its drawing would run back round all of it. */
    const skin = (from, to, drawn, toneOf) => {
        const piece = { at: [], out: [], tone: [], corners: [], grain: [] }, wider = around + 1;
        for (let j = from; j <= to; j++) for (let k = 0; k <= around; k++) {
            const turn = ((k % around) / around) * TAU;
            piece.at.push(...placed(j, turn));
            piece.out.push(...facing(j, turn));
            piece.tone.push(...toneOf(j), 0);
            piece.grain.push([k / around, GRAIN[drawn] + gone[j]]);
            if (j > from && k) { const a = (j - 1 - from) * wider + k - 1; piece.corners.push(a, a + 1, a + wider, a + 1, a + wider + 1, a + wider); }
        }
        return outwards(piece);
    };
    const pieces = [skin(0, below, pores ? 'cap' : 'gills', () => under), skin(below, last, grain, (j) => mix(dark, light, row[j][2]))];
    for (const [share, count] of warts?.rows ?? []) for (let n = 0; n < count; n++) {
        const turn = ((n + 0.7 * chance()) / count) * TAU + start, on = Math.min(last - 0.05, below + share * (last - below) + (chance() - 0.5) * 0.4), way = facing(on, turn), spot = placed(on, turn), size = warts.size * (0.55 + 0.8 * chance()), one = unit(cross(way, Math.abs(way[2]) > 0.9 ? high : [0, 0, 1])), two = cross(way, one);
        const lump = { at: [], out: [], tone: [], corners: [] };
        for (let k = 0; k <= LUMP; k++) {
            const round = (k / LUMP) * TAU, much = k === LUMP ? 0 : size * (0.9 + 0.2 * chance()), c = much * Math.cos(round), s = much * Math.sin(round);
            lump.at.push(...spot.map((value, i) => value + one[i] * c + two[i] * s + way[i] * (k === LUMP ? warts.high : -0.004)));
            lump.out.push(...unit(way.map((value, i) => value + ((one[i] * c + two[i] * s) / size) * 0.8)));
            lump.tone.push(...(k === LUMP ? wart : mix(wart, mix(dark, light, 0.6), SHADED)), 0);
            if (k < LUMP) lump.corners.push(k, (k + 1) % LUMP, LUMP);
        }
        pieces.push(outwards(lump));
    }
    return pieces;
}
