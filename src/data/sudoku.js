// "Sudoku" (src/games/sudoku): the boards of a round and the sums on them, by grade.
// boards: size: numbers from 1 to this one, once in every row, column and block (4: blocks of 2 x 2, 6: two rows of three);
//   sums: so many fields show a sum instead of their number; empty: so many show nothing. The other fields are given.
// kinds: how often which sum comes (sums.js). A kind named like a topic of the year (src/data/topics.js) waits until the class has had it.
const SMALL = { size: 4, sums: 4, empty: 4 }, MIDDLE = { size: 4, sums: 5, empty: 6 }, FULL = { size: 4, sums: 6, empty: 8 };
const LARGE = { size: 6, sums: 12, empty: 11 };

export const SUDOKU_BY_GRADE = [
    { from: 1, boards: [SMALL, MIDDLE, FULL], kinds: { plus: 2, minus: 3, numberPairs: 3 }, to: 10 },
    { from: 2, boards: [MIDDLE, FULL, FULL], kinds: { minus: 2, numberPairs: 2, divide: 3, times: 3 }, to: 100 },
    { from: 3, boards: [FULL, LARGE], kinds: { minus: 1, divide: 3, times: 3 }, to: 1000 },
    { from: 4, boards: [FULL, LARGE], kinds: { minus: 1, divide: 2, times: 2, tens: 3 }, to: 10000 },
    { from: 5, boards: [FULL, LARGE], kinds: { divide: 1, times: 1, tens: 1, power: 2, negativeSums: 3 }, to: 10000 },
    { from: 6, boards: [FULL, LARGE], kinds: { times: 1, power: 1, negativeSums: 1, fractionTimes: 3, decimalTimes: 3 }, to: 10000 },
    { from: 7, boards: [FULL, LARGE], kinds: { power: 1, fractionTimes: 1, percent: 2, negativeTimes: 2, equation: 3 }, to: 10000 },
    { from: 9, boards: [FULL, LARGE], kinds: { percent: 1, negativeTimes: 1, equation: 3, squareRoot: 3 }, to: 10000 },
    { from: 10, boards: [FULL, LARGE], kinds: { equation: 2, squareRoot: 2, logValue: 3 }, to: 10000 },
];

export const SUDOKU_TEXT = {
    // what is asked at the chosen field
    sum: (text) => `Wie viel ist ${text}?`,
    gap: 'Welche Zahl fehlt in der Aufgabe?',
    unknown: (text) => `${text}. Wie groß ist x?`,
    empty: 'Welche Zahl fehlt hier?',
    last: { row: 'In dieser Reihe fehlt nur noch eine Zahl.', column: 'In dieser Spalte fehlt nur noch eine Zahl.', block: 'In diesem Viereck fehlt nur noch eine Zahl.' },
    first: (size) => `Jetzt die leeren Felder: Jede Zahl von 1 bis ${size} nur einmal in jeder Reihe, Spalte und jedem Viereck.`,
    // how it goes, shown on the board itself
    steps: { sum: 'Rechne aus, was im gelben Feld steht.', key: 'Tippe auf die richtige Zahl.', empty: 'Leere Felder: Jede Zahl steht in jeder Reihe, Spalte und jedem Viereck nur einmal.' },
    given: 'Diese Zahl steht schon fest.',
    choose: 'Tippe auf ein leeres Feld.',
    // a wrong number
    missed: (text, value) => `${text} ist nicht ${value}. Versuch es noch einmal!`,
    missedGap: (value) => `Mit ${value} stimmt die Aufgabe nicht. Versuch es noch einmal!`,
    there: { row: (value) => `Die ${value} steht schon in dieser Reihe.`, column: (value) => `Die ${value} steht schon in dieser Spalte.`, block: (value) => `Die ${value} steht schon in diesem Viereck.` },
    early: 'Das kann man hier noch nicht wissen. Mach zuerst dieses Feld!',
    onlyHere: { row: 'Eine Zahl passt in dieser Reihe nur hier. Welche?', column: 'Eine Zahl passt in dieser Spalte nur hier. Welche?', block: 'Eine Zahl passt in diesem Viereck nur hier. Welche?' },
    // why it is this number
    why: {
        only: (others, value) => `In Reihe, Spalte und Viereck stehen schon ${others}. Also bleibt die ${value}.`,
        last: { row: (value) => `In dieser Reihe fehlt nur noch die ${value}.`, column: (value) => `In dieser Spalte fehlt nur noch die ${value}.`, block: (value) => `In diesem Viereck fehlt nur noch die ${value}.` },
        place: { row: (value) => `In dieser Reihe passt die ${value} nur hier.`, column: (value) => `In dieser Spalte passt die ${value} nur hier.`, block: (value) => `In diesem Viereck passt die ${value} nur hier.` },
    },
    right: ['Richtig!', 'Genau!', 'Stimmt!'],
    solved: (left) => (left ? `Geschafft, jede Zahl passt! Noch ${left} ${left === 1 ? 'Sudoku' : 'Sudokus'}.` : 'Geschafft, jede Zahl passt!'),
    tip: 'Tipp',
    on: 'Weiter',
    won: (name, right, all) => `${right} von ${all} Zahlen gleich richtig! ${name} freut sich.`,
    lost: (name, right, all, needed) => `Alle Felder sind voll! ${right} von ${all} waren gleich richtig. Schaffst du ${needed}? ${name} hilft mit.`,
};
