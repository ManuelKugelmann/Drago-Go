// The school grades (Jahrgangsstufen) a player can pick: Grundschule 1–4, Gymnasium 5–13.
export const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);

const FINGER = 48; // px: no line is lower than that
/** In how many columns all classes stand on a page whose lines have so many px together: two, in a low window more. */
export function classColumns(high) {
    let columns = 2;
    while (columns < GRADES.length && Math.ceil(GRADES.length / columns) * FINGER > high) columns += 1;
    return columns;
}

// Anything that is not one of GRADES (old data, a broken entry) counts as "not chosen yet".
export function validGrade(value) {
    return GRADES.includes(value) ? value : null;
}
