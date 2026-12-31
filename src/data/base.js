// The dragons' home: a hollow world full of caverns. Where each one opens in it is in data/hollow.js, what lies behind the opening in data/worlds.js.

/** Where a dragon goes that needs something. Who finds no free place there rests in a nest; who needs nothing is all over the home (base/layout.js). */
export const ROOM_FOR_MOOD = { hungry: 'pantry', sick: 'nest', curious: 'nook' };

/** What a dragon that needs nothing is up to in a cavern, by its view, and the games it thinks of there: only what belongs to the place. In the meadow one romps, races and flies; in the library lie books and board games to learn with; in
 * the kitchen there is something to cook, to weigh and to put away; in the caverns of the kinds waits what their land has. Everything else is in the chest beside the wishes. asks: what it says when one of these games is among its wishes. */
export const PASTIMES = {
    pantry: {
        says: 'Hier riecht es so gut! Was es wohl heute gibt?', games: ['kitchen', 'slice', 'compare', 'tidy'],
        asks: { kitchen: 'Hier riecht es so gut! Wollen wir kochen?', tidy: 'Hier steht so viel herum! Räumen wir auf?', slice: 'So viel leckeres Obst! Machen wir Salat?', compare: 'Schau, die Waage! Was wiegt wohl mehr?' },
    },
    nook: {
        says: 'Ich blättere in den Büchern. Was da alles steht!', games: ['story', 'bridge', 'sentence', 'articles', 'sudoku', 'pyramid', 'trio', 'gems', 'clock', 'hike'],
        asks: { story: 'Ich blättere in den Büchern. Liest du mit?', hike: 'Hier liegt eine alte Wanderkarte! Findest du den Weg?', ...Object.fromEntries(['sudoku', 'pyramid', 'trio', 'gems'].map((id) => [id, 'Hier liegen Brettspiele zum Knobeln. Spielst du mit?'])) },
    },
    play: { says: 'Hier ist Platz zum Toben! Spielst du mit?', games: ['race', 'ride', 'double', 'ember', 'lovers'] },
    nests: { says: 'Hier ist es weich und still. Schön, dass du da bist!', games: ['pairs', 'story', 'lovers'] },
    'cave-fire': { says: 'Hier glüht und summt es überall. Machst du mit?', games: ['ember', 'gears', 'gems'] },
    'cave-ice': { says: 'So viel Schnee! Was machen wir damit?', games: ['double', 'ride', 'builder'] },
    'cave-water': { says: 'Hörst du es plätschern? Komm, wir gehen los!', games: ['builder', 'path', 'bridge'] },
    'cave-desert': { says: 'Unter dem Sand liegt bestimmt etwas!', games: ['treasure', 'dig', 'trio'] },
    'cave-forest': { says: 'Hier führen viele Wege durch das Moos.', games: ['path', 'maze', 'hike', 'builder'] },
    'cave-mountain': { says: 'Im Berg gibt es so viel zu entdecken!', games: ['maze', 'dig', 'gears'] },
};

/** What it says there: it asks only for what the child finds among its wishes (base/wishes.js). */
export const pastimeLine = ({ says, asks = {} }, wishes) => asks[wishes.find(({ id }) => asks[id])?.id] ?? says;

/** Dragons of one kind that live here together dig a cavern of their own, a small world for them alone: from how many on, and what it is called. Its world is cave-<kind> in data/worlds.js; a kind without such a world is not in the list. */
export const KIN = {
    from: 2,
    names: { fire: 'Gluthöhle', ice: 'Eishöhle', water: 'Wassergrotte', desert: 'Sandhöhle', forest: 'Waldhöhle', mountain: 'Berghöhle' },
};
/** What the home says when such a cavern is there for the first time. kind: 'Feuerdrachen'. */
export const kinText = (kind, name) => `Schau, hier wohnen jetzt mehrere ${kind}. Sie haben sich eine ${name} gegraben!`;

/** What lies ready at the side of a cavern of one kind: a game that belongs to its ground. */
const AT_THE_SIDE = { fire: 'ember', ice: 'double', water: 'pairs', desert: 'dig', forest: 'maze', mountain: 'treasure' };
/** And at its other side something out of nature: the chapter a dragon asks about there (data/natureLessons.js), and its picture. */
const NATURE_THERE = { fire: 'light', ice: 'weather', water: 'pond', desert: 'seeds', forest: 'soil', mountain: 'stones' };
export const NATURE_THINGS = {
    light: 'things/fire-bowl-bare', weather: 'plants/frost-grass', pond: 'plants/iris', seeds: 'farm/cactus-tall', soil: 'dig/find-humus', stones: 'adventure/cave-crystal-violet',
    eggs: 'things/nest', bees: 'farm/hive',
};

