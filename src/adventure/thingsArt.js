// Which painted picture a thing has right now (src/data/adventureArt.js), if it has loaded.
import { THING_ART } from '../data/adventureArt.js';

// width of the picture in tiles
const SIZE = { chest: 0.9, gate: 1.12, secret: 0.9, shrine: 1.05, bush: 1, exit: 1.12, bridge: 1.08, guardian: 1.08 };
const ASIDE = { guardian: { size: 0.62, dx: -0.27 } }; // done with, it stands smaller beside the way

/**
 * view: what things.js knows about the thing (done, steps, theme, needs, placed, wanted, build: which of its builds, see builds.js).
 * -> { image, size, dx: shift to the side in tiles, lies: it lies flat round the middle of its tile, so many tiles wide, under: the picture that still shows round it } or null when the thing is drawn in code.
 */
export function thingPicture(kind, view, art) {
    if (!art?.size) return null;
    if (kind === 'power') {
        const own = THING_ART.power[view.needs];
        if (own) {
            const image = art.get(view.done ? own.open : own.closed);
            return image ? { image, size: 1, dx: 0, ...(view.needs === 'sky' && { lies: view.done ? 1.02 : 1.2, under: view.done ? art.get(own.closed) : null }) } : null;
        }
        // every other spot is a rock in the way; moved aside it lies smaller
        const image = art.get((THING_ART.themes[view.theme]?.boulder ?? THING_ART.boulder).closed);
        return image ? { image, size: view.done ? 0.6 : 1, dx: view.done ? 0.3 : 0 } : null;
    }
    const states = THING_ART.themes[view.theme]?.[kind] ?? THING_ART[kind];
    if (!states) return null;
    const built = (state) => (Array.isArray(state) ? state[view.build ?? 0] : state), open = kind === 'exit' ? view.placed >= view.wanted : view.done;
    const image = art.get(built((open && states.open) || (view.steps > 0 && states.half) || states.closed));
    return image ? { image, size: SIZE[kind] ?? 1, dx: 0, ...(open && ASIDE[kind]) } : null;
}
