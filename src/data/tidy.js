// "Aufräumhöhle" (src/games/tidy): which shelves are filled, by grade. A round takes three of them, one of each entry in `shelves`, in that order.
// kind 'rows': on a board the things lie in so many rows (`rows`), a crate of them takes places [least, most] side by side: 28 things in 4 rows take 7.
// kind 'whole': a board is as long as `whole` says; some crates stand there, one is missing: 6 + ? = 10. step: numbers are whole steps of it.
//   parts: how many crates fill a board, form: how a number is written (rules.js).
// needs: a topic of the running year (src/data/topics.js); while the class has not had it `else` is taken.
const TEN = { kind: 'whole', whole: [10], step: 1, parts: 2 };
const TWENTY = { kind: 'whole', whole: [20], step: 1, parts: 2 };
const HUNDRED = { kind: 'whole', whole: [100], step: 1, parts: 2 };
const EASY_ROWS = { kind: 'rows', rows: [2, 5, 10], places: [2, 6], needs: 'math:times', else: { kind: 'whole', whole: [100], step: 10, parts: 2 } };
const ROWS = { kind: 'rows', rows: [2, 3, 4, 5, 6, 7, 8, 9], places: [2, 10], needs: 'math:times', else: HUNDRED };
const HARD_ROWS = { kind: 'rows', rows: [3, 4, 6, 7, 8, 9], places: [3, 10] };
const LONG_ROWS = { kind: 'rows', rows: [3, 4, 5, 6, 7], places: [4, 16] };

export const TIDY_BY_GRADE = [
    { from: 1, shelves: [TEN, { ...TEN, whole: [7, 8, 9, 10] }, TWENTY] },
    { from: 2, shelves: [TEN, EASY_ROWS, { ...HUNDRED, step: 5 }] },
    { from: 3, shelves: [HUNDRED, ROWS, ROWS] },
    { from: 4, shelves: [{ kind: 'whole', whole: [1000], step: 10, parts: 2 }, HARD_ROWS, HARD_ROWS] },
    { from: 5, shelves: [{ kind: 'whole', whole: [1000], step: 5, parts: 3 }, HARD_ROWS, LONG_ROWS] },
    { from: 6, shelves: [{ kind: 'whole', whole: [100], step: 5, parts: 2, form: 'decimal' }, { kind: 'whole', whole: [12], step: 1, parts: 3, form: 'twelfths' }, LONG_ROWS] },
    { from: 7, shelves: [{ kind: 'whole', whole: [100], step: 1, parts: 3, form: 'percent' }, { kind: 'whole', whole: [100], step: 1, parts: 3, form: 'decimal' }, LONG_ROWS] },
    { from: 8, shelves: [{ kind: 'whole', whole: [100], step: 1, parts: 3, form: 'percent' }, { kind: 'whole', whole: [24], step: 1, parts: 3, form: 'shortened' }, { kind: 'whole', whole: [24], step: 1, parts: 4, form: 'shortened' }] },
];

// The chapters of the exercise book a shelf can count for, by how its numbers are written, in this order.
const FRACTIONS = ['math:fractionSums', 'math:shortenFraction'], TIDY_CHAPTERS = { rows: ['math:divide', 'math:times'], number: ['math:plus'], decimal: ['math:decimalSums'], twelfths: FRACTIONS, shortened: FRACTIONS, percent: ['math:percent'] };
/** The first of them the class has, or null. has: tells whether it has a chapter. */
export const tidyChapter = ({ kind, form = 'number' }, has) => TIDY_CHAPTERS[kind === 'rows' ? 'rows' : form].find(has) ?? null;

/** What lies in the crates (public/art/things). One kind in a shelf. */
export const TIDY_THINGS = ['berry', 'food-nut', 'crystal-2', 'crystal-1', 'food-fig', 'supply-honey', 'food-salt'];

export const TIDY_TEXT = {
    start: 'Welche Kiste passt genau?',
    next: ['Weiter geht’s!', 'Noch ein Regal!'],
    right: ['Passt genau!', 'Sitzt!', 'Perfekt!', 'Genau da hin!'],
    // the sums, as the dragon says them
    fits: { rows: ({ rows, places, value }) => `${rows} · ${places} = ${value}`, whole: ({ stands, value, whole }) => `${[...stands, value].join(' + ')} = ${whole}` },
    offRows: ({ rows, needs, places, value }) => `${value} in ${rows} Reihen: ${needs ? `das ${needs === 1 ? 'ist 1 Platz' : `sind ${needs} Plätze`}` : 'das geht nicht auf'}. Hier ${places === 1 ? 'ist' : 'sind'} ${places} frei.`,
    offWhole: ({ stands, value, sum, whole }) => `${[...stands, value].join(' + ')} = ${sum}. Es ${whole === '1' ? 'soll' : 'sollen'} ${whole} sein.`,
    wipe: 'Wisch noch den Staub weg!',
    won: (name, right, all) => `Alles an seinem Platz! ${right} von ${all} saßen sofort.`,
    room: 'Meine Höhle ist fertig. Und wie sieht dein Zimmer aus?', toRoom: 'Mein Zimmer',
    lost: (name, right, all, needed) => `${right} von ${all} saßen sofort. Schaffst du ${needed}?`,
};
