// A sum whose answer already stands in it ("f(x) = 18 + 4 : x;  Grenzwert für x → +∞" -> 18): whoever takes one of its other numbers has made the mistake
// that lies nearest, and with one of them on offer "the number I have just read" is no way to the right one. Pure.
const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** -> the whole numbers that can be read in a question, in their order, each once: the raised ones too; parts of a decimal are none, a large number is one. */
export function numbersIn(question) {
    const plain = question.replace(/(?<=\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (raised) => ` ${[...raised].map((digit) => RAISED.indexOf(digit)).join('')} `);
    return [...new Set((plain.match(/(?<![\d,])\d+(?![\d,])/g) ?? []).map(Number))];
}

/** -> the other numbers of the question; none where the answer is not among them. */
export function othersInQuestion(question, answer) {
    const numbers = numbersIn(question);
    return numbers.includes(answer) ? numbers.filter((each) => each !== answer) : [];
}
