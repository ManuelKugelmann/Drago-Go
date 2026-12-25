// What falls down or grows in the open caverns from one day to the next: a few small pieces a day, the same ones all day long. Pure.
// Stored under the key `rubble` as { day, hits: { [cavern id]: { [piece id]: right answers } } }; what was left lying yesterday is gone.
import { GROWS, SPOTS } from '../data/rubble.js';
import { hashText } from '../dragons/random.js';
import { stateOf, strike, validHits } from './heap.js';

const OFTEN = 0.7, SMALL = 0.62; // so often something lies at a spot; what comes in a day is smaller than what lay there for ages

/** The pieces that lie in a cavern on that day. room: its id, view: which painting. -> [{ id, kind, x, tall, small }] */
export function dailyPieces(room, view, day) {
    return (SPOTS[view] ?? []).flatMap((spot, index) => {
        const chance = hashText(`${day}/${room}/${index}`), kinds = GROWS[view] ?? GROWS.any;
        return chance % 100 < OFTEN * 100 ? [{ ...spot, id: `${index}`, kind: kinds[Math.floor(chance / 100) % kinds.length], small: SMALL }] : [];
    });
}

/** The stored book for that day: an empty one when it is of another day. */
export const validDaily = (value, day) => (value?.day === day && value.hits && typeof value.hits === 'object' ? { day, hits: value.hits } : { day, hits: {} });

/** What was already done at these pieces of a cavern. */
export const dailyHits = (book, room, pieces) => validHits(pieces, book.hits[room]);
/** Whether something still lies there. */
export const littered = (book, room, pieces) => pieces.some((piece) => stateOf(piece, book.hits[room]) !== 'gone');

/** The book after a right answer at a piece. */
export const strikeDaily = (book, room, pieces, id) => ({ day: book.day, hits: { ...book.hits, [room]: strike(pieces, dailyHits(book, room, pieces), id).hits } });
