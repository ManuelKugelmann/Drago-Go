// What stands on a tile and is in the way: trees, firs, palms, stalagmites, rocks, crystals. Drawn every frame in
// the order of the rows, so the dragon walks in front of the ones behind it and behind the ones in front.
// Painted where a picture has loaded (src/data/adventureArt.js), drawn in code otherwise.
import { STANDING_ART } from '../data/adventureArt.js';
import { WORLD_COLORS as C } from '../data/palette.js';
import { drawStanding } from './art.js';
import { ellipse, lookOf, speck } from './look.js';

const TRUNK = '#8a6240';
const STONE = '#a9a79c';
const STONE_LIT = '#c9c7bb';

function fir(ctx, px, py, T, look) {
    const cx = px + T / 2;
    ctx.fillStyle = TRUNK;
    ctx.fillRect(cx - T * 0.06, py + T * 0.7, T * 0.12, T * 0.2);
    const layer = (top, bottom, half, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(cx, py + T * top);
        ctx.lineTo(cx + half, py + T * bottom);
        ctx.lineTo(cx - half, py + T * bottom);
        ctx.closePath();
        ctx.fill();
    };
    layer(0.36, 0.8, T * 0.4, look.fir[0]);
    layer(0.18, 0.58, T * 0.32, look.fir[1]);
    layer(0.02, 0.36, T * 0.22, look.fir[2]);
}

function tree(ctx, px, py, T) {
    const cx = px + T / 2;
    ctx.fillStyle = TRUNK;
    ctx.fillRect(cx - T * 0.07, py + T * 0.55, T * 0.14, T * 0.32);
    ellipse(ctx, cx, py + T * 0.36, T * 0.44, T * 0.4, C.hedge);
    ellipse(ctx, cx - T * 0.05, py + T * 0.31, T * 0.34, T * 0.3, C.wood);
    ellipse(ctx, cx - T * 0.13, py + T * 0.22, T * 0.15, T * 0.12, '#a9d98a');
}

function palm(ctx, px, py, T) {
    const cx = px + T / 2, top = py + T * 0.32;
    ctx.fillStyle = TRUNK;
    ctx.fillRect(cx - T * 0.05, top, T * 0.1, T * 0.56);
    ctx.lineCap = 'round';
    ctx.lineWidth = T * 0.1;
    for (const [color, leaves] of [[C.hedge, [[-0.42, 0.24], [0.42, 0.24]]], [C.wood, [[-0.36, -0.06], [0.36, -0.06], [0, -0.24]]]]) {
        ctx.strokeStyle = color;
        for (const [dx, dy] of leaves) {
            ctx.beginPath();
            ctx.moveTo(cx, top);
            ctx.quadraticCurveTo(cx + dx * T * 0.7, top + (dy - 0.22) * T, cx + dx * T, top + dy * T);
            ctx.stroke();
        }
    }
}

function stalagmite(ctx, px, py, T) {
    const cx = px + T / 2;
    const cone = (x, tip, base, width, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x - width, py + T * base);
        ctx.quadraticCurveTo(x - width * 0.3, py + T * (tip + 0.2), x, py + T * tip);
        ctx.quadraticCurveTo(x + width * 0.3, py + T * (tip + 0.2), x + width, py + T * base);
        ctx.closePath();
        ctx.fill();
    };
    cone(cx + T * 0.18, 0.4, 0.88, T * 0.16, '#8f8aa6');
    cone(cx - T * 0.06, 0.08, 0.9, T * 0.24, '#a39eb8');
    cone(cx - T * 0.12, 0.2, 0.86, T * 0.09, '#c2bed3');
}

function crystal(ctx, px, py, T, x, y) {
    const cx = px + T / 2;
    const colors = speck(x, y, 4) > 0.5 ? ['#6fd0e8', '#a9ecf7', '#4aa7c4'] : ['#b79cf0', '#dccbff', '#8f72d0'];
    const shard = (at, top, half, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(at, py + T * top);
        ctx.lineTo(at + half, py + T * (top + 0.18));
        ctx.lineTo(at + half * 0.8, py + T * 0.88);
        ctx.lineTo(at - half * 0.8, py + T * 0.88);
        ctx.lineTo(at - half, py + T * (top + 0.18));
        ctx.closePath();
        ctx.fill();
    };
    shard(cx + T * 0.2, 0.38, T * 0.12, colors[2]);
    shard(cx - T * 0.2, 0.3, T * 0.13, colors[0]);
    shard(cx, 0.06, T * 0.16, colors[1]);
}

function rock(ctx, px, py, T, look) {
    const cx = px + T / 2;
    ellipse(ctx, cx, py + T * 0.56, T * 0.4, T * 0.32, STONE);
    ellipse(ctx, cx - T * 0.1, py + T * 0.46, T * 0.22, T * 0.15, STONE_LIT);
    if (look.cap) ellipse(ctx, cx, py + T * 0.36, T * 0.32, T * 0.14, look.cap); // snow on top
}

/** The tiles of a level something stands on: [{ x, y, kind: 'tree' | 'rock' | 'crystal' }], row by row. */
export function standingOf(island) {
    const list = [];
    island.tiles.forEach((row, y) => row.forEach((tile, x) => {
        if (tile === 'tree') list.push({ x, y, kind: 'tree' });
        else if (tile === 'rock') list.push({ x, y, kind: island.rocks === 'crystal' ? 'crystal' : 'rock' });
    }));
    return list;
}

/** Draws what stands on one tile. art: the pictures that have loaded (name -> picture). */
export function drawStandingTile(ctx, island, { x, y, kind }, T, art) {
    const px = x * T, py = y * T, look = lookOf(island);
    ellipse(ctx, px + T / 2, py + T * 0.88, T * 0.36, T * 0.11, look.closed === 'rock' ? 'rgb(20 20 40 / 0.35)' : 'rgb(40 60 40 / 0.26)');
    const painted = STANDING_ART[island.theme]?.[kind];
    const image = painted && art?.get(painted.names[Math.floor(speck(x, y, 4) * painted.names.length)]);
    if (image) return drawStanding(ctx, image, px, py, T, painted.size);
    if (kind === 'crystal') return crystal(ctx, px, py, T, x, y);
    if (kind === 'rock') return rock(ctx, px, py, T, look);
    if (look.palm) return palm(ctx, px, py, T);
    if (look.closed === 'rock') return stalagmite(ctx, px, py, T);
    return look.fir ? fir(ctx, px, py, T, look) : tree(ctx, px, py, T);
}
