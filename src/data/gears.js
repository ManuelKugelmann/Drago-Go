// "Räderwerk" (src/games/gears): an old machine of wood on the wall of a cavern. What a grade gets, and what the dragon says.
//
// What is learned, as the curriculum names it (lehrplanplus.bayern.de, read on 2026-12-27):
//   Grundschule HSU 1/2 6.2: building, and what makes a thing stand firm.
//   Grundschule HSU 3/4 6.1: the lever principle and the passing on of power by gear wheels; 6.2: the principle of balance (seesaw, beam scales).
//   Mittelschule NT 6 4.2: the law of the lever in sentences like "je weiter außen, desto …" and in tables of values, the golden rule of mechanics.
//   Gymnasium Physik 8 3.2: equilibrium of forces.
//   Mathematik as in curriculum.js: sums to 10, 20 and 100, the times tables and dividing, from grade 5 on several steps in one.
// Children look at the weight first and at the distance from about seven on, so the first two grades hang everything at the same distance.

/**
 * round: so many machines of each kind, eight together, at least half of them with a number that is typed.
 *   way    which way round does the last wheel turn?       wheels: [least, most] in the row
 *   gap    which wheels close the row, so that the last one follows its arrow? (one, two, three or four wheels between; all of them fit)
 *   turns  how often is the crank turned (or: does the big wheel turn)?  small: teeth of the wheel at the crank, ratio: the big one has so many times as many,
 *          big: turns of the big wheel, between: a wheel in the middle that changes nothing, uneven: pairs of teeth that do not go into each other
 *   sum    sacks at the same distance, one is still empty: how heavy must it be?  to: the most on one side, step, three: three sacks beside the empty one
 *   far    the same with distances: weight times hook on both sides.  weights: [least, most], left: sacks there, right: sacks beside the empty one
 *   twins  two empty sacks that weigh the same, an equation to be seen: how heavy is each?  forms: 'one' both on the right, 'two' one on each side; weights: [least, most] of the others
 *   hang   a full sack: at which hook does the beam stand level?  same: one sack on each side, as heavy as each other
 * needs: topics of the running year (topics.js); while the class has not had one of them `less` is taken instead of what is named there.
 */
export const GEARS_BY_GRADE = [
    { from: 1, round: { way: 2, gap: 1, sum: 4, hang: 1 }, way: { wheels: [2, 4] }, sum: { to: 10, step: 1 }, hang: { same: true, weights: [2, 9] } },
    { from: 2, round: { way: 1, gap: 1, turns: 2, sum: 3, hang: 1 }, way: { wheels: [3, 5] }, sum: { to: 100, step: 5 }, turns: { small: [8, 9, 10, 12], ratio: [2, 2], big: [1, 2] }, hang: { same: true, weights: [3, 20] },
        less: { 'math:range': { sum: { to: 20, step: 1 } }, 'math:times': { round: { way: 1, gap: 1, sum: 5, hang: 1 } } } },
    { from: 3, round: { way: 1, gap: 1, turns: 2, sum: 1, far: 2, hang: 1 }, way: { wheels: [3, 6] }, sum: { to: 100, step: 1 }, turns: { small: [6, 7, 8, 9, 10], ratio: [2, 6], big: [1, 2] },
        far: { weights: [2, 9], left: 1, right: 0 }, hang: { weights: [2, 9], left: 1, right: 0 } },
    { from: 4, round: { way: 1, gap: 1, turns: 3, far: 2, hang: 1 }, way: { wheels: [4, 6] }, turns: { small: [6, 7, 8, 9, 10], ratio: [2, 6], big: [2, 4] },
        far: { weights: [2, 12], left: 1, right: 0 }, hang: { weights: [2, 12], left: 1, right: 0 } },
    { from: 5, round: { way: 1, gap: 1, turns: 2, far: 3, hang: 1 }, way: { wheels: [5, 6] }, turns: { small: [6, 7, 8, 9, 12], ratio: [2, 5], big: [2, 5], between: true },
        far: { weights: [2, 12], left: 2, right: 0 }, hang: { weights: [2, 12], left: 2, right: 0 } },
    { from: 7, round: { gap: 1, turns: 2, far: 2, twins: 2, hang: 1 }, twins: { forms: ['one'], weights: [2, 12] }, turns: { uneven: [[8, 12], [8, 20], [10, 15], [10, 25], [12, 16], [12, 18], [12, 30], [14, 21], [16, 24], [18, 24]], big: [2, 6], between: true },
        far: { weights: [2, 15], left: 2, right: 1 }, hang: { weights: [2, 15], left: 2, right: 1 }, less: { 'math:equation': { round: { gap: 1, turns: 2, far: 3, hang: 2 } } } },
    { from: 8, round: { turns: 2, far: 1, twins: 4, hang: 1 }, twins: { forms: ['one', 'two', 'two'], weights: [2, 12] }, turns: { uneven: [[8, 12], [8, 20], [10, 25], [12, 16], [12, 30], [14, 21], [16, 24], [16, 40], [18, 24], [18, 45], [20, 48]], big: [2, 6], between: true },
        far: { weights: [2, 15], left: 2, right: 1 }, hang: { weights: [2, 15], left: 2, right: 1 } },
];

// The chapters of the exercise book a machine can count for, in this order; which way a wheel turns counts for none.
const EQUATIONS = ['math:terms', 'math:equation', 'math:times'], GEARS_CHAPTERS = { turns: ['math:divide', 'math:linkedTerms', 'math:ruleOfThree'], sum: ['math:plus'], far: EQUATIONS, twins: ['math:equation'], hang: EQUATIONS };
/** The first of them the class has, or null. has: tells whether it has a chapter. */
export const gearsChapter = (kind, has) => GEARS_CHAPTERS[kind]?.find(has) ?? null;

