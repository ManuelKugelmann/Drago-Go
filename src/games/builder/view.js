// Where things lie on the screen: from cells of the building grid to CSS px and back, and what a finger touches. Pure.
import { cellOf } from './site.js';

const BANKS = [68, 44]; // px of ground beside the gap at the least, left and right …
const BANKS_FULL = 360, BANKS_LEAST = 0.66; // … from this width on; a narrower window has less, down to this share
const LARGEST = 36; // px of a cell on wide screens
const ABOVE = 4.1, BELOW = 5.4; // cells kept free above the deck (knots, the wagon) and below it (rocks, water)
const ABOVE_SHARE = 0.55; // of the room that is left over, this share lies above the site
const BELOW_LOW = 3.9; // on a low window the shore lies over the water: only the rocks have to show
const TILE_WIDE = 48, BUTTON_LEAST = 60; // px: a plank of the pile wants this width, and the button gives up to this for it
const SMALLEST = 8; // px of a cell at the least: in a window that is far too small things lie on each other, but nothing breaks
const FINGER = 26; // px around a joint that count as touching it
const BEAM = 24; // px beside a plank or strut that count as touching it
// The pile: height of a plank, room between, width of the column with the button, and of the struts beside it on a wide low window.
export const PANEL = { tile: 54, gap: 6, side: 98, stock: 104 };
const PILE = { rows: 2, columns: 3 }, PILE_LOW = { rows: 1, columns: 6 }; // the struts lie over the button, or left of it
// The board with the question stands directly over the pile, on posts: px of its height, and of the posts under it.
const SIGN = { high: 38, low: 32, post: 8 };

/**
 * width, height: the picture. top, bottom, left, right: the part of it that is free for the site and, at its foot, for the pile.
 * low: a low, wide window (a phone held sideways) – the pile is one row, so the site keeps the height.
 * short: a low window of any width – the shore lies over the water.
 * panel.button: px of width of "Los!"; panel.small: how much smaller than usual the struts beside the pile are drawn.
 * panel.top: where the foot begins, with the board of the question; panel.pile: where the planks lie; panel.sign: the room of that board.
 */
// under: px wanted free between the deck and the board of the question, for a bubble that stands under the dragon's feet (a train's weight, a bill): the site lies
// higher by what is missing, as far as there is spare room above it.
export function createView({ width, height, top, bottom, left, right, low = false, short = low, under = 0 }, gap) {
    const { rows, columns } = low ? PILE_LOW : PILE, below = short ? BELOW_LOW : BELOW, cells = ABOVE + below;
    const banks = BANKS.map((bank) => bank * Math.max(BANKS_LEAST, Math.min(1, width / BANKS_FULL)));
    const pile = bottom - rows * PANEL.tile - (rows - 1) * PANEL.gap, high = low ? SIGN.low : SIGN.high;
    const panelTop = pile - high - SIGN.post;
    const room = panelTop - 12 - top;
    const cell = Math.max(SMALLEST, Math.min(LARGEST, (width - banks[0] - banks[1]) / gap, room / cells));
    const spare = Math.max(0, room - cell * cells), above = spare * ABOVE_SHARE;
    const lift = Math.max(0, Math.min(above, under - (panelTop - top - ABOVE * cell - above)));
    // on a narrow window the button gives room to the planks, so they stay wide enough for a finger
    const wanted = columns * TILE_WIDE + (columns - 1) * PANEL.gap + 10;
    const button = low ? PANEL.side : Math.max(BUTTON_LEAST, Math.min(PANEL.side, right - left - wanted));
    const side = right - button - (low ? PANEL.stock : 0);
    const tile = (side - 10 - left - PANEL.gap * (columns - 1)) / columns;
    return {
        width, height, cell, gap, top, // top: px under which the site begins
        x0: banks[0] + (width - banks[0] - banks[1] - gap * cell) / 2,
        y0: top + ABOVE * cell + above - lift,
        panel: {
            left, right, top: panelTop, pile, bottom, tile, side, columns, button, small: button / PANEL.side,
            sign: { x: left, y: panelTop, w: (low ? side - 10 : right) - left, h: high, post: SIGN.post }, // over the planks; upright over the button too
        },
    };
}

export const toX = (view, x) => view.x0 + x * view.cell;
export const toY = (view, y) => view.y0 - y * view.cell;
/** Where the joint with this key (site.js) lies in the picture: { x, y } */
export const spotOf = (view, key) => { const [x, y] = cellOf(key); return { x: toX(view, x), y: toY(view, y) }; };
export const cellX = (view, px) => (px - view.x0) / view.cell;

/** The place of a plank in the pile: { x, y, w, h } of its corner and size. */
export function tileOf(view, index) {
    const { left, pile, tile, columns } = view.panel, column = index % columns, row = Math.floor(index / columns);
    return { x: left + column * (tile + PANEL.gap), y: pile + row * (PANEL.tile + PANEL.gap), w: tile, h: PANEL.tile };
}

/** The plank of the pile under a finger, or -1. */
export function tileAt(view, count, px, py) {
    for (let index = 0; index < count; index++) {
        const { x, y, w, h } = tileOf(view, index);
        if (px >= x - 3 && px <= x + w + 3 && py >= y - 3 && py <= y + h + 3) return index;
    }
    return -1;
}

/** The joint nearest to a finger within `reach` px, or null. */
export function jointAt(view, joints, px, py, reach = FINGER) {
    let best = null, off = reach;
    for (const joint of joints) {
        const far = Math.hypot(toX(view, joint.x) - px, toY(view, joint.y) - py);
        if (far <= off) { off = far; best = joint; }
    }
    return best;
}

function beside(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, along = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - ax - dx * along, py - ay - dy * along);
}

/**
 * What a tap means: { joint } for the joint under the finger, { bar } for the plank or strut there, or null.
 * A plank shorter than two fingers has no point of its own, every one lies within a finger of a joint: such a plank
 * counts where its middle is nearer than the joint. Not while a joint is picked (`joining`): then the child is tying
 * a strut with two taps, and a tap near a joint always means the joint.
 */
export function tapOn(view, joints, bars, px, py, joining = false) {
    const joint = jointAt(view, joints, px, py), bar = barAt(view, bars, px, py);
    if (!joint) return bar ? { bar } : null;
    const plank = !joining && bar?.kind === 'plank' ? bars.find((each) => each.kind === 'plank' && each.id === bar.id) : null;
    if (!plank || (plank.bx - plank.ax) * view.cell >= 2 * FINGER) return { joint };
    const middle = Math.hypot(toX(view, (plank.ax + plank.bx) / 2) - px, toY(view, plank.ay) - py);
    return middle < Math.hypot(toX(view, joint.x) - px, toY(view, joint.y) - py) ? { bar } : { joint };
}

/** The bar nearest to a finger: { kind: 'plank' | 'strut', id }, or null. bars: [{ kind, id, ax, ay, bx, by }] in cells. */
function barAt(view, bars, px, py) {
    let best = null, off = BEAM;
    for (const bar of bars) {
        const far = beside(px, py, toX(view, bar.ax), toY(view, bar.ay), toX(view, bar.bx), toY(view, bar.by));
        if (far < off) { off = far; best = bar; }
    }
    return best && { kind: best.kind, id: best.id };
}
