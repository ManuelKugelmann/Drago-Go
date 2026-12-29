// Finds the names in a drawing a place where nothing lies that is drawn: a number at an axis never covers a piece of the graph. Pure.
import { text } from './ink.js';

const HIGH = 5, AIR = 3; // px: half of a name's height, what stays free around it
/** Half as wide as a name is, in px. */
export const halfOf = (words) => 4 * String(words).length;
/**
 * drawn: points [x, y] of all that is drawn; a name counts as drawn as soon as it has its place.
 * -> name(places, kind): the text of the first of the places [middle, lower edge, words] that is free, or else of the one with the most room.
 */
export function namer(drawn) {
    const taken = [...drawn];
    return (places, kind) => {
        const room = ([x, y, words]) => Math.min(...taken.map(([u, v]) => Math.max(Math.abs(u - x) - halfOf(words), Math.abs(v - y + HIGH) - HIGH)));
        const [x, y, words] = places.find((place) => room(place) >= AIR) ?? places.toSorted((a, b) => room(b) - room(a))[0], half = halfOf(words);
        taken.push([x - half, y], [x + half, y], [x - half, y - 2 * HIGH], [x + half, y - 2 * HIGH], [x, y - HIGH]);
        return text(x, y, words, kind);
    };
}
