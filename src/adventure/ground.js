// Paints an island's ground once: sea, sand, a raised meadow with an earth ledge, river, trees and rocks.
// Solid, chunky tiles in the storybook colours of the map. Everything is drawn in code.
import { WORLD_COLORS as C } from '../data/palette.js';

const EARTH = '#a9805a';
const TRUNK = '#8a6240';
const STONE = '#a9a79c';
const STONE_LIT = '#c9c7bb';

// A steady pseudo-random 0..1 for a tile, so the island looks the same every time.
const speck = (x, y, n) => {
    const value = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
    return value - Math.floor(value);
};
const wet = (kind) => kind === 'sea' || kind === 'river';
const raised = (kind) => !wet(kind) && kind !== 'sand';

function ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}

function water(ctx, x, y, px, py, T, above) {
    ctx.strokeStyle = 'rgb(255 255 255 / 0.4)';
    ctx.lineWidth = Math.max(1.5, T * 0.04);
    ctx.lineCap = 'round';
    for (let n = 0; n < 2; n++) {
        const wx = px + T * (0.15 + 0.5 * speck(x, y, n)), wy = py + T * (0.3 + 0.45 * speck(x, y, n + 5));
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + T * 0.1, wy - T * 0.06, wx + T * 0.2, wy);
        ctx.stroke();
    }
    if (wet(above)) return;
    // the land above stands higher: its edge and its shadow on the water
    ctx.fillStyle = raised(above) ? EARTH : C.roadEdge;
    ctx.fillRect(px, py, T + 0.5, T * (raised(above) ? 0.16 : 0.07));
    ctx.fillStyle = 'rgb(30 80 100 / 0.25)';
    ctx.fillRect(px, py + T * (raised(above) ? 0.16 : 0.07), T + 0.5, T * 0.1);
}

function sand(ctx, x, y, px, py, T, above) {
    ctx.fillStyle = C.roadEdge;
    for (let n = 0; n < 3; n++) ctx.fillRect(px + T * (0.1 + 0.8 * speck(x, y, n)), py + T * (0.25 + 0.65 * speck(x, y, n + 3)), T * 0.05, T * 0.05);
    if (!raised(above)) return;
    ctx.fillStyle = EARTH;
    ctx.fillRect(px, py, T + 0.5, T * 0.16);
    ctx.fillStyle = 'rgb(120 90 40 / 0.2)';
    ctx.fillRect(px, py + T * 0.16, T + 0.5, T * 0.08);
}

function meadow(ctx, x, y, px, py, T) {
    ctx.strokeStyle = C.wood;
    ctx.lineWidth = Math.max(1.5, T * 0.04);
    ctx.lineCap = 'round';
    for (let n = 0; n < 2; n++) {
        const gx = px + T * (0.15 + 0.7 * speck(x, y, n)), gy = py + T * (0.25 + 0.6 * speck(x, y, n + 2));
        ctx.beginPath();
        ctx.moveTo(gx - T * 0.05, gy - T * 0.08);
        ctx.lineTo(gx, gy);
        ctx.lineTo(gx + T * 0.05, gy - T * 0.08);
        ctx.stroke();
    }
    if (speck(x, y, 9) > 0.72) ellipse(ctx, px + T * (0.2 + 0.6 * speck(x, y, 7)), py + T * (0.2 + 0.6 * speck(x, y, 8)), T * 0.05, T * 0.05, speck(x, y, 6) > 0.5 ? '#fff8e0' : '#f6cf5a');
}

function tree(ctx, px, py, T) {
    const cx = px + T / 2;
    ellipse(ctx, cx, py + T * 0.88, T * 0.36, T * 0.12, 'rgb(40 70 40 / 0.28)');
    ctx.fillStyle = TRUNK;
    ctx.fillRect(cx - T * 0.07, py + T * 0.55, T * 0.14, T * 0.32);
    ellipse(ctx, cx, py + T * 0.36, T * 0.44, T * 0.4, C.hedge);
    ellipse(ctx, cx - T * 0.05, py + T * 0.31, T * 0.34, T * 0.3, C.wood);
    ellipse(ctx, cx - T * 0.13, py + T * 0.22, T * 0.15, T * 0.12, '#a9d98a');
}

function rock(ctx, px, py, T) {
    const cx = px + T / 2;
    ellipse(ctx, cx, py + T * 0.84, T * 0.4, T * 0.12, 'rgb(60 60 40 / 0.25)');
    ellipse(ctx, cx, py + T * 0.56, T * 0.4, T * 0.32, STONE);
    ellipse(ctx, cx - T * 0.1, py + T * 0.46, T * 0.22, T * 0.15, STONE_LIT);
}

/** -> a canvas with the whole island's ground, `T` CSS px per tile at pixel ratio `ratio`. */
export function paintGround(island, T, ratio) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(island.width * T * ratio);
    canvas.height = Math.round(island.height * T * ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    const at = (x, y) => island.tiles[y]?.[x] ?? 'sea';
    for (let y = 0; y < island.height; y++) {
        for (let x = 0; x < island.width; x++) {
            const kind = at(x, y), px = x * T, py = y * T;
            ctx.fillStyle = wet(kind) ? C.water : kind === 'sand' ? C.sand : C.grass;
            ctx.fillRect(px, py, T + 0.5, T + 0.5);
            if (wet(kind)) water(ctx, x, y, px, py, T, at(x, y - 1));
            else if (kind === 'sand') sand(ctx, x, y, px, py, T, at(x, y - 1));
            else meadow(ctx, x, y, px, py, T);
        }
    }
    // standing things after all the ground, row by row, so a crown may overlap the tile behind it
    for (let y = 0; y < island.height; y++) {
        for (let x = 0; x < island.width; x++) {
            if (at(x, y) === 'tree') tree(ctx, x * T, y * T, T);
            else if (at(x, y) === 'rock') rock(ctx, x * T, y * T, T);
        }
    }
    return canvas;
}
