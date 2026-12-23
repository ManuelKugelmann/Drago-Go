// The cave's own floor between the child and a painted world: rock that ends in rounded stones where the painting's ground begins.
import { bare, canvasOf, fade, foot } from './surround.js';

const WIDE = 18, STONES = 3.4; // world units: how wide the floor is, and how much of it one picture of the rock covers
const EDGE = 0.5; // the stones end this much behind the far edge of the picture
const SHADE = [[0, 'rgb(20 13 14 / 0)'], [0.45, 'rgb(20 13 14 / 0.35)'], [1, 'rgb(20 13 14 / 0.8)']]; // light falls in from outside

/** rock: its picture, may be missing. from, to: z of the far edge and of the child. */
export function threshold(stage, rock, from, to) {
    const deep = to - from, picture = bare(canvasOf(WIDE, deep), rock, STONES), ctx = picture.getContext('2d');
    fade(ctx, [0, 0, 0, deep], SHADE);
    ctx.setTransform(1, 0, 0, -1, 0, picture.height); // its rounded end lies at the back
    foot(ctx, deep - EDGE, WIDE);
    ctx.resetTransform();
    const half = WIDE / 2;
    stage.panel('threshold', [[-half, 0.02, to], [half, 0.02, to], [-half, 0.02, from], [half, 0.02, from]], picture);
}
