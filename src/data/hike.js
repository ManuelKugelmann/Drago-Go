// "Wanderkarte": what can stand on the hiking map, what is asked in each grade and what is said about it. The map itself is made anew every time: src/games/hike/land.js.

/** The signs of the map. Each language: [its name in the legend, how one goes there]. Signs without a language are not on a map in it. */
export const SIGNS = {
    mill: { german: ['Mühle', 'zur Mühle'], english: ['mill', 'to the mill'], italian: ['mulino', 'al mulino'] },
    bridge: { german: ['Brücke', 'zur Brücke'], english: ['bridge', 'to the bridge'], italian: ['ponte', 'al ponte'] },
    tower: { german: ['Turm', 'zum Turm'], english: ['tower', 'to the tower'], italian: ['torre', 'alla torre'] },
    spring: { german: ['Quelle', 'zur Quelle'] },
    hut: { german: ['Hütte', 'zur Hütte'], english: ['hut', 'to the hut'], italian: ['capanna', 'alla capanna'] },
    cave: { german: ['Höhle', 'zur Höhle'], english: ['cave', 'to the cave'], italian: ['grotta', 'alla grotta'] },
    camp: { german: ['Rastplatz', 'zum Rastplatz'] },
    castle: { german: ['Burg', 'zur Burg'], english: ['castle', 'to the castle'], italian: ['castello', 'al castello'] },
    oak: { german: ['alte Eiche', 'zur alten Eiche'], english: ['old tree', 'to the old tree'], italian: ['albero', 'all’albero'] },
    stones: { german: ['Steinkreis', 'zum Steinkreis'] },
};
/** Where the way begins and where it ends. */
export const ENDS = {
    home: { german: ['Zuhause', 'nach Hause'], english: ['home', 'home'], italian: ['casa', 'a casa'] },
    market: { german: ['Markt', 'zum Markt'], english: ['market', 'to the market'], italian: ['mercato', 'al mercato'] },
};

/** Trees on the map: pictures of public/art/. */
export const WOODS = { firs: 'hike/firs', leafy: 'hike/leafy' };

/** The eight directions, clockwise from the top of the map; every other one lies between two others. side: as a place on the sheet */
export const DIRECTIONS = [
    { x: 0, y: -1, german: 'Norden', english: 'north', italian: 'nord', side: { german: 'oben', english: 'up', italian: 'su' } },
    { x: 1, y: -1, german: 'Nordosten', english: 'north-east', italian: 'nord-est' },
    { x: 1, y: 0, german: 'Osten', english: 'east', italian: 'est', side: { german: 'rechts', english: 'right', italian: 'a destra' } },
    { x: 1, y: 1, german: 'Südosten', english: 'south-east', italian: 'sud-est' },
    { x: 0, y: 1, german: 'Süden', english: 'south', italian: 'sud', side: { german: 'unten', english: 'down', italian: 'giù' } },
    { x: -1, y: 1, german: 'Südwesten', english: 'south-west', italian: 'sud-ovest' },
    { x: -1, y: 0, german: 'Westen', english: 'west', italian: 'ovest', side: { german: 'links', english: 'left', italian: 'a sinistra' } },
    { x: -1, y: -1, german: 'Nordwesten', english: 'north-west', italian: 'nord-ovest' },
];

/**
 * What is asked, by grade. kinds:
 *   sign: to a sign of the legend; side, sides: up, down, left, right, once or twice; way, ways: the same with the compass;
 *   far: a way is measured by its strokes; pace: the same by the time it takes; top: the highest place around; band: a place between two lines of height; climb: so much higher or lower.
 * between: ways lead north-east and so on, too; strokes: [metres of a stroke, its scale: 1 cm of the map is a stroke]; lines: metres from one line of height to the next.
 */
export const HIKE_BANDS = [
    { from: 1, kinds: ['sign', 'side'] },
    { from: 2, kinds: ['sign', 'side', 'sides'] },
    { from: 3, kinds: ['sign', 'way', 'ways', 'far'], strokes: [[100], [200], [50]] },
    { from: 4, kinds: ['way', 'ways', 'far', 'top'], between: true, strokes: [[100], [250], [500], [200]], lines: 10 },
    { from: 5, kinds: ['ways', 'far', 'top', 'band'], between: true, strokes: [[100, '1 : 10 000'], [250, '1 : 25 000'], [500, '1 : 50 000']], lines: 20 },
    { from: 6, kinds: ['ways', 'far', 'band', 'climb', 'pace'], between: true, strokes: [[100, '1 : 10 000'], [250, '1 : 25 000'], [500, '1 : 50 000']], lines: 20 },
];
/** In a foreign language the words are the task: signs and directions only. */
export const HIKE_WORDS = [
    { from: 1, kinds: ['sign', 'side'] },
    { from: 5, kinds: ['sign', 'way', 'ways'] },
    { from: 7, kinds: ['sign', 'way', 'ways'], between: true },
];
/** A dragon that likes German has the way described in whole sentences: reading what comes first and what then. */
export const HIKE_TOLD = [
    { from: 1, kinds: ['sign', 'side'] },
    { from: 2, kinds: ['sign', 'sides'] },
    { from: 3, kinds: ['sign', 'ways', 'told'] },
    { from: 5, kinds: ['ways', 'told'], between: true },
];
/** What a chapter of the exercise book gets for a place that was found at once; the others count for none. */
export const HIKE_CHAPTERS = { far: 'math:lengths', pace: 'math:timeSpans' };
export const PACES = [[4, 15], [4, 30], [3, 20], [3, 10], [5, 12], [6, 10], [6, 5], [6, 15], [4, 45], [5, 30]]; // km in an hour, minutes on the way

