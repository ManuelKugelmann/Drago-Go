// "Rechen-Trio": what the stones of a board hide, by grade. One entry per board of a game, in the order played.
// kind: how the three stones are read. 'plus' a + b = c and 'minus' c − a = b are the same three stones, as are
//       'times' a · b = c and 'divide' c : a = b: the child meets one fact from both sides.
// first, second: the numbers that are added or multiplied. No 0 and no 1 where it is multiplied: 1 · 7 = 7 would
//       make any two equal stones next to a 1 a sum, and 0 · n = 0 teaches nothing on a board.
// Ranges follow LehrplanPLUS: grade 1 counts to 20, grade 2 to 100 and meets the rows of 2, 5 and 10, grade 3 and 4
// know all rows, grade 4 multiplies tens.
const range = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);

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
];
