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

// What a right gate gives: for a moment the river swells and changes its shape. times: sparks that come for each that
// went in. width: how broad they fly (share of the valley), speed: how fast (1 = as the river), seconds: how long.
//   spread – the whole river fans out over all three lanes. It comes when a lane needs it: fluff near the sun, or
//            a sun that is tired (SPREAD_WHEN).
//   focus  – a narrow, strong beam up the lane the child points to. It comes when all lanes are safe.
export const GATE_GIFTS = {
    spread: { times: 3, width: 0.46, speed: 1.1, seconds: 2.4, label: 'Breit!' },
    focus: { times: 3.3, width: 0.04, speed: 1.5, seconds: 1.5, label: 'Stark!' },
};
export const SPREAD_WHEN = { line: 0.12, tired: 0.05 }; // a lane's line this near the sun (0..1 of the lane), the sun this tired
export const STREAK_BONUS = 0.2; // so much more for every right gate in a row before this one …
export const STREAK_MOST = 3; // … counted up to this many

// The power of the dragon (names in powers.js): after POWER_NEEDS right gates it is ready, and the child sets it off
// when it likes. seconds: how long it lasts in the lanes – it waits and rests while gates stand.
//   ice      – the grey sends nothing, and its fluff stands still in the air
//   fire     – every spark of the river counts `times` as much in the lanes
//   water    – the river flows up all lanes at once, `times` as much in all
//   forest   – tendrils hold the fluff of the lane the river is in
//   desert   – a wind blows away all fluff that is in the air, and what comes after it for a moment
//   mountain – a rock before the sun: no fluff lands on it, and no line stands lower than `least`
//   sky      – stars fall on the line of the lane that stood lowest when it began: `rate` times the river, in `drops` a second
// The strengths are small on purpose and measured against each other (tests/games-ember-flow.test.mjs): a child that
// guesses and taps the power wins as seldom as before, and a child that knows is asked nearly as many tasks.
export const POWER_NEEDS = 3;
export const EMBER_POWERS = {
    ice: { seconds: 2 },
    fire: { seconds: 2, times: 2 }, // the line of EMBER_TEXT.power.fire says "doppelt"
    water: { seconds: 2.5, times: 2.4 },
    forest: { seconds: 3 },
    desert: { seconds: 1 },
    mountain: { seconds: 5, least: 0.25 },
    sky: { seconds: 3, rate: 2, drops: 24 },
};

// The shape of a spark by the dragon's category (drawn in src/games/ember/sprites.js).
export const SPARK_SHAPES = { ice: 'crystal', desert: 'star', forest: 'leaf', water: 'drop', fire: 'flame', mountain: 'gem', sky: 'twinkle' };

export const EMBER_TEXT = {
    start: 'Zieh den Funkenfluss mit dem Finger! Er macht das Grau wieder bunt.',
    goal: 'Bring die Funken bis ganz nach oben. Dann wacht das Grau auf!',
    steer: 'Zieh mit dem Finger nach links und rechts. Die Funken kommen mit!',
    feed: 'Welches Tor ist richtig? Tippe es an, dann sausen die Funken hinein!',
    ask: ['Welches Tor nehmen wir?', 'Ein Rätsel-Tor! Lenk die Funken hinein!', 'Oh, neue Tore! Welches passt?'],
    more: (sparks) => `${sparks} Funken. Wo werden es am meisten?`,
    gift: { spread: 'Breit! Die Funken schieben überall die Flusen weg.', focus: 'Stark! Jetzt ganz nach oben mit den Funken!' },
    right: ['Juhu, das Tor geht auf!', 'Hui, so viele Funken!', 'Das kitzelt! Noch so eins!', 'Richtig! Und ab geht die Post!'],
    streak: (count) => `${count} Tore hintereinander! Der Fluss wird riesig!`,
    wrong: (solution) => `Hoppla, das war ein Flusentor. ${solution}`,
    skipped: (solution) => `Das war knifflig. ${solution}`,
    solution: (answer) => `Richtig ist: ${answer}.`,
    power: {
        ready: (word) => `Der Knopf leuchtet! Tippe ihn an: ${word}!`,
        ice: 'Eishauch! Die Flusen stehen kurz still.',
        fire: 'Feuerkraft! Jeder Funke zählt jetzt doppelt.',
        water: 'Wasserwelle! Die Funken fließen überall hinauf.',
        forest: 'Rankengriff! Hier halten Ranken die Flusen fest.',
        desert: 'Wüstenwind! Er pustet alle Flusen weg.',
        mountain: 'Felsenschild! Die Sonne bleibt eine Weile munter.',
        sky: 'Sternenregen! Sterne fallen in die Bahn, die Hilfe braucht.',
    },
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
