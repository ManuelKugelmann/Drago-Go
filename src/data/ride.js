// "Reihen-Rutsch" (src/games/ride): the sequences a ride collects from class 10 on, beside the rows of the times tables and the kinds of numbers
// (squares, cubes, powers of two: src/games/number-kinds.js). A term stands on the signpost; the numbers on the hill are its values for n = 1, 2, 3 …
// times, plus: times · n + plus, for n = 1 to 10 like a row of the times tables. first, base: first · baseⁿ, for n = 1 to `terms` (three digits at the most).
export const RIDE_SEQUENCES = [
    { times: 3, plus: 2 },
    { times: 4, plus: -1 },
    { times: 5, plus: 3 },
    { times: 6, plus: -5 },
    { times: 7, plus: 4 },
    { first: 3, base: 2, terms: 8 },
    { first: 5, base: 2, terms: 7 },
];

// From which class on a ride offers what, and where its numbers count in the exercise book (the class must have had that chapter: storage/learned.js).
export const RIDE_KINDS = {
    squares: { from: 5, chapter: 'math:power' },
    cubes: { from: 8, chapter: 'math:power' },
    twos: { from: 8, chapter: 'math:power' },
    line: { from: 10, chapter: 'math:functionValue' }, // times · n + plus
    growth: { from: 10, chapter: 'math:growth' }, // first · baseⁿ
};
