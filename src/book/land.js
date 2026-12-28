// Where everything lies in a land of the dragon book: the painting, its sign, the four dragons, the ways to the other lands. Pure.
import { BOOK_PLACES } from '../data/bookLands.js';
import { varied } from '../kit/varied.js';

const EDGE = 10, TAG = 26, LANE = 8; // px: free edge, height of a name under its dragon, room between two things
const SIGN = { width: 300, height: 54 }, WAY_OUT = { width: 52, height: 60 }; // the sign with the name hangs from the upper edge; the way back, at the top left
export const STONE = 48; // the things that lead to the other lands
const UPRIGHT = 768 / 1344; // width by height of a painting
const LARGEST = 300; // px, a dragon: its painting has no more to show
const HOVER = 0.7; // so far above the ground one flies, as a share of its height, if there is room

/**
 * A row of things at the lower edge, one per land; where that is too narrow only the land before and the one after.
 * -> [{ x, y (their middles), land (its number) or step (-1, 1) }]
 */
function waysOf(count, width, height) {
    const y = height - EDGE - STONE / 2, free = width - 2 * EDGE - STONE;
    if (free < (count - 1) * STONE) return [-1, 1].map((step) => ({ x: step < 0 ? EDGE + STONE / 2 : width - EDGE - STONE / 2, y, step }));
    const step = Math.min(STONE + 12, free / (count - 1));
    return Array.from({ length: count }, (_, land) => ({ x: width / 2 + (land - (count - 1) / 2) * step, y, land }));
}

/**
 * land: one of BOOK_LANDS, count: how many lands there are; width and height of the screen, px.
 * -> { picture: { left, top, width, height, across: whether it is the painting for wide windows }, sign: { middle, top, width (at the most), height },
 *      places: [{ x (middle), ground (where one stands), y (its feet: higher for one that flies), size (height of a grown dragon) }] in the order of land.lives, ways (see waysOf), line: y where the ground begins }
 */
export function landLayout(land, count, width, height) {
    const ways = waysOf(count, width, height), wide = width >= height, across = wide && !!land.across;
    const { ground, aspect = UPRIGHT } = across ? land.across : land;
    const sign = { middle: width / 2, top: 0, width: Math.min(SIGN.width, width - 2 * (WAY_OUT.width + EDGE)), height: SIGN.height };
    const roof = Math.max(sign.height, WAY_OUT.height) + LANE, feet = ways[0].y - STONE / 2 - LANE - TAG, room = feet - roof;
    const lift = Math.min(18, room * 0.06), places = BOOK_PLACES[wide ? 'wide' : 'tall'];
    let largest, back; // feet of the row behind
    if (wide) {
        const step = Math.min(room * 0.2, height * 0.12);
        largest = Math.min(LARGEST, width * 0.23, room - step - lift);
        back = feet - step;
    } else {
        const small = places[0].size;
        largest = Math.min(LARGEST, width * 0.44, (room - TAG - LANE - 2 * lift) / (1 + small));
        back = feet - lift - largest - LANE - TAG;
    }
    const at = places.map(({ x, row, lift: up, size: share }, i) => {
        const ground = (row ? feet : back) - up * lift, size = share * largest, high = land.lives[i].does === 'fly' ? Math.max(0, Math.min(HOVER * size, ground - size - roof)) : 0;
        return { x: x * width, ground, y: ground - high, size };
    });
    const line = Math.min(...at.map(({ ground }) => ground)) - largest * 0.12;
    // as small as possible, but it fills the screen and its ground begins at the line
    const tall = Math.max(height, width / aspect, line / ground, (height - line) / (1 - ground));
    return { picture: { left: (width - tall * aspect) / 2, top: line - ground * tall, width: tall * aspect, height: tall, across }, sign, places: at, ways, line };
}

const BESIDE = 3; // metres between two of them, for the choice of their pictures
/**
 * What the dragons not met yet hide behind: the two things of a meeting there in turn, each time in another picture. hides: of meetings.js; many: how many hide.
 * -> [{ kind: the thing, art: its picture, turned: seen in the mirror }]
 */
export function hidesFor(hides, many) {
    const things = Array.from({ length: many }, (_, n) => ({ art: hides[n % hides.length].art, x: n * BESIDE, z: 0, height: 1 }));
    return varied(things).map(({ art, turned }, n) => ({ kind: things[n].art, art, turned }));
}
