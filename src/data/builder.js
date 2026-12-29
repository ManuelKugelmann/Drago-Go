// "Brückenbauer" (src/games/builder): the building sites, what is written on the planks by grade, and what the dragon says.

// One building site. All places are cells of a grid, the deck lies at y = 0, y points up.
// gap: width of the gap; planks lie end to end over it. pile: lengths of the planks that lie ready, in cells – more
// than are needed. firm: points in the rock or on a stone pillar that never move (both banks are firm, too).
// free: knots that hang loose until struts hold them; there are more than are needed, so there is more than one way
// to build. frame: struts that tie the knots of one of these ways to the banks (for hints, see hint.js).
// struts: how many there are. cart: weight in the first wagon (the wagon itself weighs 1). wagons: how many
// the dragon pulls, one where nothing is said; only the first one counts for the bridge.
// say: what the dragon says there; when: the crossings (rules.js) in which that makes sense – a sentence about struts where
// the bridge braces itself would promise work there is none; elsewhere the dragon says who is coming (BUILDER_TEXT.comes).
// piles: other piles that may lie ready instead; which one does is chance, so a bridge is not the same sum every time.
// Any two joints lie far enough apart for a finger on a phone 360 px wide, and every order of planks of every pile that
// fills a gap can be made to hold with the struts given (both in tests/games-builder.test.mjs).
export const LEVELS = [
    { id: 'brook', gap: 8, pile: [5, 3, 4], piles: [[2, 2, 5, 3], [2, 3, 4, 4, 3]], firm: [[0, -3], [8, -3]], struts: 2, cart: 1, say: 'Ein Bach! Welche Bretter passen genau hinüber?' },
    { id: 'ford', gap: 6, pile: [4, 2, 3, 3], piles: [[4, 4, 3, 2, 5], [4, 4, 2, 3, 4]], firm: [[0, -3], [6, -3]], struts: 2, cart: 1, say: 'Ein schmaler Graben! Welche Bretter passen genau?' },
    { id: 'pond', gap: 7, pile: [4, 3, 5, 2], piles: [[4, 4, 2, 3, 3], [2, 5, 3, 4, 6]], firm: [[0, -3], [7, -3]], struts: 2, cart: 1, say: 'Ein Teich! Welche Bretter passen genau hinüber?' },
    { id: 'creek', gap: 9, pile: [5, 4, 3, 6], piles: [[6, 3, 3, 6], [4, 5, 2, 5, 5]], firm: [[0, -3], [9, -3]], struts: 2, cart: 1, say: 'Hier rauscht es! Welche Bretter passen genau?' },
    { id: 'stone', gap: 10, pile: [6, 4, 5, 3, 2], piles: [[4, 2, 3, 4, 5], [3, 2, 4, 2, 5]], firm: [[5, -3]], free: [[5, 3]], struts: 2, cart: 1, say: 'Da liegt ein Fels im Wasser. Der hilft uns!' },
    { id: 'reed', gap: 8, pile: [4, 4, 3, 5], piles: [[5, 4, 6, 3], [2, 5, 3, 3, 4]], firm: [[4, -3]], free: [[4, 3]], struts: 2, cart: 1, say: 'Mitten im Wasser steht ein Fels. Der trägt mit!' },
    { id: 'knot', gap: 8, pile: [4, 3, 5, 6, 4], piles: [[5, 4, 6, 3], [6, 2, 5, 6]], free: [[4, 3], [4, -3]], frame: [['0,0', '4,3'], ['4,3', '8,0']], struts: 3, cart: 1, when: ['train'], say: 'Zwei Knoten schweben da. Bindest du einen fest?' },
    { id: 'hang', gap: 10, pile: [3, 4, 3, 5, 2], piles: [[5, 4, 6, 5], [2, 5, 6, 4, 6]], firm: [[0, 3], [10, 3]], free: [[5, -3]], struts: 2, cart: 1, when: ['train'], say: 'Heute hängen wir die Brücke an den Säulen auf!' },
    { id: 'isle', gap: 12, pile: [6, 6, 4, 5, 3], piles: [[3, 5, 6, 4], [6, 3, 3, 5, 3]], firm: [[6, -3]], free: [[6, 3]], struts: 2, cart: 1, say: 'Eine kleine Insel in der Mitte! Die trägt mit.' },
    { id: 'gorge', gap: 12, pile: [5, 4, 3, 6, 3], piles: [[6, 3, 4, 5], [4, 5, 5, 3]], firm: [[0, -3], [6, -3], [12, -3]], free: [[3, 3], [9, 3]], struts: 3, cart: 1, wagons: 2, say: 'Oh, ist das breit! Da brauchen wir mehr Bretter.' },
    { id: 'slant', gap: 10, pile: [4, 3, 3, 5, 2], piles: [[4, 2, 3, 4, 5], [3, 2, 4, 2, 5]], firm: [[0, 3], [10, -3]], free: [[5, 3], [5, -3]], struts: 3, cart: 1, when: ['train'], say: 'Links hält etwas oben, rechts unten. Knifflig!' },
    { id: 'heavy', gap: 10, pile: [5, 4, 3, 5, 3], piles: [[4, 2, 3, 4, 5], [3, 2, 4, 2, 5]], firm: [[0, -3], [10, -3]], free: [[5, 3], [5, -3]], struts: 4, cart: 2, wagons: 2, when: ['train'], say: 'Ich nehme alle Kürbisse mit! Baust du extra stark?' },
    { id: 'square', gap: 12, pile: [4, 5, 4, 3, 4], piles: [[4, 4, 3, 3, 5], [4, 3, 3, 5, 5]], free: [[4, 3], [8, 3], [6, -3]], frame: [['0,0', '4,3'], ['4,3', '8,3'], ['8,3', '12,0']], struts: 6, cart: 1, when: ['train'], say: 'Hält ein Viereck oder ein Dreieck? Probier es!' },
    { id: 'twin', gap: 8, pile: [3, 5, 4, 2, 2], piles: [[5, 4, 6, 3], [2, 5, 3, 3, 4]], free: [[2, 3], [6, 3], [4, -3]], frame: [['0,0', '4,-3'], ['4,-3', '8,0']], struts: 5, cart: 2, wagons: 2, when: ['cart', 'train'], say: 'Mein Wagen ist heute schwer! Was hält das aus?' },
    { id: 'under', gap: 10, pile: [4, 3, 3, 5, 2], piles: [[4, 2, 3, 4, 5], [3, 2, 4, 2, 5]], free: [[3, -3], [7, -3], [5, 3]], frame: [['0,0', '5,3'], ['5,3', '10,0']], struts: 6, cart: 1, when: ['train'], say: 'Unter der Brücke ist Platz für Dreiecke!' },
    { id: 'mixed', gap: 12, pile: [5, 3, 4, 4, 6], piles: [[6, 3, 4, 5], [4, 5, 5, 3]], firm: [[4, -3]], free: [[9, 3], [9, -3]], struts: 4, cart: 1, wagons: 2, when: ['train'], say: 'Links ein Fels, rechts zwei Knoten. Was baust du?' },
    { id: 'long', gap: 12, pile: [3, 4, 3, 5, 3, 3], piles: [[3, 5, 6, 4], [4, 6, 3, 6, 5]], free: [[3, 3], [6, 3], [9, 3]], frame: [['0,0', '3,3'], ['3,3', '9,3'], ['9,3', '12,0']], struts: 7, cart: 1, wagons: 3, when: ['train'], say: 'Das wird unsere größte Brücke! Ich liebe Dreiecke.' },
    { id: 'pumpkins', gap: 12, pile: [4, 5, 3, 3, 3], piles: [[4, 2, 5, 3], [4, 3, 2, 4, 5]], firm: [[0, -3], [12, -3]], free: [[4, 3], [8, 3], [6, -3]], frame: [['0,-3', '6,-3']], struts: 6, cart: 2, wagons: 3, when: ['cart', 'train'], say: 'Der Wagen ist randvoll. Hält deine Brücke das aus?' },
    // within a budget only (BUILDER_BUDGET.far): one rock near one bank and nothing else. A beam of wood reaches the joint near it. Whatever planks of a pile fill
    // the gap, in whatever order: one joint lies too far for wood and takes a girder of steel, and none so far that the girder would stand too flat (tests/games-builder.test.mjs).
    { id: 'ledge', gap: 11, pile: [4, 6, 3, 4, 6], piles: [[5, 4, 3, 5, 4], [4, 3, 2, 4, 4]], firm: [[1, -3]], struts: 3, cart: 1, steel: true, say: 'Nur links ist ein Fels. Reicht ein Balken hinüber?' },
    { id: 'spur', gap: 11, pile: [4, 3, 6, 4, 3], piles: [[3, 2, 4, 3, 4], [3, 4, 3, 4, 3]], firm: [[10, -3]], struts: 3, cart: 1, steel: true, say: 'Der Fels steht weit rechts. Was reicht bis dorthin?' },
];

