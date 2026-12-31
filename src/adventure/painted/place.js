// A place of the adventure as a painted landscape (data/landscapes.js): where its squares lie in the room, how it hangs in a window, where a
// point of it is seen, and what a tap means. Pure. The camera that is moved over the painting is the one of kit/pan.js.
import { farAt, placeOf } from '../../kit/net.js';
import { eyeOn, within } from '../../kit/pan.js';
import { hangsAtDragon } from '../bubble.js';

const CELL = { px: 50, least: 42, most: 76, window: 390 * 780 }; // how wide a square is with the camera farthest away: px in a window of that many px², and its bounds
export const RESTS = 1.15; // so much nearer the camera rests: a phone shows a third of the painting's width and most of its height, with a square about 58 px wide
const ABOVE = 5.8, BELOW = 1.9, SIDES = 2.6; // metres of the painting at its edges that are not seen while one plays: there it ends in nothing. Not shares: a tall painting hides no more
const FINGER = 48, NEAR = 6; // px a thing is wide and high for a finger at least; px beside it that still count
const REACH = 1.4; // squares: a tap farther from every square than this means none

/** width, height: of the window, px. -> how the painting hangs there (kit/pan.js) */
export function placeOn({ unit: size, away, cell }, width, height) {
    const sides = SIDES, above = ABOVE, below = BELOW;
    const wished = Math.min(CELL.most, Math.max(CELL.least, CELL.px * Math.sqrt((width * height) / CELL.window)));
    return { unit: Math.max(wished / cell, width / (size[0] - 2 * sides), height / (size[1] - above - below)), middle: [width / 2, height / 2], size, away, sides, above, below };
}

/** Where the ground is at a place of the level, metres. x, y: squares, whole numbers are their middles; between two it goes straight from one to the other. null where nobody stands. */
export function groundAt({ spots }, x, y) {
    const column = Math.floor(x), row = Math.floor(y), s = x - column, t = y - row;
    const corners = [[column, row, (1 - s) * (1 - t)], [column + 1, row, s * (1 - t)], [column, row + 1, (1 - s) * t], [column + 1, row + 1, s * t]]
        .map(([c, r, share]) => [spots[r]?.[c] ?? null, share]).filter(([spot, share]) => spot && share > 1e-9);
    const whole = corners.reduce((sum, [, share]) => sum + share, 0);
    return whole ? [0, 1, 2].map((i) => corners.reduce((sum, [spot, share]) => sum + spot[i] * share, 0) / whole) : null;
}

/** Where a point of the room is in the picture at rest (px, what a camera of kit/pan.js is aimed at), and how many px a metre has there: [x, y, px]. */
export function atRest({ unit, middle, away }, [x, y, z]) {
    const share = (unit * away) / (away - z);
    return [middle[0] + x * share, middle[1] - y * share, share];
}

/** Where a point of the room is seen in a window so wide through which an eye looks (eyeOn in kit/pan.js): { x, y: px, unit: px a metre has there }. */
export function through({ eye: [ex, ey, ez], window: { left, right, top } }, width, [x, y, z]) {
    const px = width / (right - left), near = ez / (ez - z);
    return { x: (ex + (x - ex) * near - left) * px, y: (top - ey - (y - ey) * near) * px, unit: px * near };
}
/** The same for this camera, with the eye moved aside. */
export const seenAt = (seen, camera, aside, width, height, point) => through(eyeOn(seen, camera, aside, width, height), width, point);

/** Where a point of the room is in the painting: [across, down], shares of it from its upper left corner. */
export const inPainting = ({ unit, away }, [x, y, z]) => [0.5 + (x * away) / (away - z) / unit[0], 0.5 - (y * away) / (away - z) / unit[1]];

/** From how high the eye looks down on the ground at a spot, radians: 0 along it, a right angle from straight above. */
export function seenFrom({ away, up }, [x, y, z]) {
    const down = [x, y, z - away].reduce((sum, one, i) => sum - one * up[i], 0);
    return Math.asin(down / Math.hypot(x, y, z - away));
}