// Every cavern there can ever be, each at its place in the rock from the beginning: the closed ones lie behind boulders.
// view: its world (data/worlds.js), seen through the opening as public/art/base/view-<view>.webp (what leads out under the sky: base/hollow/vista.js).
// inside: the world one comes into, where it is another one than its view: the same cavern with plants and light of its own.
// toys: games that lie ready there, at the sides: whoever looks round finds them. nature: what a dragon asks about at the thing of NATURE_THINGS that stands there.
// leads: through it one gets to that land of the map (map/lands.js). things: what stands in it and can be used (drawn by src/base/things.js). from: it is dug when so many dragons live here; kind: when so many of one kind do (KIN).
export const ROOMS = [
    { id: 'pantry', view: 'pantry', name: 'Küche', things: ['basket', 'pot', 'well', 'list', 'crystals', 'emberlamp'], toys: ['slice', 'compare', 'tidy'] },
    { id: 'nest', view: 'nests', name: 'Nester', things: [], toys: ['story'], nature: 'eggs' },
    { id: 'play', view: 'play', name: 'Spielwiese', things: ['chest', 'lantern'], toys: ['ride'], nature: 'bees' },
    { id: 'nook', view: 'nook', name: 'Bücherei', things: ['lectern', 'slate'], toys: ['story', 'hike', 'sudoku', 'trio'] },
    { id: 'gate', view: 'garden', name: 'Garten', passage: true, things: [] },
    { id: 'sea', view: 'sea', name: 'Abenteuer', passage: true, things: [] },
    { id: 'station', view: 'station', name: 'Bahnhof', passage: true, things: [] },
    { id: 'world', view: 'world', name: 'Hohlwelt', passage: true, leads: 'hollow', things: [] },
    { id: 'sky', view: 'sky', name: 'Draußen', passage: true, leads: 'outside', things: [] },
    { id: 'nest2', view: 'nests', inside: 'nests-fern', name: 'Farnnester', from: 10, things: [] },
    { id: 'nest3', view: 'nests', inside: 'nests-moss', name: 'Moosnester', from: 16, things: [] },
    { id: 'nest4', view: 'nests', inside: 'nests-ivy', name: 'Efeunester', from: 22, things: [] },
    { id: 'nest5', view: 'nests', inside: 'nests-wind', name: 'Windnester', from: 28, things: [] },
    ...Object.entries(KIN.names).map(([kind, name]) => ({ id: `cave-${kind}`, view: `cave-${kind}`, name, kind, things: [], toys: [AT_THE_SIDE[kind]], nature: NATURE_THERE[kind] })),
];

/** How the lanterns of a discovered room can shine. */
const LIGHTS = [
    { id: 'warm', name: 'Goldgelb', color: '#ffd66b' },
    { id: 'sea', name: 'Meerblau', color: '#8fe3ff' },
    { id: 'rose', name: 'Rosenrot', color: '#ffb3d1' },
];

// What the child discovers, with a dragon's help. The home starts with the kitchen, the nests and the library.
// kind 'room': a cavern is cleared and lit, the child chooses its light. kind 'passage': a way is dug that
// leads somewhere else (target: 'adventure'); the way to the garden is open from the first day. room: the cavern of ROOMS it opens.
// cost: stars, paid for its light when all is cleared away. What lies there is in data/rubble.js.
// after: discoveries that must be done first. line: what the dragon says at the end. brings: something of data/unlocks.js that is known with it.
// shown: a dragon leads the child to it when there are stars enough (data/unlocks.js, by the same id); it costs nothing, and for a child from before that order it is open.
export const DISCOVERIES = [
    { id: 'play', kind: 'room', room: 'play', name: 'Spielwiese freiräumen', cost: 2, after: [], looks: LIGHTS, brings: 'chest', line: 'So viel Platz zum Toben! Schau, die Spielkiste!' },
    { id: 'library', kind: 'room', room: 'nook', name: 'Bücherei freiräumen', cost: 0, after: [], looks: [], shown: true, line: 'Unsere Bücherei! Hier steht alles über uns Drachen.' },
    { id: 'garden', kind: 'passage', room: 'gate', name: 'Weg in den Garten freiräumen', cost: 0, after: [], looks: [], shown: true, line: 'Der Weg in den Garten ist frei! Mit Sternen machen wir ihn schön.' },
    { id: 'market', kind: 'passage', room: 'station', name: 'Bahnhof freiräumen', cost: 0, after: [], looks: [], shown: true, line: 'Der Bahnhof ist frei! Mit dem Zug fahren wir zum Markt.' },
    { id: 'hollow', kind: 'passage', room: 'world', name: 'Tor zur Hohlwelt freiräumen', cost: 0, after: [], looks: [], shown: true, line: 'Das große Tor ist frei! Dahinter liegt die Hohlwelt.' },
    { id: 'sea', kind: 'passage', room: 'sea', target: 'adventure', name: 'Tunnel in die Tiefe graben', cost: 12, after: ['play'], looks: [], line: 'Hörst du das Rauschen? Dahinter liegt ein Meer mit einer Insel. Komm, wir gehen auf ein Abenteuer!' },
];

