// Puts the pieces without horns (data/dragonBare.js, scripts/bare-heads.py) into a copy of a painting.
import { BARE } from '../../../data/dragonBare.js';

const SMOOTH = 'blur(9px)';
const SHEET_WIDE = 1344; // px of a sheet as it was painted, there the pieces have their places
const CELL = 320, ROUND = 5; // px of a cell of the turned views, and so much round an outline goes with it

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

/** The same for the large head that looks at the child (ahead.js), with the pieces for the view from the front. piece: [left, top, side] of that view the picture shows */
export function withBareAhead(image, pieces, species, [left, top, side]) {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    const ctx = canvas.getContext('2d'), scale = canvas.width / (side * CELL);
    ctx.drawImage(image, 0, 0);
    ctx.scale(scale, scale);
    ctx.translate(-left * CELL, -top * CELL);
    ctx.imageSmoothingQuality = 'high';
    ctx.lineWidth = 2 * ROUND;
    ctx.lineJoin = 'round';
    for (const [into, x, y, from, wide, tall, went] of BARE[species]) {
        if (into !== 'turns' || x >= CELL) continue;
        const patch = document.createElement('canvas'), within = patch.getContext('2d');
        [patch.width, patch.height] = [canvas.width, canvas.height];
        within.setTransform(ctx.getTransform());
        Object.assign(within, { lineWidth: 2 * ROUND, lineJoin: 'round' });
        const hole = new Path2D();
        for (const outline of went) { outline.forEach(([px, py], i) => hole[i ? 'lineTo' : 'moveTo'](px, py)); hole.closePath(); }
        within.fill(hole);
        within.stroke(hole);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.drawImage(patch, 0, 0);
        ctx.restore();
        within.globalCompositeOperation = 'source-in';
        within.imageSmoothingQuality = 'high';
        within.drawImage(pieces, from, 0, wide, tall, x, y, wide, tall);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(patch, 0, 0);
        ctx.restore();
    }
    return canvas;
}

/** The same for the heights of that painting (rig/relief.js): where the horns were, they are smoothed away. piece: for the head that looks at the child, as in withBareAhead */
export function withBareHeights(heights, species, kind, size, piece = null) {
    const canvas = document.createElement('canvas'), wide = heights.naturalWidth || heights.width, tall = heights.naturalHeight || heights.height, of = piece ? 'turns' : kind, unit = piece ? wide / (piece[2] * CELL) : 0;
    const spot = ([x, y]) => (piece ? [(x - piece[0] * CELL) * unit, (y - piece[1] * CELL) * unit] : [(x * wide) / size[0], (y * tall) / size[1]]);
    canvas.width = wide;
    canvas.height = tall;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(heights, 0, 0);
    for (const [into, px, , , , , went] of BARE[species]) {
        if (into !== of || (piece && px >= CELL)) continue;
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