/** Rows lie closer in the painting than columns, seen at a slant: how many times closer, over all squares that have a neighbour. */
export function rowsCloser(place) {
    const at = (column, row) => { const spot = place.spots[row]?.[column]; return spot ? inPainting(place, spot).map((share, i) => share * place.unit[i]) : null; };
    const apart = [[1, 0, 0], [0, 1, 1]].map(([aside, down, axis]) => {
        const all = place.spots.flatMap((row, r) => row.map((_, c) => { const here = at(c, r), next = at(c + aside, r + down); return here && next ? Math.abs(next[axis] - here[axis]) : null; })).filter((one) => one !== null);
        return all.reduce((sum, one) => sum + one, 0) / (all.length || 1);
    });
    return apart[1] ? apart[0] / apart[1] : 1;
}

const WORDS = { from: 0.8, lines: 116 }; // share of the window's height; px
/** How far from the top of the window (px) the middle of its free part is: under the name (its lower edge, px), over the words, whose room never changes with what they say. */
export const freeMiddle = (top, width, height) => (top + (hangsAtDragon(width, height) ? height : height * WORDS.from)) / 2;
/** Where the words begin, px from the top of the window: upright, two lines of them have room under that; where they hang at the dragon, the window is free down to its edge. */
export const wordsFrom = (width, height) => (hangsAtDragon(width, height) ? height : Math.min(height * WORDS.from, height > width ? height - WORDS.lines : Infinity));
export const NEARER = 1.5; // so near the camera comes to who stands in the lowest rows, so that the words do not cover them

/**
 * Where the camera is when a place opens, before it comes down to the dragon: at the top of the painting and as far away as it goes, where that is
 * brightest, but no more than so many windows aside from where it will rest. Of two as bright the nearer. tones: the painting made small, four bytes a point; [wide, high]: its size.
 */
const OPENS = { rows: 0.22, aside: 1.3, steps: 8, far: 14 }; // the share of the painting's height that is looked at; windows; so many looks to each side; how much less bright counts what is a window away
export function opensAt(seen, tones, [wide, high], rest, width, height) {
    const top = (x) => within(seen, { x, y: -Infinity, zoom: 1 }, width, height), middle = top(rest.x).x, half = width / 2 / (seen.size[0] * seen.unit);
    let best = null, most = -Infinity;
    for (let n = -OPENS.steps; n <= OPENS.steps; n++) {
        const camera = top(middle + (n / OPENS.steps) * OPENS.aside * width), at = 0.5 + (camera.x - seen.middle[0]) / (seen.size[0] * seen.unit);
        let sum = 0, count = 0;
        for (let y = 0; y < high * OPENS.rows; y++) for (let x = Math.max(0, Math.floor((at - half) * wide)); x < Math.min(wide, (at + half) * wide); x++) {
            const from = (y * wide + x) * 4;
            sum += 0.2126 * tones[from] + 0.7152 * tones[from + 1] + 0.0722 * tones[from + 2];
            count += 1;
        }
        const bright = sum / Math.max(1, count) - (OPENS.far * Math.abs(camera.x - middle)) / width;
        if (bright > most + 1e-6) [best, most] = [camera, bright];
    }
    return best;
}

const BODY = 0.45; // squares over its feet: what the camera keeps in the middle
const BESIDE = { columns: 2, room: 0.45 }; // so many columns to each side of it are in sight, and so much of a square beyond their middles: half a thing

/**
 * How near the camera rests on somebody at x, y (squares, also between two): RESTS, or as much farther off as it takes for the columns beside
 * it to be in sight in a window so wide (px). Where the land is near, columns lie wider apart in the picture. Never farther off than the whole painting.
 */
export function restsOver(place, seen, x, y, width) {
    const here = groundAt(place, x, y);
    if (!here) return RESTS;
    const [from] = atRest(seen, here), most = Math.max(...[-1, 1].map((side) => {
        const next = groundAt(place, x + side, y), far = groundAt(place, x + side * BESIDE.columns, y) ?? (next && here.map((part, i) => part + (next[i] - part) * BESIDE.columns));
        if (!far) return 0;
        const [at, , px] = atRest(seen, far);
        return Math.abs(at - from) + BESIDE.room * place.cell * px;
    }));
    return Math.max(1, Math.min(RESTS, most ? width / 2 / most : RESTS));
}

