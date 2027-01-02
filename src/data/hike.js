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

/** What the map is painted with besides its signs: pictures of public/art/ that other places have already. */
export const HIKE_GROWN = { fir: ['sprites/tree-afar-fir', 'sprites/tree-afar-spruce'], leafy: ['sprites/tree-afar-oak', 'sprites/tree-afar-linden'], ground: 'map/ground/meadow' };

/**
 * How a map is printed, as real ones are: the plan of a park, a hiking map, a topographic map. low, high: colours of valleys and tops; layered: every step of height has one tone of its own;
 * wood, water, shore, way (road: the wider ones), edge: their casing, line: of height; relief: how strong the shade of the hills is; tree: how large, share of the usual.
 */
export const HIKE_LOOKS = {
    park: { low: [190, 204, 132], high: [204, 206, 140], wood: '#8fa869', water: '#8fbfc6', shore: '#4f8391', way: '#f3e2b8', road: '#f0d59a', edge: '#a07a4e', relief: 0.55, tree: 1.2 },
    hike: { low: [186, 202, 138], high: [221, 199, 140], wood: '#8aa468', water: '#8cb9c4', shore: '#477c8c', way: '#fdf6df', road: '#f4cf74', edge: '#8a5a34', line: '#b07a45', relief: 1, tree: 1 },
    topo: { low: [203, 215, 165], high: [214, 176, 122], layered: true, wood: '#a3bb85', water: '#9cc6d2', shore: '#3f7a90', way: '#fffbf0', road: '#f2c566', edge: '#6e5138', line: '#a86c38', relief: 0.8, tree: 0.8 },
};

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
 *   sum: two ways that are so long together; rest: the way that is missing for a whole; short: the shorter one of two ways to a sign; far: a way that is so long in reality, by the scale;
 *   pace: the same by the time it takes; top: the highest place around; band: a place between two lines of height; climb: so much higher or lower;
 *   steep: the steepest way up or down; slope: a way that rises or falls by so many per cent, out of the lines it crosses and its length;
 *   timed: the way that takes so many minutes, with more of them for every line uphill; angle: slope as an angle, by its tangent; mean: two ways that rise so much on the average.
 * between: north-east and so on are named, too; lines: metres from one line of height to the next; turns: so many of the questions at most only name directions.
 * count: what the number at a way counts. per: so many of `unit` are one unit of the land, round: numbers go up in such steps, whole: what `rest` is part of; with scales: [metres of a centimetre, how the scale is written], the numbers are centimetres on the map.
 */
export const HIKE_BANDS = [
    { from: 1, look: 'park', kinds: ['sign', 'side', 'sum'], count: { unit: 'steps', per: [4, 4.6], round: 1 } },
    { from: 2, look: 'park', kinds: ['sign', 'sides', 'sum', 'rest', 'short'], count: { unit: 'metres', per: [26, 30], round: 5, whole: 100 } },
    { from: 3, look: 'hike', kinds: ['sign', 'way', 'ways', 'sum', 'rest', 'short'], count: { unit: 'metres', per: [300, 380], round: 50, whole: 1000 } },
    { from: 4, look: 'hike', kinds: ['ways', 'sum', 'rest', 'short', 'top'], between: true, count: { unit: 'metres', per: [600, 760], round: 50, whole: 2000 }, lines: 10 },
    { from: 5, look: 'topo', kinds: ['ways', 'far', 'sum', 'top', 'band'], between: true, count: { unit: 'scale', scales: [[100, '1 : 10 000'], [250, '1 : 25 000'], [500, '1 : 50 000']] }, lines: 20 },
    { from: 6, look: 'topo', kinds: ['ways', 'far', 'sum', 'band', 'climb', 'pace'], between: true, count: { unit: 'scale', scales: [[100, '1 : 10 000'], [250, '1 : 25 000'], [500, '1 : 50 000']] }, lines: 20 },
    { from: 7, look: 'topo', kinds: ['slope', 'steep', 'pace', 'climb', 'ways'], between: true, count: { unit: 'scale', scales: [[100, '1 : 10 000'], [250, '1 : 25 000']] }, lines: 20, turns: 2 },
    { from: 8, look: 'topo', kinds: ['timed', 'slope', 'steep', 'pace', 'climb', 'ways'], between: true, count: { unit: 'scale', scales: [[100, '1 : 10 000'], [250, '1 : 25 000']] }, lines: 20, turns: 2 },
    { from: 9, look: 'topo', kinds: ['angle', 'timed', 'steep', 'slope', 'climb', 'ways'], between: true, count: { unit: 'scale', scales: [[50, '1 : 5 000'], [100, '1 : 10 000']] }, lines: 20, turns: 2 },
    { from: 11, look: 'topo', kinds: ['mean', 'angle', 'timed', 'steep', 'climb', 'ways'], between: true, count: { unit: 'scale', scales: [[50, '1 : 5 000'], [100, '1 : 10 000']] }, lines: 20, turns: 2 },
];
export const COUNTED = ['sum', 'rest', 'short', 'far', 'pace', 'steep', 'slope', 'timed', 'angle', 'mean']; // these need the numbers at the ways
export const CENTIMETRE = 0.3; // units of the land