// Bridges of about the same kind. A round has two of one stage, which two and in which order is chance. from: first grade
// that gets the stage. rounds: so many rounds a child wins in it before the next one comes. opens: the very first bridge
// a child builds is one of these, a rock under each bank and nothing else.
export const STAGES = [
    { from: 1, rounds: 3, levels: ['brook', 'ford', 'pond', 'creek', 'stone', 'reed'], opens: ['brook', 'ford', 'pond', 'creek'] }, // three rounds: on foot, the cart and the train each come first where it is easy
    { from: 1, rounds: 2, levels: ['knot', 'hang', 'isle'] },
    { from: 1, rounds: 2, levels: ['gorge', 'slant', 'heavy'] },
    { from: 2, rounds: 3, levels: ['square', 'twin', 'under', 'mixed'] },
    { from: 3, rounds: 2, levels: ['long', 'pumpkins'] },
];

// The supplies a wagon carries. name, many: as the dragon says one and several. kg: what one may weigh, from … to.
// Their pictures: public/art/things/supply-<id>.webp; without them supplies.js draws them plainly.
export const BUILDER_SUPPLIES = [
    { id: 'pumpkin', name: 'Kürbis', many: 'Kürbisse', kg: [2, 40] },
    { id: 'apples', name: 'Apfelkiste', many: 'Apfelkisten', kg: [5, 30] },
    { id: 'flour', name: 'Mehlsack', many: 'Mehlsäcke', kg: [5, 50] },
    { id: 'water', name: 'Wasserfass', many: 'Wasserfässer', kg: [10, 200] },
    { id: 'cheese', name: 'Käselaib', many: 'Käselaibe', kg: [2, 40] },
    { id: 'planks', name: 'Bretterbündel', many: 'Bretterbündel', kg: [8, 150] },
    { id: 'hay', name: 'Heuballen', many: 'Heuballen', kg: [8, 250] },
    { id: 'honey', name: 'Honigtopf', many: 'Honigtöpfe', kg: [0.5, 10] },
];