/**
 * The camera that rests on somebody who stands at `foot` (metres), so near: its body is in the middle of the window, `free` px from its top, as far as the painting allows.
 * higher: so many squares above it the camera looks instead.
 */
export function cameraOver(place, seen, foot, free, zoom, width, height, higher = 0) {
    const metres = (BODY + higher) * place.cell, [x, y] = atRest(seen, foot.map((part, i) => part + place.up[i] * metres));
    return within(seen, { x, y: y - (free - height / 2) / zoom, zoom }, width, height);
}

const FEET = 16; // px between the feet of who stands over the words and the words

/**
 * The camera, so much nearer and lower that who stands at `foot` (metres) is seen over the words, as far as the painting and the hand's reach allow.
 * words: { left, right, top } where they lie in the window, px; wide: metres the one who stands there is wide. At a cave's gate in the lowest row the
 * camera stops at the painting's lower edge, with the dragon behind the story's last words; nearer, that edge lies lower in the window. Words that lie
 * beside the one who stands there move nothing. most: nearer it does not come for that.
 */
export function aboveWords(seen, camera, foot, words, wide, width, height, most = Infinity) {
    const [x, y, px] = atRest(seen, foot), line = words.top - FEET, lowest = seen.middle[1] + (seen.size[1] / 2 - seen.below) * seen.unit;
    const at = width / 2 + (x - camera.x) * camera.zoom, half = (wide / 2) * px * camera.zoom;
    if (at + half < words.left || at - half > words.right || height / 2 + (y - camera.y) * camera.zoom <= line) return camera;
    const nearer = within(seen, { ...camera, zoom: Math.max(camera.zoom, Math.min(most, lowest > y ? (height - line) / (lowest - y) : camera.zoom)) }, width, height);
    return within(seen, { ...nearer, y: Math.max(nearer.y, y - (line - height / 2) / nearer.zoom) }, width, height);
}

const LOOKS_UP = { sky: 1 / 3, shrine: 0.7, feet: 1.25 }; // at the end of the story: so far down the window the sky reaches at least, and there the shrine stands, shares of the window from its top; so many squares under the shrine the dragon's feet are, which the words do not cover

/**
 * The camera at the end of the story, when all look up after Funkel: the shrine (metres) in the lower third of the window, what stands behind it
 * above it, and the sky (place.sky: where it ends) over the upper third at least. near: as near as the camera was; it goes back only as far as
 * the sky needs, and up to the very top of the painting; where it cannot go back farther, the shrine stands lower for the sky. under: where the words begin, px from the top of the window; the dragon beside the
 * shrine stays above them. -> null where the place has no sky.
 */
export function cameraUp(place, seen, shrine, near, width, height, under = height) {
    if (!place.sky) return null;
    const [, sky] = atRest(seen, [0, place.unit[1] * (0.5 - place.sky), 0]), [x, stands, px] = atRest(seen, shrine), feet = LOOKS_UP.feet * place.cell * px;
    const room = Math.min((LOOKS_UP.shrine * height - LOOKS_UP.sky * height) / Math.max(1e-6, stands - sky), (under - LOOKS_UP.sky * height) / Math.max(1e-6, stands - sky + feet));
    const zoom = Math.max(1, Math.min(near, room)), down = Math.min(Math.max(LOOKS_UP.shrine * height, LOOKS_UP.sky * height + (stands - sky) * zoom), under - feet * zoom);
    return within({ ...seen, above: 0 }, { x, y: stands - (down - height / 2) / zoom, zoom }, width, height);
}

/** Whether the painting shows open sky at a spot (shares of it from its upper left corner): there its relief is as far away as it ever is. farthest: the largest of net.far. */
export const openSky = (net, farthest, u, v) => u >= 0 && u <= 1 && v >= 0 && v <= 1 && farAt(net, u, v) > farthest * 0.995;

