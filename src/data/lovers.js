// "Verliebte Zahlen": which sums a grade pairs up: for every board of a round the ones it can be, another one each time.
// target: what two numbers in love make together; step: the numbers are multiples of it.
// Grade 1 knows numbers to 20, grade 2 to 100, grade 3 to 1000 (LehrplanPLUS Grundschule Mathematik).
const by = (step, targets) => [...new Set(targets)].map((target) => ({ target, step }));
export const LOVERS_BY_GRADE = [
    { from: 1, boards: [by(1, [10]), by(1, [9, 11, 12, 13, 14, 15, 16, 18, 20])] },
    { from: 2, boards: [by(1, [15, 17, 18, 19, 20, 20]), [...by(10, [100, 100]), ...by(5, [50, 60, 80, 100])]] },
    { from: 3, boards: [[...by(5, [100]), ...by(1, [50, 100])], [...by(1, [100, 100]), ...by(10, [200]), ...by(50, [500, 1000]), ...by(100, [1000])]] },
    { from: 4, boards: [[...by(1, [100, 100]), ...by(5, [200])], [...by(50, [1000]), ...by(10, [500, 1000]), ...by(25, [1000])]] },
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
    // the game explains itself: the heart, two stones, the plate that counts
    steps: (target, allowed) => [`Im Herz steht die Zahl ${target}.`, `Tippe zwei Steine an, die zusammen ${target} ergeben.`, `Passt ein Paar nicht, zählt es hier. Bis ${allowed} ist alles gut.`],
    won: (name) => `Alle Paare haben sich gefunden! ${name} freut sich.`,
    misses: (wrong, allowed) => `Nicht gepasst: ${wrong} · bis ${allowed} ist alles gut`,
    again: (wrong, allowed, name) => `Alle Paare haben sich gefunden! ${wrong}-mal hat es nicht gepasst. Schaffst du es mit höchstens ${allowed}? ${name} spielt gern nochmal mit.`,
};