/** What the home says about a place in the rock where nobody has dug yet. room: of ROOMS; kind: 'Feuerdrachen'. */
export const undugText = (room, kind) => (room.kind ? `Hier ist noch Fels. Zwei ${kind} graben sich hier eine ${room.name}!` : 'Hier ist noch Fels. Wenn mehr Drachen bei dir wohnen, graben sie weiter!');

/** The wooden signs: what a thing is called when it is tapped. */
export const SIGNS = {
    exit: 'Zur Karte',
    pot: 'Kochtopf',
    well: 'Brunnen',
    list: 'Einkaufszettel',
    basket: 'Beerenkorb',
    goals: 'Heute zu tun',
    chest: 'Spielkiste',
    lectern: 'Drachenbuch',
    slate: 'Schulheft',
    tunnel: 'Weiter hinten', // where more dragons live in a cavern than have room in its front part
    crystals: 'Große Glutkristalle',
    emberlamp: 'Glutlaterne',
    lantern: 'Laterne', // the one whose light the child has chosen: a tap, and another can be chosen
};

// What the row of large ember crystals says: one crystal hides in every adventure.
export function keepsakeText(found, all) {
    if (found === 0) return 'Hier ist Platz für große Glutkristalle. In jedem Abenteuer liegt einer versteckt!';
    if (found >= all) return `Alle ${all} großen Glutkristalle gefunden! Wie das glüht!`;
    return `${found} von ${all} großen Glutkristallen gefunden. Die anderen liegen noch im Abenteuer versteckt.`;
}

/** What a dragon says when the child taps the bar that shows how it grows. */
export function growthText(level, tasksLeft) {
    if (tasksLeft === 0) return 'Ich bin ganz groß geworden. Danke!';
    return `Noch ${tasksLeft === 1 ? '1 Aufgabe' : `${tasksLeft} Aufgaben`}, dann wachse ich: Stufe ${level + 1}!`;
}

/** What a dragon says when it has got what it needed, by its mood before (care/care.js). */
export const GLAD = {
    sick: 'Juhu, ich bin wieder munter! Danke, dass du da bist!',
    hungry: 'Mmh, das hat geschmeckt! Jetzt bin ich satt.',
    curious: 'Juhu! Mit dir lerne ich gern.',
};

export const TEXTS = {
    dark: 'Hier ist es noch dunkel. Schau gleich noch einmal herein!', // before a cavern where nobody lives and whose picture has not come
    today: 'Heute', // at the board with what there is to do today
    dropBerry: 'Leg die Beere vor eine Höhle, in der ein Drache wohnt!',
    emberLantern: 'Die Glutlaterne von Funkel! Jeden Abend schaut der kleine Funke hier vorbei.',
    notYet: 'Hier kommen wir später hin. Erst ist eine andere Höhle dran!',
    digLater: 'Wir machen später weiter. Was schon geschafft ist, bleibt!',
    berriesOutside: 'Der Korb ist leer. Draußen an den Büschen wachsen neue Beeren!',
    findDragon: 'Finde einen Drachen!',
    wayFound: 'Schau, der Weg ins Abenteuer ist frei!',
    chooseLight: 'Geschafft! Wie soll die Laterne leuchten?',
    chooseAgain: 'Wie soll die Laterne leuchten?',
};