const FLIES = { tries: [1, -1, 1.5, -1.5, 0.6, -0.6, 2, -2, 2.5, -2.5, 0.25, -0.25], room: 0.55, edge: 0.6 }; // where Funkel may end, times its usual way aside; squares of open sky around it, and to the window's sides

/**
 * How many times as far aside as usual Funkel flies at the end of the story, so that it ends in open sky with room around it: to the right as
 * always if the sky is open there, else the same way to the left, else the nearest free spot at that height. open(x, y): is the sky open at a
 * point of the window? x: where its seat is; reach: px its usual way aside; y: how high it ends; square: px. -> 1 where nothing is free.
 */
export function fliesAside(open, x, reach, y, square, width) {
    const room = FLIES.room * square, around = [[0, 0], ...Array.from({ length: 8 }, (_, n) => [Math.cos((n * Math.PI) / 4) * room, Math.sin((n * Math.PI) / 4) * room])];
    const free = (times) => x + reach * times > FLIES.edge * square && x + reach * times < width - FLIES.edge * square && around.every(([dx, dy]) => open(x + reach * times + dx, y + dy));
    return FLIES.tries.find(free) ?? 1;
}

/** Where a spot of the painting (shares) is in the window (px), seen by this camera at rest: the other way round of inWindow. */
export const fromPainting = ({ unit, middle, size }, { x, y, zoom }, u, v, width, height) => [width / 2 + ((u - 0.5) * size[0] * unit + middle[0] - x) * zoom, height / 2 + ((v - 0.5) * size[1] * unit + middle[1] - y) * zoom];

/**
 * Which spot of the painting (shares) is seen at a point of the window (px) while the eye has gone aside ([right, up], as for seenAt): what is far
 * away slides under the finger then. farOf(u, v): how far away the painting is at a spot (kit/net.js farAt).
 */
export function spotSeen(seen, camera, aside, px, py, width, height, farOf) {
    const [flat, level] = inWindow(seen, camera, px, py, width, height), [wide, high] = seen.size;
    let u = flat, v = level;
    for (let round = 0; round < 2; round++) {
        const slid = 1 - seen.away / farOf(u, v);
        [u, v] = [flat - (aside[0] * slid) / wide, level + (aside[1] * slid) / high];
    }
    return [u, v];
}

/** Which spot of the painting (shares) is seen at a point of the window (px) by this camera. */
export function inWindow({ unit, middle, size }, { x, y, zoom }, px, py, width, height) {
    return [0.5 + (x + (px - width / 2) / zoom - middle[0]) / unit / size[0], 0.5 + (y + (py - height / 2) / zoom - middle[1]) / unit / size[1]];
}

/**
 * What a tap at x, y means. things: [{ tile, left, top, right, bottom }] what can be tapped, as seen, px; squares: [{ tile, x, y, unit: px a square is wide there }].
 * flatter: so much more a px up or down counts than one to the side when the nearest square is looked for (rowsCloser).
 * -> the tile of the thing whose picture is hit or nearly hit (each counts as at least a finger wide and high; of several the one whose middle is nearest),
 *    else the tile of the nearest square that is no more than reach squares away, else null.
 */
export function tapOn(things, squares, x, y, flatter = 1, reach = REACH) {
    let best = null, least = Infinity;
    for (const { tile, left, top, right, bottom } of things) {
        const beside = Math.max(0, (FINGER - (right - left)) / 2) + NEAR, over = Math.max(0, (FINGER - (bottom - top)) / 2) + NEAR;
        if (x < left - beside || x > right + beside || y < top - over || y > bottom + over) continue;
        const apart = Math.hypot(x - (left + right) / 2, y - (top + bottom) / 2);
        if (apart < least) [best, least] = [tile, apart];
    }
    if (best) return best;
    for (const { tile, x: sx, y: sy, unit } of squares) {
        const apart = Math.hypot(x - sx, (y - sy) * flatter) / unit;
        if (apart < least && apart <= reach) [best, least] = [tile, apart];
    }
    return best;
}

const CLOSE = 0.75; // squares from its middle a square means itself, whatever is painted there: the point between four squares of a way is 0.71 away

