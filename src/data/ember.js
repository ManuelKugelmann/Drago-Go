// "Funkenfluss" (src/games/ember): what a grade meets, what a gate gives, how the magic of a dragon looks, and
// everything the player reads.

// clouds: how often a thicker patch of the void comes down (seconds) and how thick it is (sparks it swallows when nobody is there).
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
//   spread – the whole river fans out over all three lanes. It comes when a lane needs it: the void near the sun, or
//            a sun that is pale (SPREAD_WHEN).
//   focus  – a narrow, strong beam up the lane the child points to. It comes when all lanes are safe.
export const GATE_GIFTS = {
    spread: { times: 3, width: 0.46, speed: 1.1, seconds: 2.4, label: 'Breit!' },
    focus: { times: 3.3, width: 0.04, speed: 1.5, seconds: 1.5, label: 'Stark!' },
};
export const SPREAD_WHEN = { line: 0.12, tired: 0.05 }; // a lane's line this near the sun (0..1 of the lane), the sun this tired
export const STREAK_BONUS = 0.2; // so much more for every right gate in a row before this one …
export const STREAK_MOST = 3; // … counted up to this many

// The void: without light and colour, a dull violet with a sickly green left in it. Deep in it, further out, the green, and where it thins out.
// The same tones wherever it lies: over the valley of Funkenfluss, over ways and dragons in the adventure (src/adventure/things.js).
export const VOID_TONES = { dark: '#2e2644', middle: '#4b4060', sickly: '#5e6658', thin: '#84759a' };

// The sparks are the dragon's magic. Their heart is warm for every dragon; what is the dragon's own, by its category, lies in the
// colour of the rim (the category's colour), the shape, and the way they move (src/games/ember/scene.js; shapes in sprites.js).
// tilt: how far from upright a shape may lie (0 all upright, 1 any way), turns: how fast it turns (rounds a second).
// sways: how far the sparks swing aside (1 = as wide as the river), beat: how fast (1 = usual).
// runs: how fast they run ahead through the river (0 they stay where they are in it).
// flickers: how much their light goes up and down (0..1), quick: how fast (1 = usual). fine: how large they are (1 = usual).
export const SPARK_MAGIC = {
    fire: { shape: 'flame', tilt: 0.06, turns: 0, sways: 0.3, beat: 1.5, runs: 1, flickers: 0.42, quick: 1.3, fine: 1 }, // licks upward, restless
    ice: { shape: 'crystal', tilt: 1, turns: 0.08, sways: 0.3, beat: 0.5, runs: 0, flickers: 0.1, quick: 0.5, fine: 1 }, // calm, clear, slowly turning
    water: { shape: 'drop', tilt: 0.04, turns: 0, sways: 0.9, beat: 0.6, runs: 0.5, flickers: 0.16, quick: 0.7, fine: 1 }, // weaves in wide waves
    desert: { shape: 'star', tilt: 1, turns: 0.2, sways: 0.55, beat: 1.2, runs: 0.35, flickers: 0.3, quick: 1, fine: 0.72 }, // fine grains that drift
    forest: { shape: 'leaf', tilt: 1, turns: 0.45, sways: 0.7, beat: 0.45, runs: 0, flickers: 0.1, quick: 0.6, fine: 1.08 }, // leaves that tumble
    mountain: { shape: 'gem', tilt: 0.14, turns: 0, sways: 0.14, beat: 0.4, runs: 0, flickers: 0.5, quick: 0.35, fine: 1.05 }, // steady, glints slowly
    sky: { shape: 'twinkle', tilt: 0, turns: 0, sways: 0.5, beat: 0.4, runs: 0.2, flickers: 0.45, quick: 1, fine: 0.95 }, // floats and twinkles
};

export const EMBER_TEXT = {
    goal: 'Bring die Funken bis ganz nach oben. Dann wird die Leere wieder hell!',
    ask: ['Welches Tor nehmen wir?', 'Ein Rätsel-Tor! Lenk die Funken hinein!', 'Oh, neue Tore! Welches passt?'],
    more: (sparks) => `${sparks} Funken. Wo werden es am meisten?`,
    gift: { spread: 'Breit! Die Funken schieben überall die Leere zurück.', focus: 'Stark! Jetzt ganz nach oben mit den Funken!' },
    right: ['Juhu, das Tor geht auf!', 'Hui, so viele Funken!', 'Das leuchtet! Noch so eins!', 'Richtig! Und ab geht die Post!'],
    streak: (count) => `${count} Tore hintereinander! Der Fluss wird riesig!`,
    wrong: (solution) => `Hoppla, das Tor war leer. ${solution}`,
    why: (why) => `Hoppla! ${why}`, // how one gets to the answer, where the task says it
    skipped: (solution) => `Das war knifflig. ${solution}`,
    solution: (answer) => `Richtig ist: ${answer}.`,
    cloud: 'Da kommt viel Leere! Lenk die Funken drauf!',
    caught: 'Puff! Hier ist es wieder hell!',
    tired: 'Oh, Leere auf der Sonne! Sie wird blass. Schieb die Leere weg!',
    rested: 'Die Sonne strahlt wieder!',
    woke: ['Die Funken kommen an. Oben wird es schon heller!', 'Die Leere wird ganz dünn. Gleich ist es geschafft!'],
    star: 'Schau: Wo die Leere war, leuchtet jetzt ein Stern!',
    won: (name) => `Das ganze Tal leuchtet! ${name} tanzt im Funkenregen.`,
    again: (name) => `So viel Tal leuchtet schon! ${name} will gleich nochmal Funken sausen lassen.`,
    waited: (name) => `${name} hat mit den Funken auf dich gewartet. Magst du mitspielen?`,
};
