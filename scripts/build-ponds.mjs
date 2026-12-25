// Finds the ponds of "Zahlenweg" (src/data/ponds.js): stepping stones that lie as they please, yet nobody has to ask which are neighbours:
// those lie close together, all others clearly further apart. As many ways lead through a pond as the rules can use.
//   node scripts/build-ponds.mjs > src/data/ponds.js
import { neighboursOf, waysThrough } from '../src/games/path/pond.js';
import { seeded } from '../tests/seeded.mjs';

const KINDS = {
    small: { stones: 9, box: 3.5, ways: [9, 13], shortest: 4, wanted: 5 },
    large: { stones: 15, box: 4.4, ways: [120, 340], shortest: 5, wanted: 5 },
};
const CLOSE = [0.97, 1.13], APART = 1.42; // from middle to middle: neighbours, all others
const ROUNDS = 400;

// Stones that push and pull each other until they lie right. -> [[x, y]] or null
function settled(random, { stones, box }) {
    const all = Array.from({ length: stones }, () => [0.5 + random() * (box - 1), 0.5 + random() * (box - 1)]);
    for (let round = 0; round < ROUNDS; round++) {
        const much = 0.35 * (1 - round / ROUNDS * 0.6);
        for (let a = 0; a < stones; a++) for (let b = 0; b < a; b++) {
            const dx = all[b][0] - all[a][0], dy = all[b][1] - all[a][1], far = Math.hypot(dx, dy) || 0.01;
            const aim = far < 1.24 ? 1.05 : far < APART + 0.03 ? APART + 0.03 : null;
            if (aim === null) continue;
            const by = (far - aim) / far * much / 2;
            all[a][0] += dx * by; all[a][1] += dy * by; all[b][0] -= dx * by; all[b][1] -= dy * by;
        }
        for (const stone of all) for (const axis of [0, 1]) stone[axis] = Math.max(0.5, Math.min(box - 0.5, stone[axis]));
    }
    return all.every((a, n) => all.every((b, m) => { const far = Math.hypot(a[0] - b[0], a[1] - b[1]); return n === m || (far >= CLOSE[0] && far <= CLOSE[1]) || far >= APART; })) ? all : null;
}

// The start lies at the upper left, the goal at the lower right; the stones between in the order one reads.
function ordered(all) {
    const by = (first) => (a, b) => first(a) - first(b), corner = [...all].sort(by(([x, y]) => x + y)), start = corner[0], goal = corner.at(-1);
    return [start, ...all.filter((stone) => stone !== start && stone !== goal).sort(by(([x, y]) => Math.round(y * 1.4) * 10 + x)), goal];
}

const random = seeded(20261225), found = {};
for (const [name, kind] of Object.entries(KINDS)) {
    const good = [];
    for (let n = 0; n < 60000 && good.length < 24; n++) {
        const all = settled(random, kind);
        if (!all) continue;
        const stones = ordered(all).map((stone) => stone.map((value) => Number(value.toFixed(2)))), near = neighboursOf(stones);
        if (near.some((links) => links.length < 2)) continue;
        const ways = waysThrough(stones, kind.ways[1] + 1);
        if (ways.length < kind.ways[0] || ways.length > kind.ways[1] || ways.some((way) => way.length < kind.shortest) || stones.some((_, stone) => !ways.some((way) => way.includes(stone)))) continue;
        // how unlike a chequerboard: directions between neighbours that are neither level nor upright
        const slants = near.flatMap((links, a) => links.map((b) => Math.abs(Math.sin(2 * Math.atan2(stones[a][1] - stones[b][1], stones[a][0] - stones[b][0])))));
        const shape = near.map((links) => links.length).sort().join(''); // two of the same shape are one pond, turned
        good.push({ stones, shape, ways: ways.length, slant: slants.reduce((sum, one) => sum + one, 0) / slants.length });
    }
    found[name] = good.sort((a, b) => b.slant - a.slant).filter(({ shape }, n) => good.findIndex((other) => other.shape === shape) === n).slice(0, kind.wanted);
    console.error(name, good.length, found[name].map(({ ways, slant }) => `${ways} ways, ${slant.toFixed(2)}`).join(' | '));
}
const rows = (stones) => stones.map(([x, y]) => `[${x}, ${y}]`).join(', ');
console.log(`// The ponds of "Zahlenweg": where the middles of the stepping stones lie, in widths of a stone; the first is the start, the last the goal.
// Made by scripts/build-ponds.mjs. Which stones are neighbours follows from how near they lie (src/games/path/pond.js).
export const PONDS = {`);
for (const [name, { box }] of Object.entries(KINDS)) console.log(`    ${name}: { box: ${box}, ponds: [\n${found[name].map(({ stones }) => `        [${rows(stones)}],`).join('\n')}\n    ] },`);
console.log('};');
