// How the wall of "Satz-Baumeister" is laid for a sentence, and which stone fits a place. Pure.

const LETTER = 10; // px a letter takes in the wall's writing
const ROOM = 22; // px of stone round a word
const ENDS = 96, ENDS_SHARE = 0.2; // px the plain stones at both ends of a row take together at least, and the share of a narrow wall they take
export const END_MARK = 30; // px of the small stone with the end mark, in the last row

/**
 * wide: px of the wall. longest: letters of the sentence's longest tile. places: how many tiles it has.
 * most: rows of words at most (three; two in a low window): where they do not fit, a long word is written smaller or in two lines.
 * Every place is equally wide, so the wall does not tell which word belongs where, and nothing moves when a word is laid.
 * -> { rows: [[place, ...], ...] in reading order, each: px a place is wide }
 */
export function wallFor(wide, longest, places, most = 3) {
    const inner = wide - Math.min(ENDS, wide * ENDS_SHARE) - END_MARK, wanted = longest * LETTER + ROOM;
    let perRow = Math.max(1, Math.min(places, Math.floor(inner / wanted)));
    if (Math.ceil(places / perRow) > most) perRow = Math.ceil(places / most);
    perRow = Math.ceil(places / Math.ceil(places / perRow)); // rows of nearly the same length: three and three, not four and two
    const rows = [];
    for (let at = 0; at < places; at += perRow) rows.push(Array.from({ length: Math.min(perRow, places - at) }, (_, index) => at + index));
    return { rows, each: Math.min(wanted, inner / perRow) };
}

/**
 * The wall is always `all` rows high, so the dragon on it does not go up and down from sentence to sentence: the rows that have no
 * words are plain stones. -> [rows above the words, rows below them]: one below where two are over, the rest above.
 */
export function plainRows(all, words) {
    const over = Math.max(0, all - words), below = over >= 2 ? 1 : 0;
    return [over - below, below];
}

/** The room beside the places of a row, split in two: [left, right] px. The joints of one row do not stand over those of the next. */
export function endsFor(wide, row, each, last, index) {
    const room = wide - row.length * each - (last ? END_MARK : 0), left = room * (index % 2 ? 0.6 : 0.4);
    return [left, room - left];
}

const SHAPES = [96, 130, 170, 210, 260, 320]; // the hewn stones there are (public/art/wall/stone-<shape>.webp): width in hundredths of the height
const TWINS = [96, 130, 170]; // of these there is a second one (…b)

/** The stone whose shape comes nearest to a place of wide x high px; other: its twin, where there is one. */
export function stoneFor(wide, high, other = false) {
    const shape = (wide / high) * 100;
    const best = SHAPES.reduce((a, b) => (Math.abs(b - shape) < Math.abs(a - shape) ? b : a));
    return `wall/stone-${best}${other && TWINS.includes(best) ? 'b' : ''}`;
}