/** In a foreign language the words are the task: signs and directions only. */
export const HIKE_WORDS = [
    { from: 1, look: 'park', kinds: ['sign', 'side'] },
    { from: 5, look: 'hike', kinds: ['sign', 'way', 'ways'] },
    { from: 7, look: 'hike', kinds: ['sign', 'way', 'ways'], between: true },
];
/** A dragon that likes German has the way described in whole sentences: reading what comes first and what then. */
export const HIKE_TOLD = [
    { from: 1, kinds: ['sign', 'side'] },
    { from: 2, kinds: ['sign', 'sides'] },
    { from: 3, kinds: ['sign', 'ways', 'told'] },
    { from: 5, kinds: ['ways', 'told'], between: true },
];
// The chapters of the exercise book a place can count for, the kinds that are not here for none.
const LENGTHS = ['math:lengths', 'math:unitsComma', 'math:plus'], RISES = ['math:percent', 'math:slope'];
const HIKE_CHAPTERS = { sum: LENGTHS, rest: LENGTHS, short: LENGTHS, far: ['math:lengths', 'math:ruleOfThree', 'math:similar'], pace: ['math:timeSpans', 'math:ruleOfThree'], steep: RISES, slope: RISES,
    timed: ['math:functionValue', 'math:lineTerm', 'math:timeSpans'], angle: ['math:rightTriangleRatio', 'math:angleValue', 'math:slope'], mean: ['math:derivative', 'math:slope'] };
/** The first of them the class has, or null. has: tells whether it has a chapter. */
export const hikeChapter = (kind, has) => HIKE_CHAPTERS[kind]?.find(has) ?? null;
export const PACES = [[4, 15], [4, 30], [3, 20], [3, 10], [3, 15], [3, 5], [5, 12], [5, 15], [5, 9], [6, 10], [6, 5], [6, 15], [4, 45], [5, 30]]; // km in an hour, minutes on the way
export const CLIMBS = [[2, 3], [2, 4], [2, 5]]; // minutes for 100 m, and how many more for every line uphill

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
        sum: (all) => `Wir gehen zwei Wege, zusammen genau ${all}. Wo sind wir dann?`,
        rest: (whole, gone) => `Wir wollen ${whole} gehen. ${gone} haben wir schon. Welcher Weg passt noch?`,
        short: (to) => `Wir gehen ${to}. Über welche Kreuzung ist es am kürzesten?`,
        far: (far) => `Wir nehmen den Weg, der in Wirklichkeit ${far} lang ist.`,
        pace: (speed, minutes) => `In 1 Stunde schaffen wir ${speed}\u00a0km. Wo sind wir in ${minutes} Minuten?`,
        top: () => 'Wir gehen zum höchsten Ort, zu dem von hier ein Weg führt.',
        band: (low, high) => `Wir gehen an einen Ort, der zwischen ${low}\u00a0m und ${high}\u00a0m hoch liegt.`,
        climb: (lines) => `Wir gehen ${Math.abs(lines) === 1 ? 'über eine Höhenlinie' : `über ${Math.abs(lines)} Höhenlinien`} ${lines > 0 ? 'bergauf' : 'bergab'}.`,
        steep: (share) => `Wir nehmen von hier den Weg, der am steilsten ${share > 0 ? 'bergauf' : 'bergab'} geht.`,
        slope: (share) => `Wir nehmen den Weg, der um etwa ${Math.abs(share)}\u00a0% ${share > 0 ? 'ansteigt' : 'abfällt'}.`,
        timed: (flat, more, minutes) => `100\u00a0m schaffen wir in ${flat}\u00a0min. Jede Linie bergauf kostet ${more}\u00a0min mehr. Wo sind wir in ${minutes}\u00a0min?`,
        angle: (degrees, tangent) => `Wir nehmen den Weg, der im Winkel von etwa ${Math.abs(degrees)}° ${degrees > 0 ? 'ansteigt' : 'abfällt'}. (tan ${Math.abs(degrees)}° ≈ ${tangent})`,
        mean: (share) => `Wir gehen zwei Wege. Vom Start bis zum Ziel ${share > 0 ? 'steigt' : 'fällt'} es im Mittel um ${Math.abs(share)}\u00a0% ${share > 0 ? 'an' : 'ab'}.`,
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
    half: (one, two) => `Bis dahin stimmt es. Danach geht es noch ${one === two ? 'einmal ' : ''}nach ${two}.`,
    after: (one, two) => `Schritt für Schritt: Erst nach ${one}, dann ${one === two ? 'noch einmal ' : ''}nach ${two}.`,
    sum: (one, two, all, sought) => `${one} + ${two} = ${all}. Wir suchen ${sought}.`,
    missing: (one, left) => `Bis dahin sind es ${one}. Es fehlen noch ${left}.`,
    alone: (one) => `Dieser eine Weg ist schon ${one} lang. Wir gehen aber zwei Wege.`,
    rest: (whole, gone, left, there) => `${whole} − ${gone} = ${left}. Dieser Weg ist ${there} lang.`,
    longer: (one, two, all) => `Hier sind es ${one} + ${two} = ${all}. Es geht noch kürzer.`,
    goal: 'Tipp die Kreuzung an, über die wir gehen.',
    past: (to) => `Von dort führt kein Weg gleich ${to}.`,
    scale: (one, many, all) => `1\u00a0cm sind hier ${one}. Dieser Weg: ${many} · ${one} = ${all}.`,
    pace: (far) => `Wir schaffen aber ${far}.`,
    band: (low, high) => `Dieser Ort liegt zwischen ${low}\u00a0m und ${high}\u00a0m.`,
    low: (high) => `Dieser Ort liegt tiefer als ${high}\u00a0m.`,
    higher: 'Ein anderer liegt noch höher.',
    level: 'Dorthin geht es über keine Höhenlinie.',
    climb: (lines) => `Dorthin geht es ${Math.abs(lines) === 1 ? 'über 1 Höhenlinie' : `über ${Math.abs(lines)} Höhenlinien`} ${lines > 0 ? 'bergauf' : 'bergab'}.`,
    rise: (lines, step, high, far, share) => `Hier: ${lines} · ${step}\u00a0m = ${high}\u00a0m Höhe auf ${far}\u00a0m Weg. ${high}\u00a0:\u00a0${far} = ${share}\u00a0%.`,
    steeper: 'Es geht noch steiler.',
    timed: (far, lines, sum, minutes) => `Dieser Weg: ${far}, ${lines ? `${lines} ${lines === 1 ? 'Linie' : 'Linien'} bergauf` : 'keine Linie bergauf'}. ${sum} = ${minutes} Minuten.`,
    angle: (lines, step, high, far, tangent, degrees) => `Hier: ${lines} · ${step}\u00a0m = ${high}\u00a0m Höhe auf ${far}\u00a0m Weg. ${high}\u00a0:\u00a0${far} = ${tangent}, das sind etwa ${degrees}°.`,
    two: 'Das ist erst ein Weg. Es geht noch einen weiter.',
};
/** Where a direction lies on the sheet; the ones between: both. */
export const ON_SHEET = ['oben', 'rechts oben', 'rechts', 'rechts unten', 'unten', 'links unten', 'links', 'links oben'];

