// Where things lie on the screen: from cells of the building grid to CSS px and back, and what a finger touches. Pure.
export const BANKS = [68, 44]; // px of ground beside the gap at the least, left and right
const LARGEST = 36; // px of a cell on wide screens
const ABOVE = 4.1, BELOW = 5.4; // cells kept free above the deck (knots, the wagon) and below it (rocks, water)
export const FINGER = 26; // px around a joint that count as touching it
const BEAM = 24; // px beside a plank or strut that count as touching it
export const PANEL = { rows: 2, columns: 3, tile: 54, gap: 6, side: 98 }; // the pile: height of a plank, room between, width of the column with the button

/** width, height: the picture. top, bottom, left, right: the part of it that is free for the site and, at its foot, for the pile. */
export function createView({ width, height, top, bottom, left, right }, gap) {
    const panelTop = bottom - PANEL.rows * PANEL.tile - PANEL.gap;
    const room = panelTop - 12 - top;
    const cell = Math.min(LARGEST, (width - BANKS[0] - BANKS[1]) / gap, room / (ABOVE + BELOW));
    const spare = room - cell * (ABOVE + BELOW);
    const wide = right - left - PANEL.side - 10, tile = (wide - PANEL.gap * (PANEL.columns - 1)) / PANEL.columns;
    return {
        width, height, cell, gap,
        x0: BANKS[0] + (width - BANKS[0] - BANKS[1] - gap * cell) / 2,
        y0: top + ABOVE * cell + spare * 0.55,
        panel: { left, right, top: panelTop, bottom, tile, side: right - PANEL.side },
    };
}

export const toX = (view, x) => view.x0 + x * view.cell;
export const toY = (view, y) => view.y0 - y * view.cell;
export const cellX = (view, px) => (px - view.x0) / view.cell;
export const cellY = (view, py) => (view.y0 - py) / view.cell;

/** The place of a plank in the pile: { x, y, w, h } of its corner and size. */
export function tileOf(view, index) {
    const { left, top, tile } = view.panel, column = index % PANEL.columns, row = Math.floor(index / PANEL.columns);
    return { x: left + column * (tile + PANEL.gap), y: top + row * (PANEL.tile + PANEL.gap), w: tile, h: PANEL.tile };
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

/** The bar nearest to a finger: { kind: 'plank' | 'strut', id }, or null. bars: [{ kind, id, ax, ay, bx, by }] in cells. */
export function barAt(view, bars, px, py) {
    let best = null, off = BEAM;
    for (const bar of bars) {
        const far = beside(px, py, toX(view, bar.ax), toY(view, bar.ay), toX(view, bar.bx), toY(view, bar.by));
        if (far < off) { off = far; best = bar; }
    }
    return best && { kind: best.kind, id: best.id };
}
