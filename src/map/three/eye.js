// Where the eye of the 3D map is and what lies around it. Pure. World: x east, y north, z up, in metres;
// bearing in degrees, 0 = looking north, 90 = looking east; pitch in degrees, 0 = straight down.
import { VIEW, isPhone, sizesOn } from './scale.js';

const rad = (degrees) => (degrees * Math.PI) / 180;

/** view: { x, y (what it looks at, on the ground), distance, pitch, bearing } -> { at: [x, y, z], up: [x, y, z], right: [x, y] } */
export function eyeOf({ x, y, distance, pitch, bearing }) {
    const p = rad(pitch), b = rad(bearing), flat = Math.sin(p) * distance;
    return {
        at: [x - Math.sin(b) * flat, y - Math.cos(b) * flat, Math.cos(p) * distance],
        up: [Math.sin(b) * Math.cos(p), Math.cos(b) * Math.cos(p), Math.sin(p)],
        right: [Math.cos(b), -Math.sin(b)]
    };
}

/** An upright picture is drawn at most this much taller when it is seen from above. */
const TALLER = 1.5;

/**
 * Where "up" goes for an upright picture, for one metre of its height: seen from above it is drawn taller, and from high above it
 * also leans back, away from the eye, so it never looks squashed. pitch as above, right: "to the right" for the eye. -> [x, y, z]
 */
export function uprightOf(pitch, [rx, ry]) {
    const taller = Math.min(TALLER, 1 / Math.sin(rad(Math.max(1, pitch)))), lean = Math.max(0, Math.asin(1 / TALLER) - rad(pitch));
    return [-ry * taller * Math.sin(lean), rx * taller * Math.sin(lean), taller * Math.cos(lean)];
}

/** From so high above a dragon is seen from the top; it stays so until the view is a little flatter again. */
const FROM_ABOVE = 34, FLAT_AGAIN = 39;
export const isFromAbove = (pitch, already = false) => pitch < (already ? FLAT_AGAIN : FROM_ABOVE);

/** So high the eye stays above a slope, over the trees that grow there. */
const CLEAR_M = 45;

/**
 * How high the eye of a view stands over hilly land: where a hill rises between it and the child, or behind the child, it goes
 * up with it. at(x, y): the height of the land. -> its height
 */
export function overLand(view, at) {
    const { at: [x, y, z] } = eyeOf(view), floor = at(view.x, view.y);
    let steepest = 0;
    for (let part = 0.125; part <= 1; part += 0.125) steepest = Math.max(steepest, (at(view.x + (x - view.x) * part, view.y + (y - view.y) * part) - floor) / part);
    return floor + Math.max(z, steepest + Math.min(z, CLEAR_M));
}

/** How many CSS pixels a metre is at this distance from the eye. */
export const pixelsPerMetre = (distance, angle, screenHeight) => screenHeight / 2 / Math.tan(rad(angle) / 2) / distance;

/**
 * How many real points high a dragon's picture is painted, so it stays sharp when the eye comes close. ratio: real points per point
 * of the page. A phone keeps to the small one: a dragon's film has eight pictures, and memory is short there. Pure.
 */
export function dragonPoints(width, height, ratio) {
    if (isPhone(width, height)) return DRAGON_POINTS.phone;
    const close = sizesOn(width, height).dragon * pixelsPerMetre(VIEW.nearest, VIEW.angle, height) * ratio;
    return Math.round(Math.min(DRAGON_POINTS.most, Math.max(DRAGON_POINTS.phone, close * NEARER_STILL)));
}
/** The painted sheets hold no more than the largest. */
const DRAGON_POINTS = { phone: 200, most: 320 };
/** Some dragons stand between the eye and the child. */
const NEARER_STILL = 1.4;

/** Between two angles by the short way round; share 0..1. */
export function turnTowards(from, to, share) {
    const way = ((((to - from) % 360) + 540) % 360) - 180;
    return from + way * share;
}

/** Which way a thing lies from the view: degrees, negative = to the left. Pure. */
export function sideways(view, x, y) {
    const bearing = (Math.atan2(x - view.x, y - view.y) * 180) / Math.PI;
    return ((((bearing - view.bearing) % 360) + 540) % 360) - 180;
}

/** Where the view looks first: at the nearest dragon, unless one is in sight already. dragons: [{ x, y, seen }]. -> a dragon or null. Pure. */
export function firstLook(view, dragons) {
    if (dragons.some((dragon) => dragon.seen)) return null;
    const away = (dragon) => Math.hypot(dragon.x - view.x, dragon.y - view.y);
    return dragons.reduce((nearest, dragon) => (nearest && away(nearest) <= away(dragon) ? nearest : dragon), null);
}

/** The nearest dragon out of sight on either side. dragons: [{ x, y, seen }]. -> { left, right }, each a dragon or null. Pure. */
export function outOfSight(view, dragons) {
    const nearest = { left: null, right: null };
    const away = { left: Infinity, right: Infinity };
    for (const dragon of dragons) {
        if (dragon.seen) continue;
        const side = sideways(view, dragon.x, dragon.y) < 0 ? 'left' : 'right', distance = Math.hypot(dragon.x - view.x, dragon.y - view.y);
        if (distance < away[side]) { away[side] = distance; nearest[side] = dragon; }
    }
    return nearest;
}
