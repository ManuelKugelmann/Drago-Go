// The one eye that sees the building site: it looks straight at the bridge from the near shore, a cell above the deck, so the deck shows as a narrow band. What lies
// behind the bridge is nearer to the horizon and smaller; what lies flat is the flatter the nearer it is to the eye's height. Pure.
import { toX, toY } from './view.js';

export const EYE = { up: 1, far: 12 }; // cells: how far above the deck the eye is, and how far before the bridge
export const ROAD = 2; // cells from the near side of the bridge to its far side
export const GORGE = 8; // cells from the bridge back to the far shore of the water

/** px of the horizon. */
export const horizonOf = (view) => toY(view, EYE.up);

/** How much smaller something is that lies `back` cells behind the bridge (1: in the bridge's plane). */
export const nearOf = (back) => EYE.far / (EYE.far + back);

/** Where a spot of the bridge's plane (px) is seen when it lies `back` cells behind it: [px, py]. */
export function behindPx(view, px, py, back) {
    const near = nearOf(back), middle = view.width / 2, level = horizonOf(view);
    return [middle + (px - middle) * near, level + (py - level) * near];
}

/** The same for a spot in cells of the building grid. */
export const behind = (view, x, y, back) => behindPx(view, toX(view, x), toY(view, y), back);

/** How high a ring is that lies flat at this height of the picture (px), as a share of its width: nothing at the horizon. */
export const flatAt = (view, py) => Math.max(0, (py - horizonOf(view)) / (EYE.far * view.cell));

/** The same for what lies on the deck and the banks. */
export const DECK_FLAT = EYE.up / EYE.far;
