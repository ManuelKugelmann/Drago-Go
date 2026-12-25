// Clearing up piece by piece: which piece still lies there, what a right answer does to it and what it gives. Pure; nothing here knows how it looks.
// pieces: [{ id, kind }], kind: of RUBBLE (data/rubble.js). hits: { [piece id]: right answers so far }, as it is stored.
import { RUBBLE } from '../data/rubble.js';

const most = (piece) => RUBBLE[piece.kind].hits;
const soFar = (piece, hits) => Math.min(most(piece), Number.isInteger(hits?.[piece.id]) && hits[piece.id] > 0 ? hits[piece.id] : 0);

/** All right answers the heap takes. */
export const allHits = (pieces) => pieces.reduce((sum, piece) => sum + most(piece), 0);

/** Stored hits with everything unknown or broken removed. A plain number (as older games kept it) goes to the first pieces. */
export function validHits(pieces, value) {
    let rest = Number.isInteger(value) && value > 0 ? value : 0;
    const hits = {};
    for (const piece of pieces) {
        const count = typeof value === 'number' ? Math.min(rest, most(piece)) : soFar(piece, value);
        rest -= count;
        if (count) hits[piece.id] = count;
    }
    return hits;
}

/** Right answers it still takes. */
export const hitsLeft = (pieces, hits) => pieces.reduce((sum, piece) => sum + most(piece) - soFar(piece, hits), 0);

/** 'whole', 'cracked' or 'gone' */
export function stateOf(piece, hits) {
    const count = soFar(piece, hits);
    return count >= most(piece) ? 'gone' : count ? 'cracked' : 'whole';
}

/** One right answer at a piece. -> { hits, gives: what goes into the purse, or null while it only has a crack } */
export function strike(pieces, hits, id) {
    const piece = pieces.find((one) => one.id === id);
    if (!piece || stateOf(piece, hits) === 'gone') return { hits, gives: null };
    const next = { ...hits, [id]: soFar(piece, hits) + 1 };
    return { hits: next, gives: stateOf(piece, next) === 'gone' ? RUBBLE[piece.kind].gives : null };
}
