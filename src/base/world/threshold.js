// The cave's own floor between the child and a painted world: rock that goes down under the painting's ground.
import { bare, canvasOf, fade } from './surround.js';

const WIDE = 18, STONES = 3.4; // world units: how wide the floor is, and how much of it one picture of the rock covers
const LIES = 0.02, DIVES = 0.9, SINKS = 0.7; // how high it lies; over how long a piece it goes down at its end, and how far: the painting's ground is not flat, and the stones would show in its hollows
const SHADE = [[0, 'rgb(20 13 14 / 0)'], [0.45, 'rgb(20 13 14 / 0.35)'], [1, 'rgb(20 13 14 / 0.8)']]; // light falls in from outside

/** rock: its picture, may be missing. from, to: z of the far edge and of the child. */
export function threshold(stage, rock, from, to) {
    const deep = to - from, picture = bare(canvasOf(WIDE, deep), rock, STONES), half = WIDE / 2, bend = from + DIVES;
    fade(picture.getContext('2d'), [0, 0, 0, deep], SHADE);
    const piece = (name, near, far, part) => stage.panel(name, [near, far].flatMap(([y, z]) => [[-half, y, z], [half, y, z]]), picture, part);
    piece('threshold', [LIES, to], [LIES, bend], [0, DIVES / deep, 1, 1]);
    piece('threshold-end', [LIES, bend], [-SINKS, from], [0, 0, 1, DIVES / deep]);
}
