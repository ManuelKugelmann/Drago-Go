// Everything that grows on one head, put into its sockets: first what lies behind the head, then what lies on it. -> whether there was anything in this layer
import { cap } from './cap.js';
import { fringe } from './fringe.js';
import { horn } from './horn.js';
import { shield } from './shield.js';

/** grown: one of GROWN in data/dragonHeads.js, its lengths are chords. head: place.js. behind: which of the two layers. age: 0 a young one, 1 grown: the young have smaller, rounder horns. */
export function grow(ctx, head, grown, behind, colours, ink, age = 0) {
    const young = grown.full ? 0 : 1 - age, less = 1 - 0.2 * young, { sockets, wide, spot } = head, here = (name) => Boolean(sockets[name]) && Boolean(sockets[name].behind) === behind;
    const plant = (name, part) => {
        if (!part || !here(name)) return;
        const how = head.turned ? { ...part, ...part.ahead } : part;
        const { along, deep, turn, size, side } = sockets[name], { at, out } = spot(along, deep - (how.out ?? 0) + (behind ? 0.2 * how.wide * size : 0)); // behind the head its lower corners are hidden too
        horn(ctx, { ...how, at, turn: out + turn + (how.turn ?? 0) * side, long: how.long * wide * size * less, wide: how.wide * wide * size * (1 - 0.08 * young), blunt: how.blunt ?? young, bend: (how.bend ?? 0) * side, tines: how.tines?.map((one) => ({ ...one, turn: one.turn * side })), hidden: behind }, head, colours, ink);
    };
    const used = [['pair', 'far'], ['one', 'brow'], ['pair', 'near'], ['shield', 'shield'], ['cap', 'cap'], ['fringe', 'fringe']].some(([part, socket]) => grown[part] && here(socket));
    if (grown.shield && here('shield')) shield(ctx, head, sockets.shield, colours, ink);
    if (grown.fringe && here('fringe')) fringe(ctx, head, sockets.fringe, colours, ink);
    if (grown.cap && here('cap')) cap(ctx, head, sockets.cap, colours, ink);
    plant('far', grown.pair);
    plant('brow', grown.one);
    plant('near', grown.pair);
    return used;
}
