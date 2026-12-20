// The dragons' home: a floating rock with caverns, seen cut open from the side. Lengths are scene units;
// the scene is SCENE.height units high and as wide as the rooms need.

export const SCENE = { height: 640, top: 96, upperFloor: 300, lowerFloor: 560, roomHeight: 204, edge: 40 };

/** Where a dragon goes for how it feels. Dragons that find no free place there rest in a nest. */
export const ROOM_FOR_MOOD = { hungry: 'pantry', sick: 'nest', curious: 'nook', happy: 'play' };

// level: 0 = upper caverns, 1 = lower caverns. x, width: the cavern. slots: x of each dragon place.
// things: what stands in the room, by x; each is drawn by src/base/things.js and may be tapped.
export const ROOMS = [
    { id: 'mouth', level: 0, x: 0, width: 300, slots: [], things: [{ id: 'exit', x: 96 }] },
    { id: 'pantry', level: 0, x: 320, width: 400, slots: [545, 665], things: [{ id: 'basket', x: 385 }, { id: 'pot', x: 450 }] },
    { id: 'nest', level: 0, x: 740, width: 400, slots: [810, 940, 1070], things: [{ id: 'nest', x: 810 }, { id: 'nest', x: 940 }, { id: 'nest', x: 1070 }] },
    { id: 'gate', level: 1, x: 60, width: 240, slots: [], things: [{ id: 'gate', x: 170 }] },
    { id: 'play', level: 1, x: 320, width: 400, slots: [520, 660], things: [{ id: 'chest', x: 385 }] },
    { id: 'nook', level: 1, x: 740, width: 400, slots: [965, 1085], things: [{ id: 'lectern', x: 795 }, { id: 'slate', x: 872 }] },
];

/** More friends than places: further sleeping caverns are added to the right, lower level first. */
export const EXTRA_ROOM = { width: 400, gap: 20, slots: [80, 200, 320] };

/** The wooden signs: what a thing is called when it is tapped. */
export const SIGNS = {
    exit: 'Zur Karte',
    basket: 'Beerenkorb',
    gate: 'Zum Garten',
    chest: 'Spielkiste',
    lectern: 'Drachenbuch',
    slate: 'Aufgaben',
};

export const TEXTS = {
    pickDragonToFeed: 'Tippe einen Drachen an, dann bekommt er eine Beere!',
    pickDragonToLearn: 'Tippe erst einen Drachen an. Dann lernen wir zusammen!',
    pickDragonToPlay: 'Tippe erst einen Drachen an. Dann spielen wir zusammen!',
};
