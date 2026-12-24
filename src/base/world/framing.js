// What of a cavern the window shows when the camera has come in: every place where a dragon lives, whatever the shape of the window. Pure.
import { extentsOf } from '../../dragons/extents.js';
import { placesIn } from './room.js';
import { PAINTED, reach } from './spots.js';

const SIDE = 0.012; // of the painting's width, free beside the outermost dragon
const OVER = 0.05, UNDER = 0.3; // over the highest head, of the painting's height, for what it wishes for; under the lowest feet, of what the window shows, for the things that stand there
const LEAST = 0.42, MOST = 0.975; // so much of the painting's height is seen at least, and at most: not its edges

/** The flight for a window of this shape (width / height). */
export function flightIn(world, aspect) {
    const { picture, flight } = world, places = placesIn(world), half = extentsOf(1, 'sit').long / 2 / PAINTED;
    const wide = Math.max(...places.map(({ x, tall }) => Math.abs(x - 0.5) + tall * half)) + SIDE;
    const top = Math.min(...places.map(({ y, tall }) => y - tall)) - OVER, low = Math.max(...places.map(({ y }) => y));
    const share = Math.min(MOST, Math.max(LEAST, (wide * 2 * PAINTED) / aspect, (low - top) / (1 - UNDER)));
    const spare = share - (low - top) / (1 - UNDER), middle = Math.min(1 - share / 2, Math.max(share / 2, top - spare / 2 + share / 2));
    const { eye, horizon } = picture, far = eye[2] - flight.inside.target[2];
    return { ...flight, inside: { eye, target: [eye[0], eye[1] - (middle - horizon) * reach(picture) * far, flight.inside.target[2]], fov: (Math.atan((share * reach(picture)) / 2) * 360) / Math.PI } };
}