// The child's own goods as a load (playGame's `cargo`: [{ kind, count }], kinds as GOODS in data/market.js, counted in baskets): a basket of each lies
// ready in place of a supply. kg: what a basket of it may weigh; colour: of the drawn ones where the pictures are missing.
export const BUILDER_GOODS = [
    { id: 'nut', name: 'Korb Haselnüsse', many: 'Körbe Haselnüsse', kg: [2, 40], colour: '#8f5d34' },
    { id: 'fig', name: 'Korb Kaktusfeigen', many: 'Körbe Kaktusfeigen', kg: [2, 30], colour: '#7d3a4d' },
    { id: 'chili', name: 'Korb Chilischoten', many: 'Körbe Chilischoten', kg: [1, 20], colour: '#b2302a' },
    { id: 'berry', name: 'Korb Beeren', many: 'Körbe Beeren', kg: [0.5, 20], colour: '#b8323a' },
    { id: 'cress', name: 'Korb Kresse', many: 'Körbe Kresse', kg: [0.5, 10], colour: '#4f7f4f' },
    { id: 'wood', name: 'Korb Holz', many: 'Körbe Holz', kg: [5, 60], colour: '#a9794a' },
    { id: 'fibre', name: 'Korb Fasern', many: 'Körbe Fasern', kg: [1, 20], colour: '#c9b56a' },
    { id: 'stone', name: 'Korb Steine', many: 'Körbe Steine', kg: [10, 150], colour: '#a8a8a4' },
];

