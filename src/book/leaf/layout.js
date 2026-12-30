// Where everything lies on an illuminated page: the picture of the land in its frame, the dragons in it, the writing, the ways, the vines. Pure.
import { SPECIES } from '../../data/dragons.js';
import { waysOf } from '../land.js';

const FOOT = 72, WAY_OUT = { right: 62, bottom: 66 }; // px: of the ways at the lower edge
const UPRIGHT = 768 / 1344, LARGEST = 300, WRITTEN = { plain: 146, large: 190 }; // px; the last: what the words take of a wide window at the most
const SMALL = { side: 17, column: 200, text: 114, tag: 20, title: 22, head: 60, low: 0 }, FULL = { side: 27, column: 250, text: 158, tag: 26, title: 30, head: 64, low: 16 }; // tag: height of a name; head: of the vines at the upper edge; low: under the ways, for the number of the page and the corner that turns it
const LETTER = 0.64; // of the size of the writing: how wide a bold letter is
const halfNames = (lives, size) => lives.map(({ id }) => SPECIES.find((one) => one.id === id).name.length * size * LETTER / 2 + 4); // a little free of the frame

/**
 * land: one of BOOK_LANDS, count: how many lands there are; width and height of the screen, px.
 * -> { picture: { left, top, width, height, across: whether it is the painting for wide windows }, ways (land.js), line: y where the ground begins, sign: of its name,
 *      places: [{ x (middle), ground (where one stands), y (its feet: higher for one that flies), size (height of a grown dragon), hidden: where one not met yet stands }] in the order of land.lives; one lies on the frame,
 *      box: of the frame, arch: how far its upper edge is a bow, words: { left, top, width, height }, plan: for borderOf (vines.js), foot: the room for what grows under the words, or null, small: in a tiny window, sheet: height of the page without the strip under the ways }
 */
export function leafLayout(land, count, width, height) {
    const wide = width >= height, small = Math.min(width, height) < 330, { side, column, text, tag, title, head, low } = small ? SMALL : FULL, names = halfNames(land.lives, width <= 300 ? 12 : Math.min(width, height) >= 700 ? 18 : 14), sheet = height - low, ways = waysOf(count, width, sheet);
    const beside = small ? column : Math.max(column, Math.min(480, width * 0.37));
    const box = wide ? { left: width < 900 ? 72 : 88, top: 16, right: width - beside - side, bottom: sheet - FOOT - tag } : { left: side + 6, top: head, right: width - side - 6, bottom: sheet - FOOT - text };
    const broad = box.right - box.left, high = box.bottom - box.top;
    const words = wide ? { left: box.right + 22, top: 64, width: width - side - box.right - 32, height: sheet - FOOT - 72 } : { left: box.left + 2, top: box.bottom + tag + 6, width: broad - 4, height: text - tag - 10 };
    const written = words.width > 300 ? WRITTEN.large : WRITTEN.plain, left = words.height - written, foot = wide && left > 70 ? { left: words.left, bottom: words.top + words.height, width: words.width, height: Math.min(250, left - 10) } : null;
    if (foot) words.height = written;
    const { largest, feet } = (wide ? besides : land.lives.length > 4 ? tiers : rows)(land.lives, broad, high, tag, names);
    const places = feet.map(({ x, ground, y, size, hides = x }, at) => {
        const inside = (share, half) => box.left + Math.max(half, Math.min(broad - half, share * broad));
        return { x: inside(x, Math.min(broad / 2, Math.max(names[at], size / 2))), // its name stays inside the frame, too
            ground: box.top + ground, y: box.top + (y ?? ground), size, hidden: { x: inside(hides, size / 2), ground: box.top + Math.min(ground, high - size * 0.12) } };
    });
    // the painting fills the frame, and its ground begins behind the one furthest back
    const across = wide && !!land.across, { ground, aspect = UPRIGHT } = across ? land.across : land;
    const begins = Math.min(...feet.map((one) => one.ground)) - largest * 0.12, tall = Math.max(high, broad / aspect, begins / ground, (high - begins) / (1 - ground));
    const picture = { left: box.left + (broad - tall * aspect) / 2, top: box.top + begins - ground * tall, width: tall * aspect, height: tall, across };
    const line = ways[0].y, edge = { swing: 4, beat: 27, long: side * 0.62 }, upright = (x, from) => ({ from: [x, from], to: [x, sheet - 66], ...edge });
    const plan = {
        chains: [wide ? { from: [box.right + 14, 31], to: [width - 10, 31], half: 26 } : { from: [66, 31], to: [width - 10, 31], half: small ? 25 : 28 }],
        waves: [upright(width - side / 2 - 5, 64), ...(wide ? [] : [upright(side / 2 + 1, 76)]), { from: [12, line], to: [width - 12, line], swing: 9, beat: 29, long: 17, blossom: 99 }],
        keep: [{ left: 0, top: 0, ...WAY_OUT }, { left: box.left - 6, top: box.top - 6, right: box.right + 6, bottom: box.bottom + tag }, { left: words.left - 4, top: words.top - 4, right: words.left + words.width + 4, bottom: words.top + words.height }],
    };
    return { box, arch: Math.min(broad * 0.25, high * 0.2), words, sign: { left: words.left, top: words.top, width: words.width, height: title }, places, picture, ways, plan, foot, small, sheet, line: box.top + begins };
}

