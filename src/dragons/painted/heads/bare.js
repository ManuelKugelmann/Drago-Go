// Puts the pieces without horns (data/dragonBare.js, scripts/bare-heads.py) into a copy of a painting.
import { BARE } from '../../../data/dragonBare.js';

const SMOOTH = 'blur(9px)';
const SHEET_WIDE = 1344; // px of a sheet as it was painted, there the pieces have their places

/** kind: 'cells', 'turns' or 'rig'. image: the painting, 'cells' may be smaller than it was painted, pieces: the strip of the species. -> a canvas */
export function withBareHead(image, pieces, species, kind) {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    const ctx = canvas.getContext('2d'), scale = kind === 'cells' ? canvas.width / SHEET_WIDE : 1;
    ctx.drawImage(image, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    for (const [into, x, y, from, wide, tall] of BARE[species]) {
        if (into !== kind) continue;
        const [left, top, right, bottom] = [x, y, x + wide, y + tall].map((edge) => Math.round(edge * scale)); // whole pixels, else a seam shows
        ctx.clearRect(left, top, right - left, bottom - top);
        ctx.drawImage(pieces, from, 0, wide, tall, left, top, right - left, bottom - top);
    }
    return canvas;
}

/** The same for the heights of that painting (rig/relief.js): where the horns were, they are smoothed away. */
export function withBareHeights(heights, species, kind, size) {
    const canvas = document.createElement('canvas'), wide = heights.naturalWidth || heights.width, tall = heights.naturalHeight || heights.height;
    const spot = ([x, y]) => [(x * wide) / size[0], (y * tall) / size[1]];
    canvas.width = wide;
    canvas.height = tall;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(heights, 0, 0);
    for (const [into, , , , , , went] of BARE[species]) {
        if (into !== kind) continue;
        ctx.save();
        ctx.beginPath();
        for (const outline of went) outline.forEach((at, i) => ctx[i ? 'lineTo' : 'moveTo'](...spot(at)));
        ctx.clip();
        ctx.filter = SMOOTH;
        ctx.drawImage(heights, 0, 0);
        ctx.restore();
    }
    return canvas;
}
