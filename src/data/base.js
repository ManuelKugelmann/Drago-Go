// The dragons' home: a hollow world full of caverns. Where each one opens in it is in data/hollow.js, what lies behind the opening in data/worlds.js.

/** Where a dragon goes that needs something. Who finds no free place there rests in a nest; who needs nothing is all over the home (base/layout.js). */
export const ROOM_FOR_MOOD = { hungry: 'pantry', sick: 'nest', curious: 'nook' };

/** What a dragon that needs nothing is up to in a cavern, by its view, and the games it thinks of there. */
export const PASTIMES = {
    pantry: { says: 'Hier riecht es so gut! Wollen wir kochen?', games: ['kitchen', 'slice'] },
    nook: { says: 'Ich blättere in den Büchern. Liest du mit?', games: ['story', 'bridge', 'sentence', 'articles', 'pairs'] },
    play: { says: 'Hier ist Platz zum Toben! Spielst du mit?', games: ['ride', 'race', 'double', 'treasure'] },
    nests: { says: 'Hier ist es weich und still. Schön, dass du da bist!', games: ['nests', 'pairs'] },
};

/** Dragons of one kind that live here together dig a cavern of their own, a small world for them alone: from how many on, and what it is called. Its world is cave-<kind> in data/worlds.js; a kind without such a world is not in the list. */
export const KIN = {
    from: 2,
    names: { fire: 'Gluthöhle', ice: 'Eishöhle', water: 'Wassergrotte', desert: 'Sandhöhle', forest: 'Waldhöhle', mountain: 'Berghöhle' },
};
/** What the home says when such a cavern is there for the first time. kind: 'Feuerdrachen'. */
export const kinText = (kind, name) => `Schau, hier wohnen jetzt mehrere ${kind}. Sie haben sich eine ${name} gegraben!`;

// Every cavern there can ever be, each at its place in the rock from the beginning: the closed ones lie behind boulders.
// view: its world (data/worlds.js), seen through the opening as public/art/base/view-<view>.webp.
// marks: what stands beside its opening, so that one sees from afar what is in there: art (public/art/), side: where, in shares of half the opening's width, tall and up: in shares of its height, back: behind who stands there.
// things: what stands in it and can be used (drawn by src/base/things.js). from: it is dug when so many dragons live here; kind: when so many of one kind do (KIN).
export const ROOMS = [
    { id: 'pantry', view: 'pantry', name: 'Küche', marks: [{ art: 'things/pot', side: -0.95, tall: 0.4, back: 8 }, { art: 'things/toy-slice', side: 0.92, tall: 0.34, back: 8 }], things: ['basket', 'pot', 'crystals', 'starlamp'] },
    { id: 'nest', view: 'nests', name: 'Nester', things: [] },
    { id: 'play', view: 'play', name: 'Spielwiese', marks: [{ art: 'things/toy-ride', side: 0.92, tall: 0.66, back: 8 }, { art: 'things/toy-ball', side: -1.05, tall: 0.36 }], things: ['chest'] },
    { id: 'nook', view: 'nook', name: 'Bücherei', marks: [{ art: 'things/book-blue', side: -0.84, tall: 0.12 }, { art: 'things/book-red', side: -0.88, tall: 0.12, up: 0.1 }, { art: 'things/book-yellow', side: -0.81, tall: 0.12, up: 0.2 }, { art: 'things/lantern', side: 1.1, tall: 0.5 }], things: ['lectern', 'slate'] },
    { id: 'gate', view: 'garden', name: 'Garten', passage: true, marks: [{ art: 'garden/things/arch-red', side: 0, tall: 1.12, back: -26 }], things: [] },
    { id: 'sea', view: 'sea', name: 'Abenteuer', passage: true, marks: [{ art: 'garden/things/flag-sky', side: 0.98, tall: 0.9, back: -26 }, { art: 'adventure/chest-closed', side: -0.3, tall: 0.4 }], things: [] },
    { id: 'nest2', view: 'nests', name: 'Farnnester', from: 10, things: [] },
    { id: 'nest3', view: 'nests', name: 'Moosnester', from: 16, things: [] },
    ...Object.entries(KIN.names).map(([kind, name]) => ({ id: `cave-${kind}`, view: `cave-${kind}`, name, kind, things: [] })),
];

