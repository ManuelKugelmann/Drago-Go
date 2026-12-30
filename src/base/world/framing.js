// What of a cavern the window shows when the camera has come in: every place where a dragon lives, whatever the shape of the window. Pure.
import { extentsOf } from '../../dragons/extents.js';
import { placesIn } from './room.js';
import { PAINTED, PAINTED_WIDE, reach } from './spots.js';

const SIDE = 0.02, BESIDE = 0.075; // of the painting's width, free beside the outermost dragon, and from the middle of the outermost thing
const OVER = 0.05, UNDER = 0.3; // over the highest head, of the painting's height, for what it wishes for; under the lowest feet, of what the window shows, for the things that lie there in a row
const FOOT = 0.06; // and so much where every thing has a place of its own
const LEAST = 0.42, FREE = 0.0125, MOST = 1 - 2 * FREE; // so much of the painting's height is seen at least, and at most; its upper and lower edges stay so far out of sight

const CAUGHT = 0.6; // the first the child sees through the opening, as a share of the angle inside: the cavern then opens to all sides, and nothing beyond its painting is ever seen

/** The flight for a window of this shape (width / height). What stands `aside` need not be in sight at once: the child finds it when it looks round (looking.js); what stands `behind` everybody is in sight anyway. seen: how far the painter sees to one side, as a tangent. */
export function flightIn(world, aspect) {
    const { picture, flight } = world, stands = Object.values(world.stands ?? {}).filter(({ hangs, aside, behind }) => !hangs && !aside && !behind), under = stands.length ? FOOT : UNDER;
    const places = placesIn({ picture, homes: [...world.homes, ...(world.seen ?? [])] }), half = extentsOf(1, 'sit').long / 2 / PAINTED;
    const wide = Math.max(...places.map(({ x, tall }) => Math.abs(x - 0.5) + tall * half + SIDE), ...stands.map(({ x }) => Math.abs(x - 0.5) + BESIDE));
    const top = Math.min(...places.map(({ y, tall }) => y - tall)) - OVER, low = Math.max(...places.map(({ y }) => y), ...stands.map(({ y }) => y));
    const share = Math.min(MOST, Math.max(LEAST, (wide * 2 * PAINTED) / aspect, (low - top) / (1 - under)));
    const spare = share - (low - top) / (1 - under), middle = Math.min(1 - FREE - share / 2, Math.max(FREE + share / 2, top - spare / 2 + share / 2));
    // the painter looked straight ahead, the camera looks a little down: the angles from the horizon to the upper and to the lower edge of what it shows
    const { eye, horizon } = picture, far = eye[2] - flight.inside.target[2], [up, down] = [-1, 1].map((side) => Math.atan((horizon - middle - (side * share) / 2) * reach(picture)));
    const inside = { eye, target: [eye[0], eye[1] + Math.tan((up + down) / 2) * far, flight.inside.target[2]], fov: ((up - down) * 180) / Math.PI };
    return { ...flight, aspect, seen: (reach(picture) / 2) * (picture.wide ?? PAINTED_WIDE), inside, outside: { ...inside, fov: inside.fov * CAUGHT } };
}
