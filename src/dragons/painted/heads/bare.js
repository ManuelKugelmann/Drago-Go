// Puts the pieces without horns (data/dragonBare.js, scripts/bare-heads.py) into a copy of a painting.
import { BARE } from '../../../data/dragonBare.js';

const SMOOTH = 'blur(9px)';

/** kind: 'cells', 'turns' or 'rig'. image: the painting, pieces: the strip of the species. -> a canvas */
export function withBareHead(image, pieces, species, kind) {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    for (const [into, x, y, from, wide, tall] of BARE[species]) {
        if (into !== kind) continue;
        ctx.clearRect(x, y, wide, tall);
        ctx.drawImage(pieces, from, 0, wide, tall, x, y, wide, tall);
    }
    return canvas;
}

/** The same for the heights of that painting (rig/relief.js): where the horns were, they are smoothed away. */
export function withBareHeights(heights, species, kind, size) {
    const canvas = document.createElement('canvas'), wide = heights.naturalWidth || heights.width, tall = heights.naturalHeight || heights.height, sx = wide / size[0], sy = tall / size[1];
    canvas.width = wide;
    canvas.height = tall;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(heights, 0, 0);
    for (const [into, , , , , , went] of BARE[species]) {
        if (into !== kind) continue;
        ctx.save();
        ctx.beginPath();
        for (const outline of went) outline.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * sx, y * sy));
        ctx.clip();
        ctx.filter = SMOOTH;
        ctx.drawImage(heights, 0, 0);
        ctx.restore();
    }
    return canvas;
}
