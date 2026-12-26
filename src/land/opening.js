// Where the land lies when it is opened: the lawn's level in the middle of the window. In a low window it lies lower, as far as earth stays in
// sight, and aside, so that the dragon's head is clear of the signs. Pure.
import { CELL_PX } from '../data/land.js';

const EARTH = 2; // cells of earth that stay in sight over the row of things
const AIR = 8; // px between the signs and the dragon

/**
 * wide, high: of the window, px; signs: { right, bottom } of the name and the purse at the upper left, px; things: px from the top to the row of
 * things; dragon: { x: its column, tall, wide: cells }. -> the point of the land in the middle of the window, { x, y } in cells
 */
export function openingView({ wide, high, signs, things, dragon }) {
    const head = dragon.tall * CELL_PX, half = (dragon.wide * CELL_PX) / 2;
    const level = Math.max(high / 2, Math.min(signs.bottom + AIR + head, things - EARTH * CELL_PX)); // px from the top to the lawn's level
    const beside = signs.right + AIR + half; // the dragon's middle when it stands beside the signs
    const aside = level - head < signs.bottom && beside + half <= wide ? Math.max(0, beside - (wide / 2 + (dragon.x + 0.5) * CELL_PX)) : 0;
    return { x: -aside / CELL_PX, y: (high / 2 - level) / CELL_PX };
}
