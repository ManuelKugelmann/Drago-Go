// Which painted picture a thing has right now (src/data/adventureArt.js), if it has loaded.
import { THING_ART } from '../data/adventureArt.js';

// width of the picture in tiles
const SIZE = { chest: 0.9, gate: 1.12, secret: 0.9, shrine: 1.05, bush: 1, exit: 1.12, bridge: 1.08, captive: 1.2 };
// What stays of a spot for a dragon's power once it is used, out of its own picture: the thicket has parted, the heap is spread out, a last piece of ice lies in its puddle.
// size: width in tiles; dx: to the side, in tiles; low: pressed down to such a share of its height; flip: turned round
const LEFTOVERS = {
    forest: [{ size: 0.44, dx: -0.34 }, { size: 0.36, dx: 0.36, flip: true }],
    desert: [{ size: 1.1, dx: 0, low: 0.4 }],
    fire: [{ size: 0.36, dx: 0.24 }],
};
/** The two pictures of the dragon the void holds (held.js makes them, they are no files): asleep, and free. */
export const HELD = { asleep: 'held-asleep', free: 'held-free' };

/** The pictures of a thing by its states, open | half | closed: a name, or one for each of its builds. A spot for a dragon's power without a picture of its own is a rock in the way. Nothing where it is drawn in code. */
export const statesOf = (kind, { theme, needs }) => {
    const own = THING_ART.themes[theme];
    return kind === 'power' ? THING_ART.power[needs] ?? own?.boulder ?? THING_ART.boulder : own?.[kind] ?? THING_ART[kind];
};

/**
 * view: what things.js knows about the thing (done, steps, theme, needs, placed, wanted, build: which of its builds, see builds.js).
 * -> { image, size, dx: shift to the side in tiles, lies: it lies flat round the middle of its tile, so many tiles wide, under: the picture that still shows round it, leftovers: what is drawn of the picture instead of it as a whole, strewn: the pictures of the stones that are laid one by one along the way across } or null when the thing is drawn in code.
 */
export function thingPicture(kind, view, art) {
    if (!art?.size) return null;
    const states = statesOf(kind, view);
    if (kind === 'power') {
        if (THING_ART.power[view.needs]) {
            if (Array.isArray(states.open) && view.done) {
                const strewn = states.open.map((name) => art.get(name));
                return strewn.every(Boolean) ? { image: strewn[0], size: 1, dx: 0, strewn } : null;
            }
            const leftovers = view.done && !states.open ? LEFTOVERS[view.needs] : null, image = art.get(view.done && !leftovers ? states.open : states.closed);
            return image ? { image, size: 1, dx: 0, leftovers, ...(view.needs === 'sky' && { lies: view.done ? 1.02 : 1.2, under: view.done ? art.get(states.closed) : null }) } : null;
        }
        // every other spot is a rock in the way; moved aside it lies smaller
        const image = art.get(states.closed);
        return image ? { image, size: view.done ? 0.6 : 1, dx: view.done ? 0.3 : 0 } : null;
    }
    if (kind === 'captive') {
        const image = art.get(view.done ? HELD.free : HELD.asleep);
        return image ? { image, size: SIZE.captive, dx: 0 } : null;
    }
    if (!states) return null;
    const built = (state) => (Array.isArray(state) ? state[view.build ?? 0] : state), open = kind === 'exit' ? view.placed >= view.wanted : view.done;
    const image = art.get(built((open && states.open) || (view.steps > 0 && states.half) || states.closed));
    return image ? { image, size: SIZE[kind] ?? 1, dx: 0 } : null;
}
