// Paints a level's ground once. Solid, chunky tiles, everything drawn in code.
// Theme 'island': sea, sand, a raised meadow with an earth ledge, river, trees and rocks, in the map's colours.
// Theme 'cave': the same signs read as rock wall, gravel, cave floor, dark water, stalagmites and boulders.
import { WORLD_COLORS as C } from '../data/palette.js';

const THEMES = {
    island: { border: C.water, water: C.water, low: C.sand, floor: C.grass, ledge: '#a9805a', lowEdge: C.roadEdge, shade: 'rgb(30 80 100 / 0.25)', speck: C.roadEdge, tuft: C.wood, wave: 'rgb(255 255 255 / 0.4)' },
    cave: { border: '#2b2a38', water: '#2a7f95', low: '#9a927f', floor: '#77718a', ledge: '#55506a', lowEdge: '#6f6a5c', shade: 'rgb(10 30 50 / 0.35)', speck: '#6f6a5c', tuft: '#5f5a72', wave: 'rgb(170 240 255 / 0.45)' },
};
const TRUNK = '#8a6240';
const STONE = '#a9a79c';
const STONE_LIT = '#c9c7bb';

// A steady pseudo-random 0..1 for a tile, so the level looks the same every time.
const speck = (x, y, n) => {
    const value = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
    return value - Math.floor(value);
};

function ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}

function water(ctx, x, y, px, py, T, look, above) {
    ctx.strokeStyle = look.wave;
    ctx.lineWidth = Math.max(1.5, T * 0.04);
    ctx.lineCap = 'round';
    for (let n = 0; n < 2; n++) {
        const wx = px + T * (0.15 + 0.5 * speck(x, y, n)), wy = py + T * (0.3 + 0.45 * speck(x, y, n + 5));
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + T * 0.1, wy - T * 0.06, wx + T * 0.2, wy);
        ctx.stroke();
    }
    if (above === 'wet' || above === 'wall') return;
    // the land above stands higher: its edge and its shadow on the water
    const high = above === 'high';
    ctx.fillStyle = high ? look.ledge : look.lowEdge;
    ctx.fillRect(px, py, T + 0.5, T * (high ? 0.16 : 0.07));
    ctx.fillStyle = look.shade;
    ctx.fillRect(px, py + T * (high ? 0.16 : 0.07), T + 0.5, T * 0.1);
}

function low(ctx, x, y, px, py, T, look, above) {
    ctx.fillStyle = look.speck;
    for (let n = 0; n < 3; n++) ctx.fillRect(px + T * (0.1 + 0.8 * speck(x, y, n)), py + T * (0.25 + 0.65 * speck(x, y, n + 3)), T * 0.05, T * 0.05);
    if (above !== 'high') return;
    ctx.fillStyle = look.ledge;
    ctx.fillRect(px, py, T + 0.5, T * 0.16);
    ctx.fillStyle = 'rgb(60 50 40 / 0.2)';
    ctx.fillRect(px, py + T * 0.16, T + 0.5, T * 0.08);
}

function meadow(ctx, x, y, px, py, T, look) {
    ctx.strokeStyle = look.tuft;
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

function caveFloor(ctx, x, y, px, py, T, look) {
    for (let n = 0; n < 3; n++) ellipse(ctx, px + T * (0.15 + 0.7 * speck(x, y, n)), py + T * (0.2 + 0.65 * speck(x, y, n + 2)), T * 0.06, T * 0.035, look.tuft);
    // now and then a small crystal glints in the floor
    if (speck(x, y, 9) > 0.8) ellipse(ctx, px + T * (0.2 + 0.6 * speck(x, y, 7)), py + T * (0.2 + 0.6 * speck(x, y, 8)), T * 0.04, T * 0.055, speck(x, y, 6) > 0.5 ? '#9ff0e6' : '#d7b8ff');
}

// Rock that closes the cave in. Where the cave opens below it, the wall shows its lit face.
function wall(ctx, x, y, px, py, T, below) {
    for (let n = 0; n < 2; n++) ellipse(ctx, px + T * (0.2 + 0.6 * speck(x, y, n)), py + T * (0.2 + 0.5 * speck(x, y, n + 3)), T * 0.2, T * 0.12, '#343342');
    if (below === 'wall') return;
    ctx.fillStyle = '#4a4860';
    ctx.fillRect(px, py + T * 0.62, T + 0.5, T * 0.38 + 0.5);
    ctx.fillStyle = '#5d5a75';
    ctx.fillRect(px, py + T * 0.62, T + 0.5, T * 0.07);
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

function stalagmite(ctx, px, py, T) {
    const cx = px + T / 2;
    ellipse(ctx, cx, py + T * 0.88, T * 0.36, T * 0.11, 'rgb(20 20 40 / 0.35)');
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
    ellipse(ctx, cx, py + T * 0.86, T * 0.38, T * 0.11, 'rgb(20 20 40 / 0.35)');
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

function rock(ctx, px, py, T) {
    const cx = px + T / 2;
    ellipse(ctx, cx, py + T * 0.84, T * 0.4, T * 0.12, 'rgb(60 60 40 / 0.25)');
    ellipse(ctx, cx, py + T * 0.56, T * 0.4, T * 0.32, STONE);
    ellipse(ctx, cx - T * 0.1, py + T * 0.46, T * 0.22, T * 0.15, STONE_LIT);
}

/** -> a canvas with the whole level's ground, `T` CSS px per tile at pixel ratio `ratio`. */
export function paintGround(island, T, ratio) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(island.width * T * ratio);
    canvas.height = Math.round(island.height * T * ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    const cave = island.theme === 'cave';
    const look = THEMES[cave ? 'cave' : 'island'];
    const at = (x, y) => island.tiles[y]?.[x] ?? 'sea';
    // how a tile lies: 'wall' (cave rock), 'wet', 'low' (sand, gravel) or 'high' (meadow, cave floor)
    const lie = (x, y) => {
        const kind = at(x, y);
        if (kind === 'sea') return cave ? 'wall' : 'wet';
        return kind === 'river' ? 'wet' : kind === 'sand' ? 'low' : 'high';
    };
    for (let y = 0; y < island.height; y++) {
        for (let x = 0; x < island.width; x++) {
            const how = lie(x, y), px = x * T, py = y * T;
            ctx.fillStyle = how === 'wall' ? look.border : how === 'wet' ? look.water : how === 'low' ? look.low : look.floor;
            ctx.fillRect(px, py, T + 0.5, T + 0.5);
            if (how === 'wall') wall(ctx, x, y, px, py, T, lie(x, y + 1));
            else if (how === 'wet') water(ctx, x, y, px, py, T, look, lie(x, y - 1));
            else if (how === 'low') low(ctx, x, y, px, py, T, look, lie(x, y - 1));
            else (cave ? caveFloor : meadow)(ctx, x, y, px, py, T, look);
        }
    }
    // standing things after all the ground, row by row, so a crown may overlap the tile behind it
    for (let y = 0; y < island.height; y++) {
        for (let x = 0; x < island.width; x++) {
            if (at(x, y) === 'tree') (cave ? stalagmite : tree)(ctx, x * T, y * T, T);
            else if (at(x, y) === 'rock') (island.rocks === 'crystal' ? crystal : rock)(ctx, x * T, y * T, T, x, y);
        }
    }
    return canvas;
}
