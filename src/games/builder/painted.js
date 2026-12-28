// The single pieces that go with the painted land (landscape.js): the near shore, the rock in the water, the standing stone and the ledges that carry bolts. One sheet
// for each land, public/art/builder/land-<land>.webp (scripts/build-bridge-pieces.py).
import { picture } from './art.js';
import { WATER } from './crossing.js';
import { toX, toY } from './view.js';

const WIDE = 1456, HIGH = 584; // how wide and high the sheet is
const CELL = 112; // px of a cell of the grid, for the three pieces
const ROCK = { x: 0, y: 174, wide: 336, high: 330, top: 20, foot: 216 }, STONE = { x: 356, y: 174, wide: 125, high: 407, top: 9, foot: 398 }, LEDGE = { x: [520, 730], y: 284, wide: 190, high: 96, out: 54, top: 22 }; // top, foot: px down to where something lies on it, and to the water or the ground
const NEAR = { high: 170, edge: 10, least: 0.62, most: 0.75, deep: 150 }; // the near shore lies at the sheet's upper edge

/** What a sheet has to keep to, for the test. */
export const SHEET = { wide: WIDE, high: HIGH };

/** The sheet of this land, null as long as it is not there. */
export const sheetOf = (theme, ready) => picture(`builder/land-${theme.painted}`, ready);

/** The ledge under the road that carries a bolt at the gap, its height y in cells. */
export function ledgePicture(ctx, sheet, view, side, y) {
    const by = view.cell / CELL, edge = toX(view, side < 0 ? 0 : view.gap), { x, y: from, wide, high, out, top } = LEDGE;
    ctx.drawImage(sheet, x[side < 0 ? 0 : 1], from, wide, high, edge - (side < 0 ? wide - out : out) * by, toY(view, y) - top * by, wide * by, high * by);
}

/** The rock in the water that carries the bridge at x cells, its flat top `y` cells high; and a standing stone on a bank for a bolt above the road. */
export function rockPicture(ctx, sheet, view, x, y) {
    const by = (toY(view, WATER) - toY(view, y)) / (ROCK.foot - ROCK.top), wide = ROCK.wide * (view.cell / CELL);
    ctx.drawImage(sheet, ROCK.x, ROCK.y, ROCK.wide, ROCK.high, toX(view, x) - wide / 2, toY(view, y) - ROCK.top * by, wide, ROCK.high * by);
}
export function stonePicture(ctx, sheet, view, middle, y) {
    const top = toY(view, y), by = (toY(view, 0) + 3 - top) / (STONE.foot - STONE.top), wide = STONE.wide * (view.cell / CELL);
    ctx.drawImage(sheet, STONE.x, STONE.y, STONE.wide, STONE.high, middle - wide / 2, top - STONE.top * by, wide, STONE.high * by);
}

/** The shore at the lower edge, its upper rim at y, down to `low` where that is not too far. It goes over into what lies under it. */
export function nearPicture(ctx, sheet, left, right, y, low) {
    const by = Math.max(NEAR.least, (right - left) / WIDE, Math.min(NEAR.most, (low - y) / NEAR.deep));
    ctx.drawImage(sheet, 0, 0, WIDE, NEAR.high, (left + right - WIDE * by) / 2, y - NEAR.edge * by, WIDE * by, NEAR.high * by);
}
