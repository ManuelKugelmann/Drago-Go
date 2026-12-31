// The colours of the five kinds of level, and two small helpers every painter of a level uses.
// Theme 'island': sea, sand, a raised meadow with an earth ledge, river, trees and rocks, in the map's colours.
// Theme 'cave': the same signs read as rock wall, gravel, cave floor, dark water, stalagmites and boulders.
// Theme 'forest': a clearing closed in by thicket, earth paths, a stream and firs.
// Theme 'snow': an island of snow in icy water, with ice on the shore and snowy firs and rocks.
// Theme 'desert': a gorge of sandstone with sand, grass around an oasis, and palms.
import { WORLD_COLORS as C } from '../data/palette.js';

export const THEMES = { // dark: 'r g b', the shadow at the foot of a thing: blue on snow, warm on sand, as in the meetings (data/meetings.js)
    island: { air: '#c4e6ee', border: C.water, water: C.water, low: C.sand, floor: C.grass, ledge: '#a9805a', lowEdge: C.roadEdge, shade: 'rgb(30 80 100 / 0.25)', dark: '25 35 40', speck: C.roadEdge, tuft: C.wood, wave: 'rgb(255 255 255 / 0.4)' },
    forest: { air: '#a9bd96', closed: 'thicket', border: '#2f5d3a', face: '#24452c', lit: '#356b3e', water: '#3f8fa3', low: '#b08f66', floor: '#6fae5c', ledge: '#8a6a48', lowEdge: '#8f7350', shade: 'rgb(20 50 40 / 0.3)', dark: '25 35 40', speck: '#8f7350', tuft: '#4f8f45', wave: 'rgb(255 255 255 / 0.4)', flowers: ['#fff8e0', '#e9a6d8'], fir: ['#2f6b3f', '#3f8650', '#58a366'] },
    snow: { air: '#d5e6f1', border: '#5b8fb0', water: '#5b8fb0', low: '#cfe6f2', floor: '#f4f8fb', ledge: '#b9cfdd', lowEdge: '#a9c4d4', shade: 'rgb(30 60 90 / 0.22)', dark: '48 74 116', speck: '#a9c4d4', tuft: '#c9d9e4', wave: 'rgb(255 255 255 / 0.55)', flowers: [], fir: ['#3d7560', '#4f8f76', '#f4f8fb'], cap: '#ffffff' },
    desert: { air: '#e8c48c', closed: 'rock', border: '#b5673f', stain: '#9a5433', face: '#a65a38', lit: '#e09a62', water: '#35aeb6', low: '#a6ca63', floor: '#f3c77e', ledge: '#c98d4c', lowEdge: '#7fae4c', shade: 'rgb(110 60 30 / 0.28)', dark: '52 20 14', speck: '#7fae4c', tuft: '#dca75c', wave: 'rgb(255 255 255 / 0.5)', palm: true },
    cave: { air: '#24232f', closed: 'rock', border: '#2b2a38', stain: '#343342', face: '#4a4860', lit: '#5d5a75', water: '#2a7f95', low: '#9a927f', floor: '#77718a', ledge: '#55506a', lowEdge: '#6f6a5c', shade: 'rgb(10 30 50 / 0.35)', dark: '25 35 40', speck: '#6f6a5c', tuft: '#5f5a72', wave: 'rgb(170 240 255 / 0.45)' },
};

const TILE = { min: 48, max: 72, across: 7 }; // a tile is a touch target
/** How large a tile is, CSS px, in a picture of this width (where the dragon stands, if it is seen at a slant). */
export const tileFor = (width) => Math.max(TILE.min, Math.min(TILE.max, Math.round(width / TILE.across)));

export const lookOf = (island) => THEMES[island.theme] ?? THEMES.island;

/** A steady pseudo-random 0..1 for a tile, so the level looks the same every time. */
export const speck = (x, y, n) => {
    const value = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
    return value - Math.floor(value);
};

export function ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}
