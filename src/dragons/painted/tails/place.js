// Where another tip lies on the tail in every picture of a dragon. Pure.
import { BOXES } from '../../../data/dragonArt.js';
import { TAIL_ENDS } from '../../../data/dragonTailEnds.js';
import { TAIL_TIPS } from '../../../data/dragonTailTips.js';
import { VIEW, VIEWS } from '../views.js';

const CELL = 448, NET = 4, LOWEST = 0.99, RIGHTMOST = 0.925; // a dragon that walks on the map has no more room than down to here, seen from behind, and to here half from behind; shares of the picture
export const FOOT = 16, EDGE = 4; // so far back up the tail the picture of a tip begins, and so much room is round it, px of a cell

/** The tips a dragon of this species can have. */
export const tipsFor = (species) => (Object.hasOwn(TAIL_ENDS, species) ? Object.keys(TAIL_TIPS) : []);

/** The name of the tip this dragon has instead of the painted one, null: the painted one. */
export const tipOf = ({ species, look }) => (tipsFor(species).includes(look?.tail) ? look.tail : null);

/** The net of a tip in one picture: its own picture has the tail coming in from the left, its middle line in the middle. -> { points: shares of the picture, uv, triangles, behind: it lies behind the figure }, null where the end of the tail cannot be seen */
export function netOnTail(species, name, picture) {
    const end = TAIL_ENDS[species]?.[picture];
    if (!end) return null;
    const [fromX, fromY, toX, toY, behind = false] = end, far = Math.hypot(toX - fromX, toY - fromY), dx = (toX - fromX) / far, dy = (toY - fromY) / far, { stand } = BOXES[species], { long, wide } = TAIL_TIPS[name];
    const size = (VIEWS.includes(picture) ? VIEW.tall / (stand[3] - stand[1]) : 1) / CELL, over = { back: () => (fromY + dy * long * size - LOWEST) / dy, halfBack: () => (fromX + (dx * long + Math.abs(dy) * wide * 0.36) * size - RIGHTMOST) / Math.max(0.3, dx) }[picture]?.() ?? 0, back = Math.max(0, over), x = fromX - dx * back, y = fromY - dy * back, points = [], uv = [], triangles = [];
    for (let r = 0; r <= NET; r++) for (let c = 0; c <= NET; c++) {
        const along = (-FOOT + ((long + FOOT + EDGE) * c) / NET) * size, across = (r / NET - 0.5) * (wide + 2 * EDGE) * size;
        points.push([x + dx * along - dy * across, y + dy * along + dx * across]);
        uv.push(c / NET, r / NET);
        if (r < NET && c < NET) { const i = r * (NET + 1) + c, below = i + NET + 1; triangles.push(i, i + 1, below, i + 1, below + 1, below); }
    }
    return { points, uv: Float32Array.from(uv), triangles, behind };
}