const ON_EDGE = 5; // px: the one that lies does so on the frame
const PLAIN = 0.84; // of the largest: the two behind

/** Two behind, one of them in the air, and two in front, as in the land without a frame. feet: in px from the upper edge of the frame, x: a share of its width. */
function rows(lives, broad, high, tag, [first, other]) {
    const pair = lives.filter(({ does }) => does === 'fly').length > 1, steps = pair && broad < 2 * (first + other) + 8 ? tag * 0.8 : 0; // the names of two in the air have no room side by side
    const largest = Math.min(LARGEST, broad * 0.46, (high - 2 * tag - steps - 12) / (1 + PLAIN)), size = largest * PLAIN, spare = high - largest - size - 2 * tag - 12;
    const front = high - tag - 4 - spare * 0.16, back = Math.min(front - largest - tag - 4, Math.max(size + 6, high * 0.6));
    const flies = (share) => Math.max(size + 6 + Math.min(12, spare * 0.1), back - spare * share), second = pair && !steps ? flies(0.25) : back;
    let flown = 0;
    const feet = lives.map(({ does }, at) => {
        const x = at % 2 ? 0.75 : 0.25;
        if (at > 1) return { x, ground: does === 'lie' ? high + ON_EDGE : front, size: largest };
        return { x, ground: back, size, ...(does === 'fly' && { y: flown++ ? second : Math.min(flies(0.55), Math.max(size + 2, second - steps)) }) };
    });
    return { largest, feet };
}

/** Five on an upright page: two in the air, one on the ground between them and those in front, who stand and lie as in the land of four. */
function tiers(lives, broad, high, tag, names) {
    const fliers = lives.flatMap(({ does }, at) => (does === 'fly' ? [at] : [])), steps = broad < 2 * fliers.reduce((sum, at) => sum + names[at], 0) + 8 ? tag * 0.8 : 0;
    const largest = Math.min(LARGEST, broad * 0.46, (high - 3 * tag - steps - 14) / (1 + 2 * PLAIN)), size = largest * PLAIN, spare = high - largest - 2 * size - 3 * tag - steps - 14;
    const front = high - tag - 4 - spare * 0.16, back = front - largest - tag - 4 - spare * 0.24, low = back - size - tag - 2 - spare * 0.2, air = [low - steps - spare * 0.22, low];
    let flown = 0;
    const feet = lives.map(({ does }, at) => {
        if (does === 'fly') return { x: at % 2 ? 0.75 : 0.25, ground: back, size, y: air[flown++] };
        return at < 2 ? { x: 0.5, ground: back, size } : { x: at % 2 ? 0.75 : 0.25, ground: does === 'lie' ? high + ON_EDGE : front, size: largest };
    });
    return { largest, feet };
}

/** In a wide window: one in the air over the one that lies, or two over the gaps beside it, and the others at their sides. hides: where one stands that was not met yet, those two side by side. */
function besides(lives, broad, high, tag, names) {
    const name = Math.max(...names), largest = Math.min(LARGEST, broad * 0.33, broad / 2 - name, (high - 2 * tag - 14) / (1 + PLAIN)), size = largest * PLAIN, back = high - tag - 4 - (lives.length > 4 ? 0 : Math.min(high * 0.1, 40)); // two in the air need the room
    const sides = lives.map(({ does }, at) => ({ does, at })).filter(({ does }) => does !== 'lie').sort((a, b) => (a.does === 'fly') - (b.does === 'fly') || a.at % 2 - b.at % 2);
    const left = sides[0].at, right = sides[1].at; // who looks to the right stands at the left
    const over = sides.slice(2).map(({ at }) => at).sort((a, b) => a % 2 - b % 2), pair = over.length > 1, off = pair ? Math.max(0.18, (names[over[0]] + names[over[1]] + 6) / broad / 2) : 0; // off the middle, so that their names have room side by side
    const middle = Math.max(size + 6, Math.min((high - largest - tag) * 0.86, high - largest - 2 * tag - 5));
    const feet = lives.map(({ does }, at) => {
        if (does === 'lie') return { x: 0.5, hides: pair ? 0.5 : 0.6, ground: high + ON_EDGE, size: largest };
        if (at === left) return { x: 0.17, ground: high - tag - 4, size: largest };
        if (at === right) return { x: 0.83, ground: back, size, ...(does === 'fly' && { y: Math.max(size + 6, back - high * 0.3, middle + tag) }) }; // its name is under the other one's

        return { ...(pair ? { x: over.indexOf(at) ? 0.5 + off : 0.5 - off, hides: over.indexOf(at) ? 0.66 : 0.34 } : { x: 0.5, hides: 0.37 }), ground: back, y: middle, size };
    });
    return { largest, feet };
}
