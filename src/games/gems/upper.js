// What lies on the stones of "Drachensteine" from class 5 on: one number written with powers, below 0, as a fraction, a comma number and a percentage,
// or with roots and logarithms. Pure. A kind of board is { values: what its classes can be worth, plain(value): the stone that says it outright,
// forms(value): [{ texts, needs? }], one group for every kind of writing; needs: the topic a class must have had for it }.
import { MINUS, decimal, whole } from '../../tasks/notation.js';

const GAP = '\u00a0';
const LONGEST = 5; // signs on a stone; "log₂16" has one more, its small number is narrow
const range = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
const short = (texts) => texts.filter((text) => text.length <= LONGEST);
const HIGH = { 2: '²', 3: '³', 4: '⁴', 5: '⁵' };

const SQUARES = range(2, 10).map((root) => [root, 2]);
const POWERS = [...SQUARES, [2, 3], [3, 3], [2, 4], [2, 5]].map(([root, high]) => ({ text: `${root}${HIGH[high]}`, worth: root ** high }));
const ROOTS = range(2, 10).map((root) => ({ text: `√${root * root}`, worth: root }));
// what makes the value out of parts whose worth is known: as they are, with a little more, with a little less, and as many times
const alone = (parts, value) => parts.filter(({ worth }) => worth === value).map(({ text }) => text);
const more = (parts, value) => parts.filter(({ worth }) => value - worth >= 1 && value - worth <= 9).map(({ text, worth }) => `${text}+${value - worth}`);
const less = (parts, value) => parts.filter(({ worth }) => worth - value >= 1 && worth - value <= 9).map(({ text, worth }) => `${text}${MINUS}${worth - value}`);
const times = (parts, value) => parts.filter(({ worth }) => value % worth === 0 && value / worth >= 2 && value / worth <= 9).map(({ text, worth }) => `${value / worth}·${text}`);
const madeOf = (parts, value) => [alone, more, less, times].map((way) => ({ texts: short(way(parts, value)) }));

// 3−8, −2−3 and −8+3 are −5
const belowForms = (value) => [
    { texts: range(1, value < 0 ? 9 : 15).filter((first) => first > value).map((first) => `${first}${MINUS}${first - value}`) },
    { texts: range(1, 9).filter((first) => -value - first > 0).map((first) => `${MINUS}${first}${MINUS}${-value - first}`) },
    { texts: range(1, 9).filter((second) => second - value > 0).map((second) => `${MINUS}${second - value}+${second}`) },
];
// −3·4 and −24:2 are −12
const signedForms = (value) => [
    ...belowForms(value),
    { texts: range(2, 9).filter((factor) => value < 0 && value % factor === 0 && -value / factor >= 2 && -value / factor <= 10).map((factor) => `${whole(value / factor)}·${factor}`), needs: 'math:negativeTimes' },
    { texts: range(2, 9).filter((by) => value < 0 && -value * by < 100).map((by) => `${whole(value * by)}:${by}`), needs: 'math:negativeTimes' },
].map((group) => ({ ...group, texts: short(group.texts) }));

const PARTS = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]], partOf = (value) => PARTS.find(([top, bottom]) => top / bottom === value);
const partForms = (value) => {
    const [top, bottom] = partOf(value), cents = Math.round(value * 100);
    return [
        { texts: range(2, 20 / bottom).map((by) => `${top * by}/${bottom * by}`) },
        { texts: [decimal(cents), ...(cents % 10 ? [] : [`${decimal(cents)}0`])] },
        { texts: [`${cents}${GAP}%`], needs: 'math:percent' },
    ];
};

const LOW = { 2: '₂', 3: '₃', 5: '₅' };
const logs = (value) => Object.keys(LOW).map(Number).filter((base) => base ** value < 100).map((base) => `log${LOW[base]}${base ** value}`);
const FEW = 5; // writings a number on a board of powers has at least
const count = (groups) => groups.reduce((sum, { texts }) => sum + texts.length, 0);

export const UPPER = {
    powers: { values: range(8, 60).filter((value) => count(madeOf(POWERS, value)) >= FEW), plain: String, forms: (value) => madeOf(POWERS, value) },
    below: { values: [...range(-9, -2), ...range(2, 5)], plain: whole, forms: belowForms },
    signed: { values: [-24, -20, -18, -16, -12, -10, -8, -6, ...range(2, 5)], plain: whole, forms: signedForms },
    parts: { values: PARTS.map(([top, bottom]) => top / bottom), plain: (value) => partOf(value).join('/'), forms: partForms },
    roots: { values: range(2, 9), plain: String, forms: (value) => madeOf(ROOTS, value) },
    logs: { values: range(2, 6), plain: String, forms: (value) => [{ texts: logs(value), needs: 'math:logValue' }, ...madeOf(ROOTS, value)] },
};
