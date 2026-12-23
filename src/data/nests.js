// "Zahlennester" (src/games/nests): which numbers lie on a board and how they are put together, by grade.
// boards: one entry for every board of a round. numbers: each of them lies once in every row and column, so they also set the
//   size of the board. The numbers are chosen for what has to be practised: 3, 6, 7, 8 are the hard corner of the times table.
// kinds: how often a nest adds, takes away (the larger minus the smaller), multiplies or divides (the larger by the smaller).
// large: how often a nest holds three instead of two. single: how many cells lie open from the start.
// looks: how many looks at the board it takes, at least and at most (rules.js, look()).
// fractions: the numbers are quarters.
// without: laid over a board while the class has not had a topic of the running year (src/data/topics.js).
const SMALL = [1, 2, 3], TO_FOUR = [1, 2, 3, 4];

export const NESTS_BY_GRADE = [
    {
        from: 1,
        boards: [
            { numbers: SMALL, kinds: { plus: 1 }, large: 0.2, single: 2, looks: [1, 2] },
            { numbers: SMALL, kinds: { plus: 1 }, large: 0.4, single: 1, looks: [2, 3] },
            { numbers: [3, 4, 5], kinds: { plus: 1 }, large: 0.4, single: 1, looks: [2, 4] },
        ],
    },
    {
        from: 2,
        boards: [
            { numbers: [10, 20, 30], kinds: { plus: 1 }, large: 0.4, single: 1, looks: [2, 3] },
            { numbers: [2, 5, 10], kinds: { times: 2, plus: 1 }, large: 0, single: 1, looks: [2, 4], without: { 'math:times': { numbers: [6, 7, 9], kinds: { plus: 1 } } } },
            { numbers: TO_FOUR, kinds: { plus: 3, minus: 1 }, large: 0.3, single: 3, looks: [3, 5] },
        ],
    },
    {
        from: 3,
        boards: [
            { numbers: [4, 6, 7], kinds: { times: 1 }, large: 0, single: 1, looks: [2, 4] },
            { numbers: TO_FOUR, kinds: { plus: 3, times: 2, minus: 1 }, large: 0.4, single: 2, looks: [4, 6] },
        ],
    },
    {
        from: 4,
        boards: [
            { numbers: [3, 6, 7, 8], kinds: { times: 3, plus: 1 }, large: 0, single: 2, looks: [3, 6] },
            { numbers: TO_FOUR, kinds: { plus: 2, times: 3, minus: 1, divide: 1 }, large: 0.4, single: 1, looks: [4, 8] },
        ],
    },
    {
        from: 5,
        boards: [
            { numbers: [-3, -1, 2, 4], kinds: { plus: 3, times: 1 }, large: 0.4, single: 2, looks: [3, 6], without: { 'math:negativeSums': { numbers: [15, 25, 40, 60], kinds: { plus: 1 } }, 'math:negativeTimes': { kinds: { plus: 1 } } } },
            { numbers: [1, 2, 3, 4, 5], kinds: { plus: 3, times: 3, minus: 1, divide: 1 }, large: 0.4, single: 5, looks: [4, 8] },
        ],
    },
    {
        from: 6,
        boards: [
            { numbers: [1, 2, 3, 4], fractions: true, kinds: { plus: 3, minus: 1 }, large: 0.4, single: 2, looks: [3, 6], without: { 'math:fractionSums': { numbers: [-3, -1, 2, 4], fractions: false, kinds: { plus: 1 } } } },
            { numbers: [1, 2, 3, 4, 5], kinds: { plus: 2, times: 3, minus: 1, divide: 1 }, large: 0.5, single: 3, looks: [5, 9] },
        ],
    },
    {
        from: 7,
        boards: [
            { numbers: [-4, -2, 3, 5], kinds: { times: 3, plus: 2 }, large: 0.4, single: 1, looks: [3, 7], without: { 'math:negativeTimes': { kinds: { plus: 1 } } } },
            { numbers: [2, 3, 5, 7, 11], kinds: { plus: 2, times: 3, minus: 1 }, large: 0.4, single: 3, looks: [5, 9] },
        ],
    },
];

export const NESTS_TEXT = {
    goal: (tips) => `Schaffst du es mit höchstens ${tips} Tipps?`,
    board: (now, all) => `Brett ${now} von ${all}`,
    rule: 'Jede Zahl einmal in Reihe und Spalte',
    teach: 'Tippe auf ein Feld und dann auf ein Ei mit der Zahl!',
    choose: 'Tippe zuerst auf ein Feld.',
    fixed: 'Dieses Ei bleibt liegen.',
    // what the nest under the finger wants
    wants: {
        plus: (target) => `Dieses Nest: zusammen ${target}`,
        times: (target) => `Dieses Nest: malgenommen ${target}`,
        minus: (target) => `Dieses Nest: große minus kleine Zahl ist ${target}`,
        divide: (target) => `Dieses Nest: große durch kleine Zahl ist ${target}`,
    },
    off: (sum, target) => `${sum}, aber das Nest will ${target}.`,
    twice: (number) => `Hier in der Linie liegt schon eine ${number}.`,
    right: ['Das Nest stimmt!', 'Genau, das passt!', 'Richtig, die liegen gut!'],
    solved: ['Alle Nester stimmen!', 'Geschafft, alles passt!'],
    tip: (number) => `Hier gehört die ${number} hin.`,
    won: (name, tips) => (tips ? `Alle Nester sind voll, mit ${tips} ${tips === 1 ? 'Tipp' : 'Tipps'}! ${name} freut sich.` : `Alle Nester sind voll, ganz ohne Tipp! ${name} staunt.`),
    lost: (name, tips, most) => `Alle Nester sind voll! ${tips} Tipps haben geholfen. Magst du es mit höchstens ${most} versuchen? ${name} hilft mit.`,
};
