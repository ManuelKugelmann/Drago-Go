// How the rope bridge of "Buchstaben-Brücke" is laid out for a word, and how the loose letters lie on the lake. Pure.

export const PLANK = 44; // px a plank is wide at most: a short word gets planks without letters at both ends

/**
 * span: px between the two rocks; letters: of the word; lead: an article stands before the word, on the planks at the left end.
 * -> [planks without a letter at the left, at the right]: at least one each, two at the left where an article is written on them
 */
export function endPlanks(span, letters, lead = false) {
    const ends = Math.max(1, Math.ceil((span / PLANK - letters) / 2));
    return [Math.max(ends, lead ? 2 : 1), ends];
}

const ONE_ROW = 8; // loose letters that lie in one row in a window that is wider than high

/** How many loose letters lie in a row. across: the window is wider than high. */
export const perRow = (many, across) => (across ? (many > ONE_ROW ? Math.ceil(many / 2) : many) : many <= 6 ? 3 : many <= 12 ? 4 : 5);

/** How many rows a round needs, so their room is kept from word to word: words: [{ stones }]. */
export const rowsFor = (words, across) => Math.max(...words.map(({ stones }) => Math.ceil(stones.length / perRow(stones.length, across))));
