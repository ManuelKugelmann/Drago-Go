// How many times larger the land is shown in a large window: on a tablet and on a desk its cells, the row of things and the words would be as
// small as on a phone, and are looked at from further away. The painter draws the land that much larger (view.grow), the dragon goes along, and the
// row of things, the words and the prices grow with it (land.css: --grow). Pure.
import { CELL_PX } from '../data/land.js';

const PHONE = 520; // px of the window's shorter side that a phone has at the most
const MOST = 1.5, WORTH = 1.1; // never larger than this; under this it is not worth it

/** The window in px -> how many times larger the land is shown; 1 on phones. */
export function landGrowth(width, height) {
    const by = Math.min(MOST, Math.min(width, height) / PHONE);
    return by >= WORTH ? Math.round(by * CELL_PX) / CELL_PX : 1; // a cell stays a whole number of px
}
