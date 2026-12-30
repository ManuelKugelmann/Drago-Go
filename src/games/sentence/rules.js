// "Satz-Baumeister", pure rules. Word tiles are put in order; a sentence counts when it is right within two
// checks. Chance comes from the injected `random`.
import { SENTENCES, SENTENCE_CHAPTERS, SENTENCE_HINTS } from '../../data/sentences.js';
import { shuffled } from '../../tasks/chance.js';
import { chapterOf } from '../../tasks/chapters.js';
import { createFresh } from '../fresh.js';

export const ROUND = 8; // sentences in a round
export const CHECKS = 2; // orders a child may lay before the game shows the sentence
export const NEEDED = 6; // sentences right within the checks to win
const SHUFFLES = 8; // tries to lay the loose tiles out in an order that is not a right one

const inBand = (row, grade) => row.from <= grade && grade <= (row.to ?? 13);

/** Every right order of a row, as lists of tile texts. */
export const rightOrders = (row) => [row.tiles, ...(row.also ?? []).map((order) => order.map((index) => row.tiles[index]))];

/** Is this order of tile texts a right sentence? Tiles that read the same may change places. */
export const isRight = (sentence, texts) => sentence.orders.some((order) => order.length === texts.length && order.every((text, index) => text === texts[index]));

/** The sentence as it is read: the first letter a capital, the end mark behind it. */
export const written = (texts, end) => { const line = texts.join(' '); return `${line.charAt(0).toUpperCase()}${line.slice(1)}${end}`; };

export const isWon = (right) => right >= NEEDED;

/**
 * The child's own mistake in a wrong order: measured against the right order that agrees with it in most places,
 * the first tile that is out of place. -> { tile, after, place }: `tile` belongs at `place` (counted from 0),
 * right behind `after` (null: it begins the sentence); or null when the order is a right one.
 */
export function mistake(sentence, texts) {
    const agreeing = (order) => order.filter((text, index) => text === texts[index]).length;
    const nearest = sentence.orders.reduce((best, order) => (agreeing(order) > agreeing(best) ? order : best));
    const at = nearest.findIndex((text, index) => text !== texts[index]);
    return at < 0 ? null : { tile: nearest[at], after: at > 0 ? nearest[at - 1] : null, place: at };
}

function sentenceOf(random, row) {
    const pinned = row.pinned ?? 0;
    const orders = rightOrders(row);
    const fixed = row.tiles.slice(0, pinned);
    let loose = row.tiles.slice(pinned);
    for (let tries = 0; tries < SHUFFLES; tries++) {
        loose = shuffled(random, loose);
        if (!orders.some((order) => order.slice(pinned).every((text, index) => text === loose[index]))) break;
    }
    return { fixed, loose, places: row.tiles.length, end: row.end, meaning: row.de ?? null, hint: SENTENCE_HINTS[row.kind], orders, solved: written(row.tiles, row.end) };
}

/**
 * One round. -> { sentences: [{ fixed: tiles in place, loose: tiles to lay (shuffled), places, end, meaning,
 * hint, orders: every right order, solved: the sentence written out }], chapter: of the exercise book, or null } – eight rows of the grade, each once.
 */
export function newRound({ subject, grade, random, fresh = createFresh() }) {
    const number = Math.round(Number(grade)) || 1;
    const rows = (SENTENCES[subject] ?? []).filter((row) => inBand(row, number));
    return { sentences: fresh.take(random, rows, ROUND, (row) => row.tiles.join(' ')).map((row) => sentenceOf(random, row)), chapter: (SENTENCE_CHAPTERS[subject] ?? []).find((id) => chapterOf(id, number)) ?? null };
}
