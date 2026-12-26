// Draws the land: sky and far hills, the wall of earth that stays where something was dug away, every material as soft pieces over four cells
// (corners.js), a little uneven (sway.js), then what stands in single cells, and what the finger is about to do. Canvas 2D: one path and one fill for a material.
import { LOOKS, LUMPS, PIECES, SKIES } from '../data/land.js';
import { fidelity } from '../fidelity.js';
import { cellAt } from './cells.js';
import { cornerOf, rimsOf, shapesOf } from './corners.js';
import { chance } from './ground.js';
import { swayOf } from './sway.js';
import { drawLadder, drawLamp, glow } from './things.js';

export const CELL = 48; // px of a cell on the screen: a cell is what is tapped
const SHARP = { full: 2, light: 1.5 }; // px of the sheet for one of the screen, at most
const RANKS = { deep: 1, clay: 2, earth: 3 }; // what lies under what: a kind is drawn under all of a higher rank too, so no gap shows between them
const SOFT = Object.keys(PIECES).filter((kind) => kind !== 'earth' && !PIECES[kind].open), OPEN = Object.keys(PIECES).filter((kind) => PIECES[kind].open);
const LUMP_LOOKS = LUMPS.kinds.map(({ look }) => look);
const GRASS = 5, KNOTS_KEPT = 40000; // px the lawn stands over the earth; pushes that are remembered
const HILLS = [{ slow: 0.1, up: 3.4, waves: [[190, 26], [67, 9]] }, { slow: 0.22, up: 1.7, waves: [[130, 20], [41, 7]] }]; // how much of the way they go along; cells over the lawn; [px long, px high]
const SNOW = [238, 243, 248];
// strokes in a cell of a built piece, in shares of the cell: joints of a wall, the gaps between boards, straws
const STROKES = {
    stone: [[[0, 0.5], [1, 0.5]], [[0.5, 0], [0.5, 0.5]], [[0, 0.5], [0, 1]]],
    plank: [[[0, 0.34], [1, 0.34]], [[0, 0.67], [1, 0.67]]],
    thatch: [[[0.1, 0.2], [0.3, 0.8]], [[0.42, 0.15], [0.62, 0.85]], [[0.72, 0.2], [0.92, 0.8]]],
};

const area = (shape) => shape.reduce((sum, [x, y], n) => { const [nextX, nextY] = shape[(n + 1) % shape.length]; return sum + x * nextY - nextX * y; }, 0);
const turned = (shape) => (area(shape) < 0 ? [...shape].reverse() : shape); // all the same way round, so two that touch are one
const WHOLE = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]];
const SHAPES = Array.from({ length: 16 }, (_, code) => (code === 15 ? [WHOLE] : shapesOf(code).map(turned))), RIMS = Array.from({ length: 16 }, (_, code) => rimsOf(code));

const parts = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
/** A colour in the light of the hour and the weather: [r, g, b, faded] as in data/light.js. */
function lit(colour, [r, g, b, faded = 0]) {
    const own = typeof colour === 'string' ? parts(colour) : colour, grey = own[0] * 0.3 + own[1] * 0.59 + own[2] * 0.11;
    return `rgb(${[r, g, b].map((part, i) => Math.round(Math.min(255, part * (faded * grey + (1 - faded) * own[i])))).join(' ')})`;
}

/**
 * ground: of ground.js; seed: of the land; time: 'day', 'dusk' or 'night'; light: of encounter/light.js, with the weather in it; the land is what is tapped, so it keeps the light of the things there.
 * -> { paint(scene), cellOf(x, y): the cell under a point of the canvas, spotOf(x, y): where a point of the land is, px }
 * scene: { land, view: { x, y }: the point of the land in the middle of the window, in cells,
 *          ghost: { cells, kind: 'dig' or a piece, wide, high, left, top } or null, frame: [x, y] of the cell the keys are at, or null, counts: [{ x, y, text }] }
 */