/** What stands behind the little gate, another thing at every machine: [picture of public/art/things, how wide, in shares of the gate]. */
export const GEARS_BEHIND = [['lantern', 0.42], ['crystal-1', 0.42], ['crystal-3', 0.42], ['crystal-5', 0.42], ['ember-lantern', 0.66], ['material-crystal', 0.8], ['supply-honey', 0.72], ['book-red', 0.84], ['food-nut', 0.8], ['nest', 0.9], ['room-teddy', 0.8], ['toy-ball', 0.72], ['kite', 0.6], ['map', 0.8]];

const wheels = (many) => (many === 1 ? '1 Rad' : `${many} Rädern`), often = (many) => (many === 1 ? 'einmal' : `${many}-mal`);
const SIDES = { left: 'Links', right: 'Rechts' }, ROUND = { 1: 'rechts herum', [-1]: 'links herum' };

export const GEARS_TEXT = {
    // the question of a machine
    way: () => 'Wohin dreht sich das letzte Rad?',
    gap: () => 'Das letzte Rad soll dem Pfeil folgen. Welche Räder fehlen?',
    turns: ({ ask, given }) => (ask === 'crank' ? `Das große Rad soll sich ${often(given)} drehen. Wie oft kurbelst du?` : `Du kurbelst ${often(given)}. Wie oft dreht sich das große Rad?`),
    sum: () => 'Mach den Balken gerade: Wie schwer muss der leere Sack sein?',
    far: () => 'Mach den Balken gerade: Wie schwer muss der leere Sack sein?',
    twins: () => 'Mach den Balken gerade: Wie schwer muss jeder leere Sack sein?',
    hang: () => 'Mach den Balken gerade: An welchen Haken muss der Sack?',
    right: ['Genau!', 'Es läuft!', 'Richtig!', 'Super!'],
    // why it was not right: what the machine has just shown
    whyWay: 'Zwei Räder, die sich berühren, drehen sich immer entgegengesetzt.',
    whyGap: 'So läuft das letzte Rad falsch herum. Nachbarn drehen sich entgegengesetzt.',
    whyCrank: ({ given, small, need, big, teeth }) => `Du hast ${given} · ${small} = ${given * small} Zähne weitergedreht. Das große Rad braucht ${need === 1 ? teeth : `${need} · ${teeth} = ${big}`}.`,
    whyBig: ({ given, turned, small, teeth }) => `Du drehst ${turned} · ${small} = ${turned * small} Zähne weiter. ${given === 1 ? `Einmal herum sind ${teeth}` : `${given}-mal herum sind ${given} · ${teeth} = ${given * teeth}`}.`,
    whyPull: ({ left, right, side, far }) => `Links ${left}, rechts ${right}. ${SIDES[side]} ${far ? 'zieht mehr' : 'ist schwerer'}.`,
    whyHook: ({ left, right }) => `Links Haken ${left}, rechts Haken ${right}. Weiter außen zieht der Sack mehr.`,
    // the solution with its reason
    soWay: ({ many, way }) => `${many} Räder, bei jedem wechselt die Richtung: Das letzte dreht sich ${ROUND[way]}.`,
    soGap: ({ many }) => `Mit ${wheels(many)} dazwischen dreht sich das letzte ${many % 2 ? 'wie die Kurbel' : 'andersherum als die Kurbel'}.`,
    soCrank: ({ given, small, teeth, answer }) => (given === 1 ? `${teeth} : ${small} = ${answer}. Nach ${often(answer)} Kurbeln ist das große Rad einmal herum.` : `${given} · ${teeth} = ${given * teeth} Zähne, ${given * teeth} : ${small} = ${answer}. Also ${often(answer)} kurbeln.`),
    soBig: ({ given, small, teeth, answer }) => `${given} · ${small} = ${given * small} Zähne, ${given * small} : ${teeth} = ${answer}. Es dreht sich ${often(answer)}.`,
    soPull: ({ left, right }) => `Links ${left}, rechts ${right}: Der Balken steht gerade.`,
    soTwins: ({ left, right, less, than, many, rest, answer }) => `${left} = ${right}.${less ? ` Beide minus ${less}: ${than}.` : ''} Also ${many === 1 ? '' : `${many} · x = ${rest} und `}x = ${answer}.`,
    soHook: 'Gleich schwer und gleich weit weg: Der Balken steht gerade.',
    // the first time: what is what, on the things themselves
    first: {
        crank: 'Hier wird gekurbelt. Ein Rad schiebt das nächste an.',
        arrow: 'Das letzte Rad soll sich so herum drehen, dann geht das Tor auf.',
        teeth: 'Die Zahl sagt, wie viele Zähne ein Rad hat.',
        push: (many) => `Einmal kurbeln schiebt ${many} Zähne weiter.`,
        sack: 'Die Zahl sagt, wie schwer ein Sack ist.',
        hooks: 'Weiter außen zieht ein Sack mehr: Gewicht mal Haken.',
        same: 'Weiter außen zieht ein Sack mehr.',
        twins: 'Die leeren Säcke sind alle gleich schwer: jeder wiegt x.',
    },
    won: (name, right, all) => `Das alte Räderwerk läuft wieder! ${right} von ${all} gleich beim ersten Mal.`,
    lost: (name, right, all, needed) => `${right} von ${all} gleich beim ersten Mal. Schaffst du ${needed}?`,
    // on the machine
    teeth: 'Zähne', times: (many) => `${many}-mal`,
    // read out
    turnLeft: 'links herum', turnRight: 'rechts herum', set: (many) => (many === 1 ? '1 Rad' : `${many} Räder`), hook: (at) => `Haken ${at}`, sackOf: (weight) => `Sack ${weight}`,
};
