// "Rechen-Trio": what the stones of a board hide, by grade. One entry per board of a game, in the order played.
// kind: how the three stones are read. 'plus' a + b = c and 'minus' c − a = b are the same three stones, as are
//       'times' a · b = c and 'divide' c : a = b: the child meets one fact from both sides.
// first, second: the numbers that are added or multiplied. No 0 and no 1 where it is multiplied: 1 · 7 = 7 would
//       make any two equal stones next to a 1 a sum, and 0 · n = 0 teaches nothing on a board.
// Ranges follow LehrplanPLUS: grade 1 counts to 20, grade 2 to 100 and meets the rows of 2, 5 and 10, grade 3 and 4
// know all rows, grade 4 multiplies tens; grade 5 goes on to the rows of 11 to 19 and to numbers below 0, grade 6 adds with a comma,
// from grade 7 on numbers below 0 are multiplied, too, from grade 8 on powers, from 9 on roots, and grade 12 adds logarithms.
// tenths: the numbers are tenths and are written with a comma.
// writes: what stands on the stones is made of the numbers, and the sign with it is another one. 'power': 3 is 2³, and 3 + 4 = 7 reads 2³ · 2⁴ = 2⁷; 'root': 12 is √12;
//         'log': 12 is ln 12, and 3 · 4 = 12 reads ln 3 + ln 4 = ln 12.
// chapter: of the exercise book, where it is not the kind.
// like: the example that stands above the board, where 3 + 4 = 7 or 3 · 4 = 12 would not show what is new.
const range = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);

const both = (from, to) => [...range(-to, -from), ...range(from, to)]; // the same numbers below 0, too
// One number below 0 and one above, and no 0 on any stone: with it any two equal stones would make a sum.
const BELOW = { first: range(-20, -1), second: range(1, 20), most: 20, chapter: 'negativeSums', like: { a: -3, b: 8, c: 5 } };
const SIGNED = { first: both(2, 9), second: both(2, 10), most: 90, chapter: 'negativeTimes', like: { a: -4, b: 3, c: -12 } };
const TENTHS = { first: range(2, 59), second: range(2, 40), most: 99, tenths: true, chapter: 'decimalSums', like: { a: 4, b: 8, c: 12 } };
const POWERS = { first: both(1, 7), second: range(2, 8), most: 12, writes: 'power', chapter: 'power' };
const ROOTS = { first: [2, 3, 5, 6, 7, 8, 10], second: [2, 3, 5, 6, 7, 11, 12], most: 120, writes: 'root', chapter: 'squareRoot', like: { a: 3, b: 5, c: 15 } };
const LOGS = { first: range(2, 9), second: range(2, 9), most: 72, writes: 'log', chapter: 'logRules' };
const LARGE = { first: range(11, 19), second: range(2, 9), most: 171 };
const TIMES_LARGE = { kind: 'times', ...LARGE }, DIVIDE_LARGE = { kind: 'divide', ...LARGE }, MINUS_LARGE = { kind: 'minus', first: range(110, 890, 10), second: range(20, 90, 10), most: 1000 };

const OF_ROOTS = [{ kind: 'times', ...ROOTS }, { kind: 'minus', ...POWERS }, { kind: 'divide', ...ROOTS }];

const TO_TEN = { kind: 'plus', first: range(1, 9), second: range(1, 9), most: 10 }, BACK_IN_TEN = { ...TO_TEN, kind: 'minus' };

// without: the boards as long as the class has not had a topic of the running year (src/data/topics.js); the first that is missing counts.
export const TRIO_BY_GRADE = [
    {
        fromGrade: 1,
        boards: [
            TO_TEN,
            { kind: 'plus', first: range(1, 10), second: range(1, 10), most: 20 },
            { kind: 'minus', first: range(1, 10), second: range(1, 10), most: 20 },
        ],
        without: { 'math:range': [TO_TEN, BACK_IN_TEN, TO_TEN], 'math:overTen': [TO_TEN, BACK_IN_TEN, { kind: 'plus', first: range(10, 19), second: range(1, 9), most: 20 }] },
    },
    {
        fromGrade: 2,
        boards: [
            { kind: 'plus', first: range(10, 90), second: range(1, 9), most: 100 },
            { kind: 'minus', first: range(10, 90), second: range(1, 9), most: 100 },
            { kind: 'times', first: [2, 5, 10], second: range(2, 10), most: 100 },
        ],
    },
    {
        fromGrade: 3,
        boards: [
            { kind: 'times', first: range(2, 9), second: range(2, 10), most: 100 },
            { kind: 'divide', first: range(2, 9), second: range(2, 10), most: 100 },
            { kind: 'minus', first: range(11, 89), second: range(2, 9), most: 100 },
        ],
    },
    {
        fromGrade: 4,
        boards: [
            { kind: 'times', first: range(3, 9), second: range(3, 10), most: 100 },
            { kind: 'divide', first: range(3, 9), second: range(3, 10), most: 100 },
            { kind: 'times', first: range(20, 90, 10), second: range(2, 9), most: 810 },
        ],
    },
    {
        fromGrade: 5,
        boards: [TIMES_LARGE, { kind: 'plus', ...BELOW }, DIVIDE_LARGE],
        without: { 'math:negativeSums': [TIMES_LARGE, MINUS_LARGE, DIVIDE_LARGE] },
    },
    {
        fromGrade: 6,
        boards: [{ kind: 'plus', ...TENTHS }, { kind: 'minus', ...BELOW }, { kind: 'minus', ...TENTHS }],
        without: { 'math:decimalSums': [TIMES_LARGE, { kind: 'minus', ...BELOW }, DIVIDE_LARGE] },
    },
    {
        fromGrade: 7,
        boards: [{ kind: 'times', ...SIGNED }, { kind: 'minus', ...TENTHS }, { kind: 'divide', ...SIGNED }],
        without: { 'math:negativeTimes': [{ kind: 'minus', ...BELOW }, { kind: 'plus', ...TENTHS }, DIVIDE_LARGE] },
    },
    { fromGrade: 8, boards: [{ kind: 'times', ...SIGNED }, { kind: 'plus', ...POWERS }, { kind: 'divide', ...SIGNED }], without: { 'math:power': [{ kind: 'times', ...SIGNED }, { kind: 'minus', ...TENTHS }, { kind: 'divide', ...SIGNED }] } },
    { fromGrade: 9, boards: OF_ROOTS, without: { 'math:squareRoot': [{ kind: 'times', ...SIGNED }, { kind: 'plus', ...POWERS }, { kind: 'minus', ...POWERS }] } },
    { fromGrade: 12, boards: [{ kind: 'times', ...LOGS }, { kind: 'minus', ...POWERS }, { kind: 'divide', ...LOGS }], without: { 'math:logRules': OF_ROOTS } },
];
