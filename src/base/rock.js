// The overview of the home as numbers: the whole rock with every opening in it on one screen, and how near the camera comes to one of them. Pure.
import { ROOMS } from '../data/base.js';
import { ENTRANCES } from '../data/entrances.js';
import { ROCKS } from '../data/rock.js';

const LOOSER = 1.35; // so much farther apart the openings may lie where the window has another shape than the rock
const LOW = 480; // px: a window lower than this has little room for the ledge
const LEDGE = { low: 66, high: 104 }, SKY = { low: 14, high: 52 }; // px that the ledge in front takes, and the sky with the way out
const MOST = 5; // nearer than this the painted opening is only a blur

const openingOf = (room) => ENTRANCES[room.door ?? room.id];

/**
 * width, height: of the window, px. -> { shape, unit: px per unit of the rock, front: height of the ledge, top: where the rock begins,
 *   doors: { [room id]: { x, y, width, height, ground } } }: the picture of every opening in px of the window, ground: y where one steps in.
 */
export function rockOn(width, height) {
    const low = height < LOW, front = low ? LEDGE.low : LEDGE.high, top = low ? SKY.low : SKY.high, high = height - front - top;
    const fits = Object.entries(ROCKS).map(([shape, rock]) => ({ shape, rock, unit: Math.min(width / rock.wide, high / rock.high) }));
    const { shape, rock, unit } = fits.reduce((best, one) => (one.unit > best.unit ? one : best));
    const across = Math.min(LOOSER, width / (rock.wide * unit)), down = Math.min(LOOSER, high / (rock.high * unit)), under = (high - rock.high * unit * down) / 2;
    const doors = Object.fromEntries(ROOMS.map((room) => {
        const [x, y, wide] = rock.sites[room.id], opening = openingOf(room), size = wide * unit, tall = (size * opening.high) / opening.wide;
        const ground = top + under + y * unit * down;
        return [room.id, { x: width / 2 + (x - rock.wide / 2) * unit * across - size / 2, y: ground - tall * opening.ground, width: size, height: tall, ground }];
    }));
    return { shape, unit, front, top, doors };
}

/** The outline of the hole in an opening, [x, y] in percent of its picture, and the box around it as shares of the picture. */
export function holeOf(room) {
    const { hole, ground } = openingOf(room), xs = hole.map(([x]) => x / 100), ys = hole.map(([, y]) => y / 100);
    const left = Math.min(...xs), top = Math.min(...ys);
    return { hole, ground, box: { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top } };
}
export const doorPicture = (room) => `base/door-${room.door ?? room.id}`;

/** The cavern whose opening is at a point of the window, or next to it (within `reach` px); null: only rock there. */
export function doorAt(doors, x, y, reach = 0) {
    let best = null, least = Infinity;
    for (const [id, box] of Object.entries(doors)) {
        const apart = Math.hypot(Math.max(box.x - x, 0, x - box.x - box.width), Math.max(box.y - y, 0, y - box.y - box.height));
        const middle = Math.hypot(x - box.x - box.width / 2, y - box.y - box.height / 2);
        if (apart <= reach && apart * 1000 + middle < least) { best = id; least = apart * 1000 + middle; }
    }
    return best;
}

// A camera is { x, y, zoom }: the point of the overview that is in the middle of the window, and how much larger it is seen.
export const wholeRock = (width, height) => ({ x: width / 2, y: height / 2, zoom: 1 });
/** So near that the hole of the opening fills the window. */
export function nearShot(room, box, width, height) {
    const { box: hole } = holeOf(room);
    return { x: box.x + box.width * (hole.left + hole.width / 2), y: box.y + box.height * (hole.top + hole.height / 2), zoom: Math.min(MOST, Math.max(width / (box.width * hole.width), height / (box.height * hole.height))) };
}
/** How the overview is moved for such a camera, as a CSS transform with the origin at 0 0. */
export const transformOf = ({ x, y, zoom }, width, height) => `translate3d(${width / 2 - x * zoom}px, ${height / 2 - y * zoom}px, 0) scale(${zoom})`;

/** t: 0 at `from` .. 1 at `to`. The size changes evenly, and the way goes straight on the screen while it does. */
export function cameraBetween(from, to, t) {
    if (t <= 0) return { ...from };
    if (t >= 1) return { ...to };
    const s = t * t * (3 - 2 * t), ratio = to.zoom / from.zoom;
    const way = Math.abs(ratio - 1) < 1e-6 ? s : (1 - ratio ** -s) / (1 - 1 / ratio);
    return { x: from.x + (to.x - from.x) * way, y: from.y + (to.y - from.y) * way, zoom: from.zoom * ratio ** s };
}
