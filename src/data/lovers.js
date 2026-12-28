// "Verliebte Zahlen": which sums a grade pairs up: for every board of a round the ones it can be, another one each time.
// target: what two numbers in love make together; step: the numbers are multiples of it.
// Grade 1 knows numbers to 20, grade 2 to 100, grade 3 to 1000 (LehrplanPLUS Grundschule Mathematik).
// needs: a topic the class must have had for this board. In class 1 the pairs that make 11 to 18 go over the ten (5 + 7), those that make 20 do not (13 + 7).
const by = (step, targets, needs) => [...new Set(targets)].map((target) => ({ target, step, ...(needs && { needs }) }));
export const LOVERS_BY_GRADE = [
    { from: 1, boards: [by(1, [10]), [...by(1, [20]), ...by(1, [11, 12, 13, 14, 15, 16, 18], 'math:overTen')]] },
    { from: 2, boards: [by(1, [15, 17, 18, 19, 20, 20]), [...by(10, [100, 100]), ...by(5, [50, 60, 80, 100])]] },
    { from: 3, boards: [[...by(5, [100]), ...by(1, [50, 100])], [...by(1, [100, 100]), ...by(10, [200]), ...by(50, [500, 1000]), ...by(100, [1000])]] },
    { from: 4, boards: [[...by(1, [100, 100]), ...by(5, [200])], [...by(50, [1000]), ...by(10, [500, 1000]), ...by(25, [1000])]] },
];

// The largest number a grade reckons with. While the class has not had this year's larger numbers yet
// (topic `math:range` closed), the grade below counts; before class 1 has had the numbers to 20, that is 10.
export const LOVERS_RANGE = [{ from: 0, most: 10 }, { from: 1, most: 20 }, { from: 2, most: 100 }, { from: 3, most: 1000 }];
export const RANGE_TOPIC = 'math:range';

export const LOVERS_TEXT = {
    ask: (target) => `Welche zwei Zahlen ergeben zusammen ${target}? Tippe beide an!`,
    askShort: (target) => `Welche zwei ergeben ${target}? Tippe beide an!`, // where the bubble is small
    partner: (number, target) => `Welche Zahl ergibt mit ${number} zusammen ${target}?`,
    right: (a, b, target) => `${a} + ${b} = ${target}. Die beiden sind verliebt!`,
    wrong: (a, b, sum) => `${a} + ${b} = ${sum}. Das passt noch nicht. Probier es nochmal!`,
    // the game explains itself: the heart, two stones
    steps: (target) => [`Im Herz steht die Zahl ${target}.`, `Tippe zwei Steine an, die zusammen ${target} ergeben.`],
    won: (name) => `Alle Paare haben sich gefunden! ${name} freut sich.`,
    tries: (left) => (left === 1 ? 'Noch 1 Versuch' : `Noch ${left} Versuche`), // what the lamps say, for who cannot see them
    again: (wrong, allowed, name) => `Alle Paare haben sich gefunden! ${wrong}-mal hat es nicht gepasst. Schaffst du es mit höchstens ${allowed}? ${name} spielt gern nochmal mit.`,
    againShort: (wrong, allowed) => `${wrong}-mal hat es nicht gepasst. Schaffst du es mit höchstens ${allowed}?`, // where the bubble is small
};
