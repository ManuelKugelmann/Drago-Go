// "Funkenfluss" (src/games/ember): what a grade meets, what a gate gives, how the sparks of a dragon look, and
// everything the player reads.

// clouds: how often a cloud of fluff comes down (seconds) and how thick it is (sparks it swallows when nobody is there).
// more: "Wo werden es am meisten?" – the gates carry "· 2" and "+ 30" and one gives the most. sparks: how many go in,
// times and plus: the ranges of the numbers on the gates. A grade without it has only tasks of the task engine.
export const EMBER_BY_GRADE = [
    { from: 1, clouds: { every: 11, size: 7 } },
    { from: 2, clouds: { every: 10, size: 8 }, more: { sparks: [3, 20], times: [2, 2], plus: [2, 30] } },
    { from: 3, clouds: { every: 9, size: 10 }, more: { sparks: [4, 40], times: [2, 5], plus: [5, 90] } },
    { from: 5, clouds: { every: 8, size: 11 }, more: { sparks: [12, 60], times: [2, 9], plus: [20, 300] } },
];
export const MORE_NEEDS = 'math:times'; // topic of grade 2 that has to be open for gates with "· 2"

// What a right gate gives, in turn. times: sparks that come out for each that went in. width: how broad they fly
// (share of the valley), speed: how fast (1 = as the river), seconds: how long it lasts.
export const GATE_GIFTS = [
    { id: 'burst', times: 3, width: 0.1, speed: 1.35, seconds: 1.4, label: '×3' },
    { id: 'wide', times: 3, width: 0.34, speed: 1.1, seconds: 1.9, label: 'Breit!' },
    { id: 'swift', times: 3, width: 0.05, speed: 1.9, seconds: 1.2, label: 'Schnell!' },
];
export const STREAK_BONUS = 0.2; // so much more for every right gate in a row before this one …
export const STREAK_MOST = 3; // … counted up to this many

// The shape of a spark by the dragon's category (drawn in src/games/ember/sprites.js).
export const SPARK_SHAPES = { ice: 'crystal', desert: 'star', forest: 'leaf', water: 'drop', fire: 'flame', mountain: 'gem' };

export const EMBER_TEXT = {
    start: 'Zieh den Funkenfluss mit dem Finger! Er macht das Grau wieder bunt.',
    goal: 'Bring die Funken bis ganz nach oben. Dann wacht das Grau auf!',
    steer: 'Zieh mit dem Finger nach links und rechts. Die Funken kommen mit!',
    feed: 'Welches Tor ist richtig? Tippe es an, dann sausen die Funken hinein!',
    ask: ['Welches Tor nehmen wir?', 'Ein Rätsel-Tor! Lenk die Funken hinein!', 'Oh, neue Tore! Welches passt?'],
    more: (sparks) => `${sparks} Funken. Wo werden es am meisten?`,
    right: ['Juhu, das Tor geht auf!', 'Hui, so viele Funken!', 'Das kitzelt! Noch so eins!', 'Richtig! Und ab geht die Post!'],
    streak: (count) => `${count} Tore hintereinander! Der Fluss wird riesig!`,
    wrong: (solution) => `Hoppla, das war ein Flusentor. ${solution}`,
    skipped: (solution) => `Das war knifflig. ${solution}`,
    solution: (answer) => `Richtig ist: ${answer}.`,
    cloud: 'Eine Flusenwolke! Lenk die Funken drauf!',
    caught: 'Puff! Aus Flusen wird Licht!',
    tired: 'Oh, Flusen auf der Sonne! Sie wird müde. Schieb die Flusen weg!',
    rested: 'Die Sonne ist wieder munter!',
    woke: ['Die Funken kitzeln das Grau. Es blinzelt schon!', 'Das Grau gähnt. Gleich ist es wach!'],
    star: 'Schau, das Grau wacht auf: Es ist ein Stern!',
    won: (name) => `Das ganze Tal leuchtet! ${name} tanzt im Funkenregen.`,
    again: (name) => `So viel Tal leuchtet schon! ${name} will gleich nochmal Funken sausen lassen.`,
    waited: (name) => `${name} hat mit den Funken auf dich gewartet. Magst du mitspielen?`,
};
