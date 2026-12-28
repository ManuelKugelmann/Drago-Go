// The land of a building site, put together from painted parts (public/art/builder/, scripts/build-builder-lands.py): the back (sky, mountains, hills, the river), and the two banks with what stands on
// them. All parts have one eye, one line of the road and one water line, so the banks go wherever the gap ends, and the land behind them is never stretched. Which parts: parts.js. The back
// moves less than the banks when the camera comes closer. Where a land has no painting, or it is not there yet, backdrop.js draws everything itself.
import { picture } from './art.js';
import { sheetOf } from './painted.js';
import { toX, toY } from './view.js';

const CELL = 56, WIDE = 34 * CELL, HIGH = 1408, ROAD = Math.round(19.2 * CELL); // px of a cell in the paintings; size of the back; the line of the road in it
const BANK = Math.round(13.5 * CELL), CUT = 340; // px from the outer end of a bank to the gap; a bank's picture begins so many px lower than the back

const LAP = 1; // px a picture reaches under the next one: where two only touch, the colour behind them shines through as a fine line

/** What the pictures have to keep to, for the test. */
export const LANDSCAPE = { wide: WIDE, high: HIGH, bank: { high: HIGH - CUT, least: BANK } };

const bank = (theme, bend, side, ready) => picture(`builder/bank-${theme.painted}-${bend}-${side}`, ready);

/** theme.parts: which banks, and where in the back it begins (parts.js) -> { back, left, right, sheet }, with the single pieces that go with them (painted.js); null as long as one of them is missing */
export function landscapeOf(theme, ready) {
    const { parts } = theme;
    if (!parts) return null;
    const there = { back: picture(`builder/back-${theme.painted}`, ready), left: bank(theme, parts.left, 'left', ready), right: bank(theme, parts.right, 'right', ready), sheet: sheetOf(theme, ready) };
    return Object.values(there).every(Boolean) ? there : null;
}

/** The back from px `from` to `to`, up to the px `up`; it goes round. */
export function paintLand(ctx, { back }, theme, view, from, to, up) {
    const by = view.cell / CELL, top = toY(view, 0) - ROAD * by, wide = WIDE * by;
    if (top > up) ctx.drawImage(back, 0, 0, WIDE, 2, from, up, to - from, top - up + 1); // a window that is higher than the painting: its sky goes on
    for (let x = from - theme.parts.from * wide; x < to; x += wide) ctx.drawImage(back, x, top, wide + LAP, HIGH * by);
}

/** Both banks, each at its end of the gap. A window that is wider than a bank sees beyond its outer end the other bank of the same painting, which goes on there. */
export function paintBanks(ctx, { left, right }, theme, view, from, to, ready) {
    const { parts } = theme, by = view.cell / CELL, top = toY(view, 0) - (ROAD - CUT) * by;
    const lay = (image, x) => image && ctx.drawImage(image, x, top, image.naturalWidth * by, image.naturalHeight * by), ends = [toX(view, 0) - BANK * by, toX(view, view.gap) + BANK * by];
    if (ends[0] > from) { const more = bank(theme, parts.left, 'right', ready); if (more) lay(more, ends[0] + LAP - more.naturalWidth * by); }
    if (ends[1] < to) lay(bank(theme, parts.right, 'left', ready), ends[1] - LAP);
    const both = [() => lay(left, ends[0]), () => lay(right, ends[1] - right.naturalWidth * by)];
    for (const one of parts.left === 'r' ? both : both.reverse()) one(); // the headland that reaches across the river lies behind the other bank
}
