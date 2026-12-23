// The dragons' home: a floating rock with caverns, seen cut open from the side. Lengths are scene units;
// the scene is SCENE.height units high and as wide as the rooms need.

export const SCENE = { height: 640, upperFloor: 300, lowerFloor: 560, roomHeight: 204, edge: 40 };

/** Where a dragon goes for how it feels. Dragons that find no free place there rest in a nest. */
export const ROOM_FOR_MOOD = { hungry: 'pantry', sick: 'nest', curious: 'nook', happy: 'play' };

// level: 0 = upper caverns, 1 = lower caverns. x, width: the cavern. slots: x of each dragon place.
// things: what stands in the room, by x; each is drawn by src/base/things.js and may be tapped.
// view: the world (data/worlds.js) behind it, seen through its opening: public/art/base/view-<view>.webp.
export const ROOMS = [
    { id: 'mouth', level: 0, x: 0, width: 300, slots: [], things: [{ id: 'exit', x: 96 }, { id: 'lectern', x: 222 }] },
    { id: 'pantry', view: 'pantry', level: 0, x: 320, width: 400, slots: [545, 665], things: [{ id: 'basket', x: 385 }, { id: 'pot', x: 450 }, { id: 'crystals', x: 418, lift: 118 }, { id: 'starlamp', x: 610, lift: 96 }] },
    { id: 'nest', view: 'nests', level: 0, x: 740, width: 400, slots: [810, 940, 1070], things: [{ id: 'nest', x: 810 }, { id: 'nest', x: 940 }, { id: 'nest', x: 1070 }] },
    { id: 'gate', level: 1, x: 60, width: 240, slots: [], things: [{ id: 'gate', x: 170 }] },
    { id: 'play', view: 'play', level: 1, x: 320, width: 400, slots: [520, 660], things: [{ id: 'chest', x: 385 }] },
    { id: 'nook', view: 'nook', level: 1, x: 740, width: 400, slots: [990, 1092], things: [{ id: 'slate', x: 830 }] },
    { id: 'sea', level: 1, x: 1160, width: 240, slots: [], things: [{ id: 'tunnel', x: 1280 }] },
];

/** How the lanterns of a discovered room can shine. */
const LIGHTS = [
    { id: 'warm', name: 'Goldgelb', color: '#ffd66b' },
    { id: 'sea', name: 'Meerblau', color: '#8fe3ff' },
    { id: 'rose', name: 'Rosenrot', color: '#ffb3d1' },
];

// What the child discovers, with a dragon's help. The home starts with the cave mouth, the pantry and the nests.
// kind 'room': a cavern is cleared and lit, the child chooses its light. kind 'passage': a way is dug that
// leads somewhere else (target: 'garden' | 'adventure'; level: which adventure level, an id of data/islands.js
// that the adventure may not know yet). room: the cavern of ROOMS it opens.
// cost: stars, paid when the work is done. tasks: how many tasks the child solves while the dragon digs.
// after: discoveries that must be done first. line: what the dragon says at the end.
export const DISCOVERIES = [
    { id: 'play', kind: 'room', room: 'play', name: 'Spielhöhle freiräumen', cost: 2, tasks: 2, after: [], looks: LIGHTS, line: 'So viel Platz zum Toben! Schau, die Spielkiste!' },
    { id: 'nook', kind: 'room', room: 'nook', name: 'Lesehöhle hell machen', cost: 3, tasks: 2, after: ['play'], looks: LIGHTS, line: 'Jetzt ist es hell. Hier lerne ich gern mit dir!' },
    { id: 'gate', kind: 'passage', room: 'gate', target: 'garden', name: 'Gang zum Garten graben', cost: 6, tasks: 3, after: ['play'], looks: [], line: 'Riechst du die Blumen? Durch diese Tür geht es in den Garten!' },
    { id: 'sea', kind: 'passage', room: 'sea', target: 'adventure', level: 'sea', name: 'Tunnel in die Tiefe graben', cost: 12, tasks: 4, after: ['nook'], looks: [], line: 'Hörst du das Rauschen? Da unten liegt ein Meer. Komm, wir gehen auf ein Abenteuer!' },
];

/** Dragons of one kind that live here together dig a cavern of their own, a small world for them alone: from how many on, and what it is called. Its world is cave-<kind> in data/worlds.js; a kind without such a world is not in the list. */
export const KIN = {
    from: 2,
    names: { fire: 'Gluthöhle', ice: 'Eishöhle', water: 'Wassergrotte', desert: 'Sandhöhle', forest: 'Waldhöhle', mountain: 'Berghöhle' },
};
/** What the home says when such a cavern is there for the first time. kind: 'Feuerdrachen'. */
export const kinText = (kind, name) => `Schau, hier wohnen jetzt mehrere ${kind}. Sie haben sich eine ${name} gegraben!`;

/** More friends than places: further caverns are added to the right, lower level first: those of one kind, then more nests. */
export const EXTRA_ROOM = { width: 400, gap: 20, slots: [80, 200, 320] };

/** The wooden signs: what a thing is called when it is tapped. */
export const SIGNS = {
    exit: 'Zur Karte',
    basket: 'Beerenkorb',
    gate: 'Zum Garten',
    chest: 'Spielkiste',
    lectern: 'Drachenbuch',
    slate: 'Aufgaben',
    tunnel: 'Abenteuer',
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
    pickDragonToFeed: 'Tippe einen Drachen an, dann bekommt er eine Beere!',
    pickDragonToLearn: 'Tippe erst einen Drachen an. Dann lernen wir zusammen!',
    pickDragonToPlay: 'Tippe erst einen Drachen an. Dann spielen wir zusammen!',
    starLantern: 'Die Sternenlaterne von Funkel! Jeden Abend schaut der kleine Stern hier vorbei.',
    pickDragonToExplore: 'Tippe erst einen Drachen an. Dann gehen wir zusammen los!',
    notYet: 'Hier kommen wir später hin. Erst ist eine andere Höhle dran!',
    digLater: 'Wir machen später weiter. Was schon geschafft ist, bleibt!',
    cured: 'Juhu, ich bin wieder munter! Danke, dass du da bist!',
    berriesOutside: 'Der Korb ist leer. Draußen an den Büschen wachsen neue Beeren!',
    chooseLight: 'Geschafft! Wie soll die Laterne leuchten?',
};
