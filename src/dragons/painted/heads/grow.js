// Everything that grows on one head, put into its sockets: first what lies behind the head, then what lies on it.
import { cap } from './cap.js';
import { fringe } from './fringe.js';
import { horn } from './horn.js';
import { shield } from './shield.js';

/** grown: { pair, one: horns ({ grain, long, wide, bend, tines }, lengths in chords), shield, cap, fringe: true }. head: place.js. behind: which of the two layers. */
export function grow(ctx, head, grown, behind, colours, ink) {
    const { sockets, wide, spot } = head, here = (name) => Boolean(sockets[name]) && Boolean(sockets[name].behind) === behind;
    const plant = (name, how) => {
        if (!how || !here(name)) return;
        const { along, deep, turn, size, side } = sockets[name], { at, out } = spot(along, deep);
        horn(ctx, { ...how, at, turn: out + turn, long: how.long * wide * size, wide: how.wide * wide * size, bend: (how.bend ?? 0) * side, tines: how.tines?.map((one) => ({ ...one, turn: one.turn * side })), hidden: behind }, head, colours, ink);
    };
    if (grown.shield && here('shield')) shield(ctx, head, sockets.shield, colours, ink);
    if (grown.fringe && here('fringe')) fringe(ctx, head, sockets.fringe, colours, ink);
    if (grown.cap && here('cap')) cap(ctx, head, sockets.cap, colours, ink);
    plant('far', grown.pair);
    plant('brow', grown.one);
    plant('near', grown.pair);
}