// What the wagon may carry, by grade; the bridges take turns with the looks of a grade. Supplies lie ready, the child lays
// into the wagon what makes the sum true. story count: so many of one kind are in it already, in a sack, so many fit (number
// pairs to 10 and 20). story rows: the wagon carries a weight, every supply of the kind weighs each, with given something
// that weighs so much is in it already (the times tables backwards). story sum: supplies of many kinds, each with a weight
// of its own from each[0] to each[1] in steps of step, one or two of them fill the wagon up to a total between total[0]
// and total[1] (sums to 100 and to 1000). total (count): the sum is always this. needs: topics the class must have had
// (kg from grade 3, LehrplanPLUS).
export const BUILDER_LOADS = [
    { from: 1, looks: [{ story: 'count', total: 10, each: [1] }] },
    { from: 2, looks: [{ story: 'count', total: 20, each: [1] }, { story: 'count', total: 10, each: [1] }] },
    { from: 3, looks: [
        { story: 'rows', unit: 'kg', each: [2, 3, 4, 5, 6, 7, 8, 9, 10], needs: ['math:times', 'math:divide', 'math:weights'] },
        { story: 'sum', unit: 'kg', total: [40, 100], each: [5, 50], step: 1, needs: ['math:weights'] },
    ] },
    { from: 4, looks: [
        { story: 'rows', unit: 'kg', each: [3, 4, 6, 7, 8, 9], given: [10, 20, 30, 40], needs: ['math:times', 'math:divide', 'math:weights'] },
        { story: 'sum', unit: 'kg', total: [300, 1000], each: [20, 150], step: 10, needs: ['math:weights'] },
        { story: 'rows', unit: 'kg', each: [2, 3, 4, 5, 6, 7, 8, 9], needs: ['math:times', 'math:divide', 'math:weights'] },
    ] },
    { from: 5, looks: [
        { story: 'rows', unit: 'kg', each: [12, 15, 20, 25], given: [0, 50], needs: ['math:weights'] },
        { story: 'sum', unit: 'kg', total: [300, 1000], each: [20, 150], step: 5, needs: ['math:weights'] },
    ] },
    { from: 6, looks: [
        { story: 'rows', unit: 'kg', each: [0.5, 1.5, 2.5], given: [0, 2, 5], needs: ['math:weights', 'math:decimalTimes'] },
        { story: 'sum', unit: 'kg', total: [300, 1000], each: [20, 150], step: 5, needs: ['math:weights'] },
        { story: 'rows', unit: 'kg', each: [12, 15, 20, 25], given: [0, 50], needs: ['math:weights'] },
    ] },
];

// What a strut can be made of. strong: times what a wooden one carries along itself; heavy: times what it weighs; slack: it only pulls, pressed it hangs loose;
// reach: cells the longest one spans, where that is more than wood does (REACH in site.js). A girder of steel is what reaches where no beam does.
export const BUILDER_MATERIALS = {
    rope: { strong: 1, heavy: 0.2, slack: true },
    steel: { strong: 2, heavy: 1, reach: 10.5 }, // slender: it weighs no more than a beam of wood
};

// A bridge within a budget: the levels where a rope has a use beside wood (something to hang the deck on), how much more money there is than the
// wooden struts of the hint cost, the sum it is rounded up to (round: from so many euros a cell of wood, to so many cents; top: never more than
// that), how many struts such a bridge has at the most (pieces, by grade: its bill stays short, and in grade 1 under 20), the topic a bill
// of products needs, and the ones a plain bill needs (sums: at a euro a cell, in class 1, it goes to 20 and over the ten).
// far: the levels where the only rock lies out of wood's reach, so a girder of steel has to go there (steel: true at the level, they come in no stage).
// steel: from which grade steel is sold (its price is a product), and from how many rounds built: the first bridges within a budget are about ropes.
export const BUILDER_BUDGET = {
    levels: ['hang', 'slant', 'knot'], far: ['ledge', 'spur'], steel: { from: 2, built: 6 }, more: 1.2, needs: 'math:times', sums: ['math:range', 'math:overTen'],
    pieces: [{ from: 1, most: 3 }, { from: 2, most: 4 }],
    round: [{ from: 1, cents: 100, top: 2000 }, { from: 2, cents: 500 }],
};