export const HIKE_TEXT = {
    letters: { german: 'NOSW', english: 'NESW', italian: 'NESO' },
    crossing: 'Kreuzung',
    scale: (scale) => `Maßstab ${scale.replaceAll(' ', '\u00a0')}`,
    counts: 'Die Zahlen am Weg sind Schritte.',
    lines: (metres) => `Höhenlinien alle ${metres}\u00a0m`,
    steps: {
        map: 'Das ist unsere Wanderkarte. Hier stehen wir.',
        tap: 'Tipp den Ort an, zu dem wir gehen sollen.',
        rose: 'Norden ist auf der Karte oben.',
        numbers: 'Die Zahl am Weg sagt, wie lang er ist.',
        scale: 'Am Weg stehen Zentimeter. Der Maßstab sagt, wie viel das in Wirklichkeit ist.',
        lines: 'Die Zahlen an den Linien sagen, wie hoch es dort ist.',
        rise: 'Steigung ist Höhe geteilt durch Weg: 20\u00a0m hoch auf 250\u00a0m sind 8\u00a0%.',
        angle: 'Beim Winkel hilft der Tangens: tan α ist Höhe geteilt durch Weg.',
        mean: 'Im Mittel heißt: die ganze Höhe geteilt durch den ganzen Weg.',
        legend: 'Hier steht, was die Zeichen heißen.',
    },
    right: ['Genau, hier entlang!', 'Richtig, weiter geht’s!', 'Stimmt, hier sind wir richtig!', 'Gut gelesen!'],
    look: 'Schau, hier geht es weiter!',
    won: (name, right, all) => `Am Markt! ${name} freut sich: ${right} von ${all} Orten gleich gefunden.`,
    lost: (name, right, all, needed) => `Am Markt! ${right} von ${all} Orten gleich gefunden. Bei ${needed} freut sich ${name} sehr. Noch einmal?`,
};
