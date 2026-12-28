// Whether all of a dragon goes into a square picture is found by a look at it in small: tails, fins and wings differ from one to the next.
import { besideIn } from './headroom.js';
import { roomAround } from './room.js';

const TRIAL = 64, REACH = 1.2, SPARE = 0.025; // px it is tall in the small picture; how far that reaches round its feet, and how much farther a thin tip goes than is seen in there, heights
let trial = null; // shared by all

/** make: (height) -> its figure, frames: of motion.js, height: px it would be tall, room: [px from its feet to the left and the right edge, to the upper one]. -> { figure, size: how much smaller it is, aside: px it stands beside the middle } */
export function besideFitted(make, frames, height, room) {
    const side = Math.ceil(2 * REACH * TRIAL), feet = [side / 2, side * 0.75], small = make(TRIAL);
    trial ??= Object.assign(document.createElement('canvas'), { width: side, height: side }).getContext('2d', { willReadFrequently: true });
    trial.clearRect(0, 0, side, side);
    for (const frame of frames) small(trial, frame, ...feet, { shadowed: false });
    const { left, right, up } = roomAround(trial.getImageData(0, 0, side, side).data, side, side, feet), { size, aside } = besideIn([left, right, up].map((far) => far / TRIAL + SPARE), room.map((far) => far / height));
    return { figure: make(height * size), size, aside: aside * height };
}