/**
 * What a tap means where the scenery answers too: a thing first, then a square the tap is close to, then what there is to discover at that spot
 * (sight(): looked up only then; null: nothing), then the squares as tapOn has them. -> { tile } or { sight }, { tile: null } where nothing is meant.
 */
export function meantAt(things, squares, x, y, flatter, sight) {
    const close = tapOn(things, squares, x, y, flatter, CLOSE);
    if (close) return { tile: close };
    const found = sight();
    return found ? { sight: found } : { tile: tapOn(things, squares, x, y, flatter) };
}

/** The corners of something that lies on the ground at `at`, so many metres wide and deep: positions and uvs for two triangles, its picture seen from above with the far side on top. */
export function lyingAt(at, up, wide, deep = wide) {
    const away = [0, up[2], -up[1]], CORNERS = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]; // level with the ground, away from the eye
    return {
        positions: CORNERS.flatMap(([right, down]) => [at[0] + (right - 0.5) * wide, at[1] + (0.5 - down) * deep * away[1], at[2] + (0.5 - down) * deep * away[2]]),
        uvs: CORNERS.flat(),
    };
}

/**
 * What lies across water or a gap at a square (a bridge, a way made by a dragon's power), `reach` squares long and wide: from the ground before it over its own
 * place to the ground behind it, also where one bank lies lower than the other. Across is the way on which both neighbours have ground; without such a way it lies level.
 * -> positions and uvs for stage.mesh: four pieces, its picture seen from above with the far side on top. lift: metres over the ground.
 */
export function crossingAt({ spots, cell, up }, x, y, reach = 1, lift = 0) {
    const at = (column, row) => spots[row]?.[column] ?? null, here = at(x, y), away = [0, up[2], -up[1]], half = (cell / 2) * reach;
    const [west, east, far, near] = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)], down = Boolean(far && near), along = Boolean(west && east);
    // ground on all four sides: then it leads to the one that nothing else leads to, as an islet with a chest
    const alone = (column, row) => [at(column - 1, row), at(column + 1, row), at(column, row - 1), at(column, row + 1)].filter(Boolean).length < 2;
    const way = down && !(along && (alone(x - 1, y) || alone(x + 1, y))) ? 'down' : along ? 'along' : null;
    const towards = (next) => next.map((part, i) => ((part - here[i]) / 2) * reach); // to the middle between the two, and as much further as it reaches
    const step = (i, j) => { // i: -1 west .. 1 east; j: -1 far .. 1 near
        const aside = way === 'along' && i ? towards(i < 0 ? west : east) : [i * half, 0, 0], on = way === 'down' && j ? towards(j < 0 ? far : near) : away.map((part) => -j * half * part);
        return here.map((part, n) => part + aside[n] + on[n] + up[n] * lift);
    };
    const positions = [], uvs = [];
    for (const j of [-1, 0]) for (const i of [-1, 0]) for (const [right, low] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) {
        positions.push(...step(i + right, j + low));
        uvs.push((i + right + 1) / 2, (j + low + 1) / 2);
    }
    return { positions, uvs };
}

const GAP = { rise: 0.8, step: 0.1 }; // metres: where the land beside a spot is so much higher or lower, the gap it lies in ends; how finely that is looked for

/**
 * How wide the gap is in which a spot lies: from it to the left and to the right in the painting, as far as the land stays at its height.
 * net: the painting's relief (kit/net.js); at: the spot, metres; most: metres, farther it is not looked. -> metres
 */
export function gapAt(place, net, at, most) {
    const [across, down] = inPainting(place, at), step = GAP.step / place.unit[0];
    const reach = (side) => {
        for (let n = 1; n * GAP.step <= most / 2; n++) {
            const u = across + side * n * step, point = placeOf(place, u, down, farAt(net, u, down));
            if (Math.abs(point.reduce((sum, part, i) => sum + (part - at[i]) * place.up[i], 0)) > GAP.rise) return Math.min(most / 2, Math.abs(point[0] - at[0]));
        }
        return most / 2;
    };
    return reach(-1) + reach(1);
}
