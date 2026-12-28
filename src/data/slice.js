// "Obstsalat": what the orders ask for. Every order is one line: from which grade to which, how its fruit is made
// (make: a maker in games/slice/rules.js), and what it needs to have come up at school (needs: a task kind of data/topics.js).
// counts: the chapter of the exercise book a full bowl counts for where the line needs none (src/tasks/chapters.js); lines that mix kinds count for none (counts: false where such a line needs a topic).
// sign: the few words that stay in sight; ask: what the dragon says.
export const ORDERS = {
    math: [
        { from: 1, to: 1, make: 'result', most: 10 },
        { from: 1, to: 2, make: 'even' },
        { from: 1, to: 1, make: 'result', most: 20, least: 11, needs: 'overTen', counts: false }, // 8 + 5 goes over the ten, 13 + 4 does not: a bowl of both counts for no chapter
        { from: 2, to: 2, make: 'result', most: 60, least: 20 },
        { from: 2, to: 2, make: 'row', rows: [2, 5, 10], needs: 'times' },
        { from: 3, to: 5, make: 'row', rows: [3, 4, 6, 7, 8, 9], counts: 'times' },
        { from: 3, to: 6, make: 'result', values: [12, 16, 18, 20, 24, 30, 32, 36, 40, 42, 48], times: true },
        { from: 5, to: 8, make: 'divisors', of: [24, 30, 36, 40, 42, 48, 54, 60, 72] },
        { from: 5, to: 13, make: 'squares', most: 12 },
        { from: 5, to: 13, make: 'primes', most: 60 },
        { from: 5, to: 9, make: 'negative', needs: 'negativeSums' },
        { from: 6, to: 13, make: 'fraction', of: [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]], needs: 'shortenFraction' },
        { from: 6, to: 13, make: 'power', needs: 'power' },
        { from: 9, to: 13, make: 'root', needs: 'squareRoot' },
    ],
    german: [
        { from: 1, to: 3, make: 'article', needs: 'article' },
        { from: 2, to: 5, make: 'wordKind', needs: 'wordKind' },
        { from: 2, to: 13, make: 'spelling', needs: 'spelling' },
        { from: 5, to: 13, make: 'wordKindMore', needs: 'wordKindMore' },
    ],
    english: [
        { from: 3, to: 6, make: 'topic', counts: 'topic' },
        { from: 3, to: 13, make: 'match' },
        { from: 5, to: 13, make: 'past', needs: 'irregularPast' },
    ],
    italian: [
        { from: 3, to: 13, make: 'topic', counts: 'italianTopic' },
        { from: 3, to: 13, make: 'match' },
    ],
};

// Powers and roots that come to the same number.
export const POWERS = {
    16: ['4²', '2⁴', '2 · 8', '32 : 2', '20 − 4', '4 · 4'],
    64: ['8²', '4³', '2⁶', '8 · 8', '128 : 2', '4 · 16'],
    81: ['9²', '3⁴', '9 · 9', '3 · 27', '100 − 19', '162 : 2'],
    100: ['10²', '4 · 25', '200 : 2', '5 · 20', '10 · 10', '64 + 36'],
};
export const POWERS_NEAR = [['3²', 9], ['5²', 25], ['2³', 8], ['2⁵', 32], ['3³', 27], ['6²', 36], ['7²', 49], ['5³', 125], ['10³', 1000], ['11²', 121], ['4 · 2', 8], ['8 · 2', 16], ['6 · 6', 36], ['9 · 2', 18], ['3 · 4', 12]];
export const ROOTS = {
    3: ['√9', '9 : 3', '√36 : 2', '√81 : 3', '√16 − 1', '√4 + 1'],
    4: ['√16', '√64 : 2', '√4 · 2', '√100 − 6', '√9 + 1', '√144 : 3'],
    6: ['√36', '√9 · 2', '√144 : 2', '√25 + 1', '√81 − 3', '√4 · 3'],
};
export const ROOTS_NEAR = [['√25', 5], ['√49', 7], ['√64', 8], ['√100', 10], ['√4', 2], ['√121', 11], ['√81', 9], ['√100 : 2', 5], ['√16 · 2', 8], ['√49 + 1', 8]];

// English words by what they are about: a word stands only where nobody could put it elsewhere (chicken, duck, orange, fish are left out), and never beside
// its own plural or a word made of it (boot and boots, board and blackboard), nor one that reads like a word of another group (ant and aunt, pear and bear).
// also: groups a word could be put into as well; it is never dealt as a wrong one there. Enough words that a second week of playing brings new ones.
const topic = (group, words, also = {}) => words.split(' ').map((text) => ({ text, group, ...(also[text] ? { also: also[text] } : {}) }));
export const ENGLISH_TOPICS = [
    ...topic('Tiere', 'dog cat bird horse mouse cow pig frog monkey lion bear snake rabbit sheep tiger elephant wolf fox turtle crocodile penguin owl snail whale shark parrot butterfly bee spider', { dog: ['Familie'], cat: ['Familie'], rabbit: ['Essen'] }),
    ...topic('Essen', 'apple bread cheese egg cake soup rice juice butter milk banana potato tomato carrot lemon strawberry cherry grape onion meat honey sausage peach cucumber plum pumpkin salt tea breakfast', { egg: ['Tiere'], milk: ['Tiere'], honey: ['Tiere'] }),
    ...topic('Farben', 'red blue green yellow black white brown pink grey purple'),
    ...topic('Zahlen', 'one two three four five six seven eight nine ten eleven twelve'),
    ...topic('Kleidung', 'shoe jacket hat dress shirt trousers socks skirt scarf jeans gloves boots cap coat'),
    ...topic('Körper', 'hand eye nose ear mouth foot leg head arm hair finger knee tooth tongue face tummy shoulder'),
    ...topic('Schule', 'book pen pencil desk teacher ruler blackboard classroom homework pupil rubber paper scissors'),
    ...topic('Familie', 'mother father brother sister grandma grandpa aunt uncle baby cousin parents'),
];

/** What the dragon says about a topic; the rest is made in the rules. */
export const WHY_KIND = { Verb: 'ein Verb: Das kann man tun.', Adjektiv: 'ein Adjektiv: So kann etwas sein.' };
