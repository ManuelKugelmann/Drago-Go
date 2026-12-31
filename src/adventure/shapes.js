// The simple shapes and the colours of stone and embers that the things of a place are drawn with where no picture has loaded.
import { ellipse } from './look.js';

export const STONE = '#a9a79c';
export const STONE_LIT = '#c9c7bb';
export const STONE_DARK = '#8d8b80';
export const EMBER = { rim: '#c2581c', glow: '#ff9a3c', heart: '#ffe3a8' }; // an ember crystal: the warm light of the dragons' magic (as the egg's crystal, src/hatch/shell.js)
export const INK = '#4a3a2a';

export function box(ctx, x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
}
/** What stands on a tile throws this on its ground. px, py: the tile's corner; T: its size; dark: its colour in that land (look.js). */
export const shadow = (ctx, px, py, T, wide = 0.36, dark = '40 60 40') => ellipse(ctx, px + T / 2, py + T * 0.86, T * wide, T * 0.11, `rgb(${dark} / 0.26)`);