export const HIKE_STEPS = { leg: 4, round: 7 }; // places to find on a way to the market, and in a whole game

/** So many of them have to be found at the first go. */
export const HIKE_NEEDED = { leg: 2, round: 5 };

/** How the dragon says where to go. to: a sign's way there; one, two: directions as they are said; all: far, two heights, how many lines. */
export const HIKE_SAYS = {
    german: {
        sign: (to) => `Wir gehen ${to}.`,
        one: (one) => `Wir gehen nach ${one}.`,
        two: (one, two) => (one === two ? `Wir gehen zweimal nach ${one}.` : `Wir gehen erst nach ${one}, dann nach ${two}.`),
        told: [
            (one, two) => `Bevor wir nach ${two} gehen, gehen wir nach ${one}.`,
            (one, two) => `Wir gehen nach ${two}. Vorher gehen wir aber noch nach ${one}.`,
            (one, two) => `Zuerst geht es nach ${one}. An der Kreuzung biegen wir nach ${two} ab.`,
        ],
        by: (to, two) => `Zuerst kommen wir ${to}. Von dort gehen wir nach ${two}.`,
        far: (far) => `Wir nehmen den Weg, der ${far} lang ist.`,
        pace: (speed, minutes) => `In 1 Stunde schaffen wir ${speed}\u00a0km. Wo sind wir in ${minutes} Minuten?`,
        top: () => 'Wir gehen zum höchsten Ort, zu dem von hier ein Weg führt.',
        band: (low, high) => `Wir gehen an einen Ort, der zwischen ${low}\u00a0m und ${high}\u00a0m hoch liegt.`,
        climb: (lines) => `Wir gehen ${Math.abs(lines) === 1 ? 'über eine Höhenlinie' : `über ${Math.abs(lines)} Höhenlinien`} ${lines > 0 ? 'bergauf' : 'bergab'}.`,
    },
    english: { sign: (to) => `Let’s go ${to}.`, one: (one) => `Let’s go ${one}.`, two: (one, two) => `First go ${one}, then go ${two}.` },
    italian: { sign: (to) => `Andiamo ${to}.`, one: (one) => `Andiamo ${one}.`, two: (one, two) => `Prima andiamo ${one}, poi ${two}.` },
};
/** What is said when another place was tapped. */
export const HIKE_WHY = {
    noWay: 'Dorthin führt von hier kein Weg.',
    here: 'Hier stehen wir gerade. Wohin geht es weiter?',
    sign: (there, sought) => `Das Zeichen dort heißt „${there}“. Wir suchen „${sought}“.`,
    noSign: (sought) => `Dort steht kein Zeichen. Wir suchen „${sought}“.`,
    direction: (there, sought, side) => `Dorthin geht es nach ${there}. ${sought} ist auf der Karte ${side}.`,
    side: (there, sought) => `Dorthin geht es nach ${there}. Wir wollen nach ${sought}.`,
    means: (word, german) => `„${word}“ heißt „${german}“.`,
    half: (two) => `Bis dahin stimmt es. Danach geht es noch nach ${two}.`,
    after: (one, two) => `Schritt für Schritt: Erst nach ${one}, dann nach ${two}.`,
    strokes: (strokes, one, all) => `Dieser Weg hat ${strokes} Striche: ${strokes} · ${one} = ${all}.`,
    scale: (one) => `1\u00a0cm sind hier ${one}.`,
    pace: (far) => `Wir schaffen aber ${far}.`,
    band: (low, high) => `Dieser Ort liegt zwischen ${low}\u00a0m und ${high}\u00a0m.`,
    low: (high) => `Dieser Ort liegt tiefer als ${high}\u00a0m.`,
    higher: 'Ein anderer liegt noch höher.',
    level: 'Dorthin geht es über keine Höhenlinie.',
    climb: (lines) => `Dorthin geht es ${Math.abs(lines) === 1 ? 'über 1 Höhenlinie' : `über ${Math.abs(lines)} Höhenlinien`} ${lines > 0 ? 'bergauf' : 'bergab'}.`,
};
/** Where a direction lies on the sheet; the ones between: both. */
export const ON_SHEET = ['oben', 'rechts oben', 'rechts', 'rechts unten', 'unten', 'links unten', 'links', 'links oben'];

export const HIKE_TEXT = {
    letters: { german: 'NOSW', english: 'NESW', italian: 'NESO' },
    crossing: 'Kreuzung',
    stroke: (one) => `1 Strich = ${one}`,
    scale: (scale) => `1 Strich = 1\u00a0cm, Maßstab ${scale.replaceAll(' ', '\u00a0')}`,
    lines: (metres) => `Höhenlinien alle ${metres}\u00a0m`,
    steps: {
        map: 'Das ist unsere Wanderkarte. Hier stehen wir.',
        tap: 'Tipp den Ort an, zu dem wir gehen sollen.',
        rose: 'Norden ist auf der Karte oben.',
        strokes: 'Zähl die Striche am Weg! Unten steht, wie lang einer ist.',
        lines: 'Die Zahlen an den Linien sagen, wie hoch es dort ist.',
        legend: 'Hier steht, was die Zeichen heißen.',
    },
    right: ['Genau, hier entlang!', 'Richtig, weiter geht’s!', 'Stimmt, hier sind wir richtig!', 'Gut gelesen!'],
    look: 'Schau, hier geht es weiter!',
    won: (name, right, all) => `Am Markt! ${name} freut sich: ${right} von ${all} Orten gleich gefunden.`,
    lost: (name, right, all, needed) => `Am Markt! ${right} von ${all} Orten gleich gefunden. Bei ${needed} freut sich ${name} sehr. Noch einmal?`,
};