// What a round with the train asks before there are struts: what the train carries, written as a number (src/games/builder/weight.js).
// one: what the weight 1 stands for, the weight of an empty wagon: a train comes to one · (1 + cart of its level).
// Grades 1 and 2 weigh nothing: what lies in the wagons is counted, without a unit. count: two wagons, added. rows: wagons with
// the same number each. load, with kg from grade 3: a wagon that weighs one of `empty`, and in it so many pieces of `each`
// (from … to, in steps of `step`) that both together are the train's weight.
// From class 5 on (LehrplanPLUS Gymnasium): pieces from the rows of 11 to 19; from class 6 on pieces with a comma (2,5 kg), once the class has had them.
// most: what a train comes to at the most. The looks of a grade take turns from round to round; the bridges of a round share one, so their numbers can be compared.
export const BUILDER_WEIGHTS = [
    { from: 1, looks: [{ story: 'count', one: [3, 4, 5], most: 10 }] },
    { from: 2, looks: [{ story: 'rows', one: [3, 4, 5, 6, 8, 9], needs: ['math:times'] }, { story: 'count', one: [4, 5, 6] }] },
    { from: 3, looks: [
        { story: 'load', unit: 'kg', one: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], empty: [8, 10, 12, 15, 20, 25, 30], each: [2, 10], needs: ['math:times', 'math:weights'] },
        { story: 'rows', one: [6, 8, 9], needs: ['math:times'] },
    ] },
    { from: 4, looks: [
        { story: 'load', unit: 'kg', one: [30, 32, 34, 35, 36, 38, 40, 42, 44, 45, 46, 48, 50], empty: [20, 25, 30, 35, 40, 45, 50, 60], each: [3, 9], needs: ['math:times', 'math:weights'] },
        { story: 'load', unit: 'kg', one: [50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150], empty: [40, 50, 60, 80, 100, 120, 150], each: [20, 90], step: 10, needs: ['math:times', 'math:weights'] },
    ] },
    { from: 5, looks: [
        { story: 'load', unit: 'kg', one: [60, 70, 80, 90, 100, 110, 120, 130, 140, 150], empty: [60, 80, 100, 120, 150, 180, 200, 240], each: [11, 19], needs: ['math:times', 'math:weights'] },
        { story: 'load', unit: 'kg', one: [100, 120, 150, 160, 180, 200, 240, 250], empty: [100, 150, 200, 250, 300, 350], each: [25, 75], step: 25, needs: ['math:times', 'math:weights'] },
    ] },
    { from: 6, looks: [
        { story: 'load', unit: 'kg', one: [15, 16, 18, 20, 22, 24, 25, 27, 30, 32, 35, 36, 40], empty: [10, 12, 15, 18, 20, 24, 25, 30, 35, 40], each: [1.5, 9.5], needs: ['math:decimalTimes', 'math:weights'] },
        { story: 'load', unit: 'kg', one: [60, 70, 80, 90, 100, 110, 120, 130, 140, 150], empty: [60, 80, 100, 120, 150, 180, 200, 240], each: [11, 19], needs: ['math:times', 'math:weights'] },
    ] },
];

// What a cell is worth and how the length stands on a plank, by grade; the bridges take turns with them.
// write: plain = the number itself, tasks = a task of the grade whose answer is the length (src/tasks/maths.js).
// The numbers stay in the range of the grade: to 20, to 100, to 1000, then decimals (as in MATHS_BY_GRADE).
export const BUILDER_BY_GRADE = [
    { from: 1, looks: [{ unit: 1, write: 'plain' }, { unit: 1, write: 'plain' }, { unit: 1, write: 'tasks' }] },
    { from: 2, looks: [{ unit: 1, write: 'tasks' }, { unit: 5, write: 'plain' }, { unit: 2, write: 'tasks' }] },
    { from: 3, looks: [{ unit: 25, write: 'plain' }, { unit: 4, write: 'tasks' }, { unit: 1, write: 'tasks' }] },
    { from: 4, looks: [{ unit: 75, write: 'plain' }, { unit: 6, write: 'tasks' }, { unit: 8, write: 'tasks' }] },
    { from: 6, looks: [{ unit: 0.25, write: 'plain' }, { unit: 1, write: 'tasks' }, { unit: 0.15, write: 'plain' }] },
    { from: 7, looks: [{ unit: 0.25, write: 'plain' }, { unit: 0.15, write: 'plain' }, { unit: 0.125, write: 'plain' }] },
    { from: 9, looks: [{ unit: 1, write: 'tasks' }, { unit: 0.15, write: 'plain' }] },
];
// English and Italian dragons have the numbers written as words: by class the largest one (max) and what a cell of a plank can be worth (units).
// joined: from this class on a language also writes the numbers between the tens ("forty-two"), with units of its own: English from class 5, where it
// is the first foreign language of the Gymnasium. The units are chosen by the room on a plank in the pile, eight letters on a phone 360 px wide ("eighteen"):
// a longer word hangs on a tag over its plank (pile.js). With 5, 4 and 6 that is one plank in four; with 7 it was nearly every plank.
export const BUILDER_WORDS = [
    { from: 3, max: 20, units: [1, 10] },
    { from: 4, max: 100, units: [1, 10] },
    { from: 5, max: 100, units: [1, 10], joined: { english: { units: [5, 4, 6] } } },
];

