// Which painted picture a thing has right now (src/data/adventureArt.js), if it has loaded.
import { THING_ART } from '../data/adventureArt.js';

// width of the picture in tiles
const SIZE = { chest: 0.9, gate: 1.12, secret: 0.9, shrine: 1.05, bush: 1, exit: 1.12, bridge: 1.08 };
// the power spots that are a rock in the way; the others (ice, water, fire, leaves, sand) are drawn in code
const SOFT_POWERS = new Set(['ice', 'water', 'fire', 'forest', 'desert']);

/**
 * view: what things.js knows about the thing (done, cave, needs, placed, wanted).
 * -> { image, size, dx: shift to the side in tiles } or null when the thing is drawn in code.
 */
export function thingPicture(kind, view, art) {
    if (!art?.size) return null;
    if (kind === 'power') {
        const image = SOFT_POWERS.has(view.needs) ? null : art.get(THING_ART.boulder.closed);
        // moved out of the way it lies smaller at the side
        return image ? { image, size: view.done ? 0.6 : 1, dx: view.done ? 0.3 : 0 } : null;
    }
    const states = (view.cave && THING_ART.cave[kind]) || THING_ART[kind];
    if (!states) return null;
    const open = kind === 'exit' ? view.placed >= view.wanted : view.done;
    const image = art.get((open && states.open) || states.closed);
    return image ? { image, size: SIZE[kind] ?? 1, dx: 0 } : null;
}
