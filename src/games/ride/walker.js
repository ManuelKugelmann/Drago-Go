// The dragon on its feet, for the climbs: one round of its steps painted ready (dragonStripSteps), so that in the ride it
// costs one small picture. It is the same dragon at the same size as the one that slides (src/dragons/slider.js).
import { dragonStripSteps } from '../../dragons/canvas.js';

const FRAMES = 8;
const STAND = 0.8, FLOOR = 0.86; // SQUARE in src/dragons/painted/canvas.js: how much of a frame a grown dragon fills, and where its feet stand in it

/**
 * tall: how tall a grown dragon would stand, in units of the ctx it is drawn on. ratio: px per unit. place: whose colours it has on its shaded side (dragonStripSteps).
 * -> { next(): paints one more picture and tells whether there are more, for once per frame; ready: all are there;
 * stride: units one round of its steps takes it ahead; draw(ctx, round): round 0..1 of its steps; it looks right, its feet stand on 0, 0 }
 */
export function createWalker(friend, tall, ratio, place) {
    const size = tall / STAND;
    const strip = dragonStripSteps(friend, size, { action: 'walk', frames: FRAMES, mood: 'happy', shadow: false, growth: friend.growth, larger: ratio / (window.devicePixelRatio || 1), place });
    const walker = {
        ready: false,
        get stride() { return strip.stride * size; }, // of the dragon as it is painted: its 3D form, which may come after the walker was made, takes other steps than its painting
        next() {
            if (!walker.ready) walker.ready = !strip.next();
            return !walker.ready;
        },
        draw(ctx, round) {
            const wide = strip.canvas.width / FRAMES, frame = Math.min(FRAMES - 1, Math.floor(round * FRAMES));
            ctx.drawImage(strip.canvas, frame * wide, 0, wide, strip.canvas.height, -size / 2, -size * FLOOR, size, size);
        },
    };
    return walker;
}