/** How the lanterns of a discovered room can shine. */
const LIGHTS = [
    { id: 'warm', name: 'Goldgelb', color: '#ffd66b' },
    { id: 'sea', name: 'Meerblau', color: '#8fe3ff' },
    { id: 'rose', name: 'Rosenrot', color: '#ffb3d1' },
];

// What the child discovers, with a dragon's help. The home starts with the kitchen and the nests.
// kind 'room': a cavern is cleared and lit, the child chooses its light. kind 'passage': a way is dug that
// leads somewhere else (target: 'adventure'); the way to the garden is open from the first day. room: the cavern of ROOMS it opens.
// cost: stars, paid when the work is done. tasks: how many tasks the child solves while the dragon digs.
// after: discoveries that must be done first. line: what the dragon says at the end.
export const DISCOVERIES = [
    { id: 'play', kind: 'room', room: 'play', name: 'Spielwiese freiräumen', cost: 2, tasks: 2, after: [], looks: LIGHTS, line: 'So viel Platz zum Toben! Schau, die Spielkiste!' },
    { id: 'nook', kind: 'room', room: 'nook', name: 'Bücherei hell machen', cost: 3, tasks: 2, after: ['play'], looks: LIGHTS, line: 'Jetzt ist es hell. Hier lerne ich gern mit dir!' },
    { id: 'sea', kind: 'passage', room: 'sea', target: 'adventure', name: 'Tunnel in die Tiefe graben', cost: 12, tasks: 4, after: ['nook'], looks: [], line: 'Hörst du das Rauschen? Dahinter liegt ein Meer mit einer Insel. Komm, wir gehen auf ein Abenteuer!' },
];

/** What the home says about a place in the rock where nobody has dug yet. room: of ROOMS; kind: 'Feuerdrachen'. */
export const undugText = (room, kind) => (room.kind ? `Hier ist noch Fels. Zwei ${kind} graben sich hier eine ${room.name}!` : 'Hier ist noch Fels. Wenn mehr Drachen bei dir wohnen, graben sie weiter!');

/** The wooden signs: what a thing is called when it is tapped. */
export const SIGNS = {
    exit: 'Zur Karte',
    pot: 'Kochtopf',
    basket: 'Beerenkorb',
    goals: 'Ziele für heute',
    chest: 'Spielkiste',
    lectern: 'Drachenbuch',
    slate: 'Aufgaben',
    tunnel: 'Weiter hinten', // where more dragons live in a cavern than have room in its front part
    crystals: 'Glitzerkristalle',
    starlamp: 'Sternenlaterne',
};

// What the shelf of glitter crystals says: one crystal hides in every adventure.
export function keepsakeText(found, all) {
    if (found === 0) return 'Hier ist Platz für Glitzerkristalle. In jedem Abenteuer liegt einer versteckt!';
    if (found >= all) return `Alle ${all} Glitzerkristalle gefunden! Wie das funkelt!`;
    return `${found} von ${all} Glitzerkristallen gefunden. Die anderen liegen noch im Abenteuer versteckt.`;
}

/** What a dragon says when the child taps the bar that shows how it grows. */
export function growthText(level, tasksLeft) {
    if (tasksLeft === 0) return 'Ich bin ganz groß geworden. Danke!';
    return `Noch ${tasksLeft === 1 ? '1 Aufgabe' : `${tasksLeft} Aufgaben`}, dann wachse ich: Stufe ${level + 1}!`;
}

export const TEXTS = {
    dropBerry: 'Leg die Beere vor eine Höhle, in der ein Drache wohnt!',
    starLantern: 'Die Sternenlaterne von Funkel! Jeden Abend schaut der kleine Stern hier vorbei.',
    notYet: 'Hier kommen wir später hin. Erst ist eine andere Höhle dran!',
    digLater: 'Wir machen später weiter. Was schon geschafft ist, bleibt!',
    cured: 'Juhu, ich bin wieder munter! Danke, dass du da bist!',
    berriesOutside: 'Der Korb ist leer. Draußen an den Büschen wachsen neue Beeren!',
    findDragon: 'Finde einen Drachen!',
    wayFound: 'Schau, der Weg ins Abenteuer ist frei!',
    chooseLight: 'Geschafft! Wie soll die Laterne leuchten?',
};