export const BUILDER_TEXT = {
    bridges: (count, say) => `${count} Brücken! ${say}`,
    // the whole of it in three steps, for the "?" (the first game shows them one at a time, as they come: teach…)
    steps: {
        planks: 'Zieh Bretter in die Lücke, bis ihre Längen genau passen.',
        train: 'Rechne die Aufgabe. Dann zieh Balken zum gelben Punkt.',
        cart: 'Lade in den Wagen, was noch fehlt. Die Rechnung steht unten.',
        budget: 'Setz Balken und Seile. Rechne, was sie kosten.',
        go: 'Fertig? Dann tippe auf „Los!“',
    },
    teachPlank: 'Zieh ein Brett zur Lücke!',
    teachPlankMore: 'Super! Welches Brett füllt den Rest?',
    teachStrut: 'Zieh einen Balken vom Fels zum gelben Punkt!',
    teachGo: 'Fertig gebaut? Dann tippe auf „Los!“',
    closed: (gap) => `Genau ${gap}, das passt! Jetzt die Balken!`,
    braced: (gap) => `Genau ${gap}, das passt! Die Balken stehen schon. Los!`, // a round whose struts are not the child's work
    joined: 'Der Balken sitzt!',
    girder: 'Das ist Stahl! Er reicht weit, kostet aber mehr.',
    taken: 'Weg ist er. Du kannst ihn neu setzen.',
    again: 'Da ist deine Brücke wieder. Bau weiter!',
    long: (sum, gap) => `${sum}. Das ist mehr als ${gap}!`,
    site: (sum, planks) => 'Baustelle: ' + sum + '. Bretter: ' + planks.join('; '), // what the picture shows, for who cannot see it
    start: 'Los!',
    planksFirst: 'Erst die Bretter, dann die Balken!',
    // what the train carries is asked in a bubble of its own and written there (weight.js); the dragon only leads up to it
    reckon: (gap) => `Genau ${gap}, das passt! Jetzt rechnen wir.`,
    weigh: {
        count: (a, b, many) => `Vorn ${a} ${many}, hinten ${b}. Wie viele sind es zusammen?`,
        rows: (wagons, each, many) => `${wagons} Wagen, in jedem ${each} ${many}. Wie viele sind das?`,
        load: (empty, count, many, each) => `Wagen ${empty}, ${count} ${many} je ${each}. Wie schwer?`,
    },
    weighRows: (added, total) => `In jedem Wagen gleich viele: ${added} = ${total}.`,
    weighHow: (count, each, cargo, one, total, unit) => `${count} · ${each}${unit} = ${cargo}${unit}.\n${one}${unit} + ${cargo}${unit} = ${total}${unit}.`, // a line for every step, as billHow: a sum is not parted at the end of a line
    weighed: (sum) => `Stimmt! ${sum}. Jetzt die Balken!`,
    weighFirst: 'Erst rechnen, dann gibt es die Balken!',
    weighing: (sum) => 'Rechnen: ' + sum, // for who cannot see the picture
    // a bridge within a budget: what its struts cost is worked out before the drive
    billHow: (steps) => steps.map((step) => `${step}.`).join('\n'),
    purse: (money) => `Geld: ${money}`, // on the board
    budget: (gap, money, steel) => `Genau ${gap}, das passt! Für ${steel ? 'Holz und Stahl' : 'Balken und Seile'} hast du ${money}.`,
    bill: 'Was kostet das zusammen?',
    billFirst: 'Erst rechnen: Was kostet das zusammen?',
    afford: (total, left) => (left ? `${total}! ${left} bleiben übrig.` : `${total}! Genau so viel hast du.`),
    dear: (total, money, cheaper) => `Das sind ${total}, du hast nur ${money}. Nimm etwas weg${cheaper ? ' oder nimm ein Seil' : ''}!`,
    roped: 'Jetzt ist es ein Seil. Ein Seil kann nur ziehen!',
    teachRope: 'Tipp auf den Balken: Er wird ein Seil.',
    // the wagon is loaded: what the dragon tells, and what it says to a load that is not the most it may take
    // (what is in the wagon already hangs on it as a tag, what a supply weighs stands on it, the sum on the board: the dragon only says how much may come along)
    load: {
        count: (total, many) => 'In den Wagen passen ' + total + ' ' + many + '. Wie viele fehlen?',
        rows: (total, many) => 'Der Wagen trägt ' + total + '. Wie viele ' + many + ' noch?',
        sum: (total) => 'Der Wagen trägt ' + total + '. Was passt noch genau dazu?',
    },
    heavy: {
        count: (held, many) => held + ' ' + many + '! So viele passen nicht hinein.',
        rows: (held) => held + '! Das ist zu schwer. Nimm wieder etwas heraus!',
        sum: (held) => held + '! Das ist zu schwer. Nimm wieder etwas heraus!',
    },
    light: { count: 'Da passt noch mehr hinein! Ich will so viele wie möglich.', rows: 'Da passt noch mehr hinein! Ich will so viele wie möglich.', sum: 'Da ist noch Platz! Was passt genau hinein?' },
    dock: (sum, ready) => 'Wagen laden: ' + sum + '. Bereit: ' + ready.join('; '),
    stuck: 'Nun passt kein Brett mehr in den Rest. Tippe eins wieder weg!',
    noRoom: 'Kein Platz dafür. Tippe auf ein Brett, dann kommt es weg.',
    open: 'Hui, da ist noch ein Loch! Welches Brett passt hinein?',
    fault: {
        far: 'So lang ist kein Balken. Such einen näheren Punkt!',
        firm: 'Die zwei Punkte sind schon ganz fest.',
        deck: 'Da liegt schon der Weg. Zieh nach oben oder unten!',
        twice: 'Da ist schon ein Balken.',
        none: 'Alle Balken sind verbaut. Tippe auf einen, dann kommt er weg.',
    },
    go: ['Los geht’s! Ich ziehe!', 'Hü! Wir rollen los!', 'Mal sehen, ob sie hält!'],
    goWalk: ['Los geht’s! Ich laufe hinüber!', 'Tipp, tapp! Ich komme!', 'Mal sehen, ob sie hält!'],
    // who is coming, where the place's own sentence does not fit the round
    comes: {
        walk: ['Heute gehen wir zu Fuß! Welche Bretter passen?', 'Zu Fuß hinüber! Welche Bretter füllen die Lücke?'],
        cart: ['Mein Wagen soll hinüber! Welche Bretter passen?', 'Erst die Bretter, dann lade ich den Wagen voll!'],
        train: ['Heute wird es schwer! Welche Bretter passen genau?'],
    },
    creak: ['Huch, das knarzt!', 'Hihi, das wackelt!'],
    fell: {
        bare: 'Platsch! Haha! Am gelben Punkt hat ein Balken gefehlt.',
        shift: 'Platsch! Da hat sich was verschoben. Ein Dreieck hält besser!',
        bend: 'Platsch! Das lange Brett hat sich zu sehr gebogen.',
        strut: 'Platsch! Der rote Balken hatte zu viel zu tragen. Hilf ihm!',
        rope: 'Platsch! Ein Seil kann nur ziehen. Dort muss ein Balken hin!',
    },
    hint: 'Tipp: Probier mal die gestrichelte Linie!',
    crossed: ['Juhu, sie hält! Das hat Spaß gemacht!', 'Drüben! Du baust ja super!', 'Hui, war das schön wackelig!'],
    held: (right, asked, needed) => `Die Brücken halten! ${right} von ${asked} Aufgaben hast du gleich richtig gerechnet. Schaffst du ${needed}?`,
    won: (name, count) => `${count === 2 ? 'Beide' : `Alle ${count}`} Brücken halten! ${name} will am liebsten gleich noch mal rüber.`,
    pause: (name) => `Haha, war das nass! ${name} fischt alles heraus. Deine Brücke wartet. Nochmal?`,
};
