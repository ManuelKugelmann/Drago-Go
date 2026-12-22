// "Verliebte Zahlen": which sums a grade pairs up, one entry per board of a round.
// target: what two numbers in love make together; step: the numbers are multiples of it.
// Grade 1 knows numbers to 20, grade 2 to 100, grade 3 to 1000 (LehrplanPLUS Grundschule Mathematik).
export const LOVERS_BY_GRADE = [
    { from: 1, boards: [{ target: 10, step: 1 }, { target: 10, step: 1 }] },
    { from: 2, boards: [{ target: 20, step: 1 }, { target: 100, step: 10 }] },
    { from: 3, boards: [{ target: 100, step: 5 }, { target: 100, step: 1 }] },
    { from: 4, boards: [{ target: 100, step: 1 }, { target: 1000, step: 50 }] },
];

// The largest number a grade reckons with. While the class has not had this year's larger numbers yet
// (topic `math:range` closed), the grade below counts.
export const LOVERS_RANGE = [{ from: 1, most: 20 }, { from: 2, most: 100 }, { from: 3, most: 1000 }];
export const RANGE_TOPIC = 'math:range';

export const LOVERS_TEXT = {
    ask: (target) => `Welche zwei Zahlen ergeben zusammen ${target}? Tippe beide an!`,
    partner: (number, target) => `Welche Zahl ergibt mit ${number} zusammen ${target}?`,
    right: (a, b, target) => `${a} + ${b} = ${target}. Die beiden sind verliebt!`,
    wrong: (a, b, sum) => `${a} + ${b} = ${sum}. Das passt noch nicht. Probier es nochmal!`,
    teach: (target) => `Zwei Zahlen sind verliebt, wenn sie zusammen ${target} ergeben. Tippe eine Zahl an!`,
    won: (name) => `Alle Paare haben sich gefunden! ${name} freut sich.`,
    misses: (wrong, allowed) => `Nicht gepasst: ${wrong} · bis ${allowed} ist alles gut`,
    again: (wrong, allowed, name) => `Alle Paare haben sich gefunden! ${wrong}-mal hat es nicht gepasst. Schaffst du es mit höchstens ${allowed}? ${name} spielt gern nochmal mit.`,
};
