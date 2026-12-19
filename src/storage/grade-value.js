// The school grades (Jahrgangsstufen) a player can pick: Grundschule 1–4, Gymnasium 5–13.
export const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);

// Anything that is not one of GRADES (old data, a broken entry) counts as "not chosen yet".
export function validGrade(value) {
    return GRADES.includes(value) ? value : null;
}