export function createPainter(canvas, { ground, seed, time, light }) {
    const pen = canvas.getContext('2d'), push = swayOf(seed), knots = new Map(), sky = SKIES[time];
    const looks = Object.fromEntries(Object.entries(LOOKS).map(([kind, look]) => [kind, Object.fromEntries(Object.entries(look).map(([part, colour]) => [part, part === 'glow' ? colour : lit(colour, light.things)]))]));
    const white = light.white ?? 0;
    if (white) looks.lawn.fill = lit(parts(LOOKS.lawn.fill).map((part, i) => part + (SNOW[i] - part) * white), light.things);
    let wide = 0, high = 0, left = 0, top = 0; // of the window, px; where the land's nought lies in it

    /** Where a corner of the half grid is pushed to, in cells. */
    function knot(i, j) {
        const key = (i + 2e6) * 8e6 + j + 2e6;
        let at = knots.get(key);
        if (!at) {
            if (knots.size > KNOTS_KEPT) knots.clear();
            const [dx, dy] = push(i / 2, j / 2);
            at = [i / 2 + dx, j / 2 + dy];
            knots.set(key, at);
        }
        return at;
    }
    /** A point of the land (cells) on the screen (px), pushed like the grid around it. */
    function spotOf(x, y) {
        const i = Math.floor(x * 2), j = Math.floor(y * 2), across = x * 2 - i, down = y * 2 - j, a = knot(i, j), b = knot(i + 1, j), c = knot(i, j + 1), d = knot(i + 1, j + 1);
        const part = (n) => (a[n] * (1 - across) + b[n] * across) * (1 - down) + (c[n] * (1 - across) + d[n] * across) * down;
        return [left + part(0) * CELL, top + part(1) * CELL];
    }
    const cellOf = (x, y) => [Math.floor((x - left) / CELL), Math.floor((y - top) / CELL)];

    function fit(view) {
        const ratio = Math.min(window.devicePixelRatio || 1, SHARP[fidelity()]);
        wide = canvas.clientWidth;
        high = canvas.clientHeight;
        if (canvas.width !== Math.round(wide * ratio) || canvas.height !== Math.round(high * ratio)) { canvas.width = Math.round(wide * ratio); canvas.height = Math.round(high * ratio); }
        pen.setTransform(ratio, 0, 0, ratio, 0, 0);
        left = Math.round((wide / 2 - view.x * CELL) * ratio) / ratio;
        top = Math.round((high / 2 - view.y * CELL) * ratio) / ratio;
        canvas.dataset.lies = `${left} ${top} ${CELL}`; // for a robot that has to find a cell: where the land's nought is, and how large a cell
    }

    function backdrop(view) {
        const air = pen.createLinearGradient(0, 0, 0, high);
        air.addColorStop(0, sky.sky[0]);
        air.addColorStop(0.75, sky.sky[1]);
        pen.fillStyle = air;
        pen.fillRect(0, 0, wide, high);
        HILLS.forEach(({ slow, up, waves }, n) => {
            const base = high / 2 - (view.y * slow + up) * CELL, along = view.x * CELL * slow;
            pen.beginPath();
            pen.moveTo(0, high);
            for (let x = 0; x <= wide + 12; x += 12) pen.lineTo(x, base + waves.reduce((sum, [long, tall], w) => sum + tall * Math.sin((x + along) / long + n * 2.1 + w), 0));
            pen.lineTo(wide, high);
            pen.fillStyle = sky.hills[n];
            pen.fill();
        });
    }

    /** All pieces of one mask, as one filled path; rim: the line at its free edges. rise: px it stands higher. */
    function layer(span, has, look, { rim = true, rise = 0 } = {}) {
        const lines = [];
        pen.beginPath();
        for (let y = span.top; y <= span.bottom + 1; y++) {
            for (let x = span.left; x <= span.right + 1; x++) {
                const code = cornerOf(has, x, y);
                if (!code) continue;
                for (const shape of SHAPES[code]) {
                    shape.forEach(([u, v], n) => { const [px, py] = spotOf(x - 0.5 + u, y - 0.5 + v); if (n) pen.lineTo(px, py - rise); else pen.moveTo(px, py - rise); });
                    pen.closePath();
                }
                if (rim && look.rim) for (const line of RIMS[code]) lines.push(line.map(([u, v]) => spotOf(x - 0.5 + u, y - 0.5 + v)));
            }
        }
        pen.fillStyle = look.fill;
        pen.fill();
        if (!lines.length) return;
        pen.beginPath();
        for (const line of lines) line.forEach(([px, py], n) => (n ? pen.lineTo(px, py) : pen.moveTo(px, py)));
        pen.strokeStyle = look.rim;
        pen.lineWidth = 2;
        pen.globalAlpha = 0.55;
        pen.stroke();
        pen.globalAlpha = 1;
    }

    /** Small spots in the cells of a kind, or the strokes of a built piece. */
    function marks(cells, kind) {
        const look = looks[kind], strokes = STROKES[kind];
        if (!look.marks || !cells.length) return;
        pen.beginPath();
        for (const [x, y] of cells) {
            if (strokes) { for (const [[ax, ay], [bx, by]] of strokes) { pen.moveTo(...spotOf(x + ax, y + ay)); pen.lineTo(...spotOf(x + bx, y + by)); } continue; }
            for (let n = 0; n < 3; n++) {
                const [px, py] = spotOf(x + 0.15 + 0.7 * chance(seed, 61 + n, x, y), y + 0.15 + 0.7 * chance(seed, 67 + n, x, y)), size = 1.2 + 2.6 * chance(seed, 71 + n, x, y);
                pen.moveTo(px + size, py);
                pen.ellipse(px, py, size, size * 0.7, 0, 0, Math.PI * 2);
            }
        }
        if (strokes) { pen.strokeStyle = look.marks; pen.lineWidth = 1.5; pen.lineCap = 'round'; pen.stroke(); } else { pen.fillStyle = look.marks; pen.fill(); }
    }

    /** A lump that has taken a right answer has cracks. */
    function cracks(cells) {
        pen.beginPath();
        for (const [x, y] of cells) {
            pen.moveTo(...spotOf(x + 0.2, y + 0.15));
            for (const [u, v] of [[0.45, 0.4], [0.35, 0.6], [0.7, 0.85]]) pen.lineTo(...spotOf(x + u, y + v));
        }
        pen.strokeStyle = 'rgb(30 22 18 / 0.6)';
        pen.lineWidth = 1.6;
        pen.stroke();
    }

    function plate(text, x, y) {
        pen.font = `700 19px ${getComputedStyle(canvas).fontFamily}`;
        const half = Math.max(15, pen.measureText(text).width / 2 + 8);
        pen.beginPath();
        pen.roundRect(x - half, y - 14, half * 2, 28, 9);
        pen.fillStyle = '#f3e3c2';
        pen.fill();
        pen.strokeStyle = '#7d5a34';
        pen.lineWidth = 1.5;
        pen.stroke();
        pen.fillStyle = '#2f1c10';
        pen.textAlign = 'center';
        pen.textBaseline = 'middle';
        pen.fillText(text, x, y + 1);
    }

    function showGhost({ cells, kind, wide: across, high: down, left: from, top: over }) {
        pen.beginPath();
        for (const [x, y] of cells) pen.roundRect(left + x * CELL + 3, top + y * CELL + 3, CELL - 6, CELL - 6, 11);
        pen.fillStyle = kind === 'dig' ? LOOKS.ghost.dig : LOOKS.ghost.set;
        pen.globalAlpha = kind === 'dig' ? 0.34 : 0.5;
        pen.fill();
        pen.globalAlpha = 0.9;
        pen.strokeStyle = pen.fillStyle;
        pen.lineWidth = 2;
        pen.setLineDash(kind === 'dig' ? [6, 5] : []);
        pen.stroke();
        pen.setLineDash([]);
        pen.globalAlpha = 1;
        if (cells.length < 2 || kind === 'dig') return;
        const x = left + from * CELL, y = top + over * CELL; // how wide and how high it is: the two numbers of its sum
        if (across > 1) plate(String(across), x + across * CELL / 2, Math.min(high - 20, y + down * CELL + 18));
        if (down > 1) plate(String(down), Math.max(20, x - 20), y + down * CELL / 2);
    }

    function paint({ land, view, ghost, frame, counts }) {
        fit(view);
        const span = { left: Math.floor(-left / CELL) - 1, right: Math.floor((wide - left) / CELL) + 1, top: Math.floor(-top / CELL) - 1, bottom: Math.floor((high - top) / CELL) + 1 };
        const row = span.right - span.left + 1, seen = [], of = Object.fromEntries([...Object.keys(looks), 'air'].map((kind) => [kind, []]));
        for (let y = span.top - 1; y <= span.bottom + 1; y++) for (let x = span.left - 1; x <= span.right + 1; x++) seen.push(cellAt(ground, land, x, y));
        const at = (x, y) => (x < span.left - 1 || x > span.right + 1 || y < span.top - 1 || y > span.bottom + 1 ? { kind: 'air' } : seen[(y - span.top + 1) * (row + 2) + x - span.left + 1]);
        for (let y = span.top; y <= span.bottom; y++) for (let x = span.left; x <= span.right; x++) of[at(x, y).kind]?.push([x, y]);
        const rank = (x, y) => { const { kind, lump } = at(x, y); return RANKS[lump ? ground.plainAt(x, y) : kind] ?? 0; };

        backdrop(view);
        layer(span, (x, y) => y >= ground.lawnAt(x), looks.back, { rim: false });
        for (const kind of ['deep', 'clay']) { layer(span, (x, y) => rank(x, y) >= RANKS[kind], looks[kind], { rim: kind === 'clay' }); marks(of[kind], kind); }
        const isLawn = (x, y) => y === ground.lawnAt(x) && at(x, y).kind === 'earth' && !at(x, y).built;
        layer(span, isLawn, looks.lawn, { rim: false, rise: GRASS });
        layer(span, (x, y) => rank(x, y) >= RANKS.earth, looks.earth);
        marks(of.earth, 'earth');
        for (const kind of [...LUMP_LOOKS, ...SOFT]) {
            if (!of[kind].length) continue;
            layer(span, (x, y) => at(x, y).kind === kind, looks[kind]);
            marks(of[kind], kind);
        }
        cracks(LUMP_LOOKS.flatMap((kind) => of[kind]).filter(([x, y]) => land.hits[at(x, y).lump.id]));
        for (const [x, y] of of.ladder) drawLadder(pen, looks.ladder, (u, v) => spotOf(x + u, y + v));
        for (const [x, y] of of.lamp) drawLamp(pen, looks.lamp, (u, v) => spotOf(x + u, y + v));
        if (time !== 'day') for (const [x, y] of of.lamp) glow(pen, looks.lamp.glow, spotOf(x + 0.5, y + 0.45), PIECES.lamp.glows * CELL);

        if (ghost) showGhost(ghost);
        if (frame) {
            pen.beginPath();
            pen.roundRect(left + frame[0] * CELL + 1.5, top + frame[1] * CELL + 1.5, CELL - 3, CELL - 3, 10);
            pen.strokeStyle = '#2f1c10';
            pen.lineWidth = 5;
            pen.stroke();
            pen.strokeStyle = '#fff6d8';
            pen.lineWidth = 2.5;
            pen.stroke();
        }
        for (const { x, y, text } of counts) plate(text, left + x * CELL + 20, top + (y + 0.5) * CELL);
    }

    return { paint, cellOf, spotOf };
}
