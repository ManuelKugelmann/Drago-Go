// The pictures of public/art/ the building site is made of. Everything here is painted into the still layers of backdrop.js,
// once; where a picture is missing, the plain colours of themes.js stay.
import { artPath } from '../../art.js';

const pictures = new Map();
/** A picture of public/art/; `ready` is called when it is there. Until then, or without it: null. */
export function picture(name, ready) {
    let image = pictures.get(name);
    if (!image) {
        image = new Image();
        image.src = artPath(name);
        pictures.set(name, image);
    }
    if (image.complete && image.naturalWidth) return image;
    if (ready) image.addEventListener('load', ready, { once: true });
    return null;
}

/** Whether every picture that was asked for has come, or will not come. */
export const allThere = () => [...pictures.values()].every((image) => image.complete);

/** Lays a painted ground over what the current path has just been filled with: the colours stay, its strokes come. size: px one piece covers. light: 'overlay' for stronger strokes. */
export function grain(ctx, name, size, ready, light = 'soft-light') {
    const image = picture(name, ready);
    if (!image) return;
    const pattern = ctx.createPattern(image, 'repeat');
    pattern.setTransform(new DOMMatrix().scale(size / image.naturalWidth));
    ctx.save();
    ctx.globalCompositeOperation = light;
    ctx.fillStyle = pattern;
    ctx.fill();
    ctx.restore();
}

/** A painted board (public/art/kit/) stretched over a box: its corners keep their shape. rim: px of the picture, wide: px it takes here. */
export function boardOver(ctx, image, rim, wide, [x, y, w, h]) {
    const full = image.naturalWidth, tall = image.naturalHeight, across = [[0, rim, x, wide], [rim, full - 2 * rim, x + wide, w - 2 * wide], [full - rim, rim, x + w - wide, wide]];
    const down = [[0, rim, y, wide], [rim, tall - 2 * rim, y + wide, h - 2 * wide], [tall - rim, rim, y + h - wide, wide]];
    for (const [sx, sw, dx, dw] of across) for (const [sy, sh, dy, dh] of down) ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
}

/** The painting of the far land over the whole width; its horizon (share of its height) comes to lie at y. -> whether it is there */
export function farLand(ctx, { art, horizon }, { left, wide, y }, ready) {
    const image = picture(art, ready);
    if (!image) return false;
    const scale = Math.max(wide / image.naturalWidth, y / (horizon * image.naturalHeight)), width = image.naturalWidth * scale;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, left + (wide - width) / 2, y - horizon * image.naturalHeight * scale, width, image.naturalHeight * scale);
    return true;
}
