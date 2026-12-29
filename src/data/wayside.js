// What stands beside the ways of the hollow world (src/map/wayside.js), once in a valley: a signpost that shows the way to another valley, a gate that leads to the one of a valley far away, a spring.
// By the id of the valley (data/hollowWorld.js); metres east and north of its middle, on open ground beside a way.
export const WAYSIDE = {
    lake: { sign: [-120, -192], gate: [272, -128], spring: [-336, -24] },
    ice: { sign: [-88, -40], gate: [0, 272] },
    mountain: { sign: [-24, 0], gate: [144, -216], spring: [-200, -264] },
    desert: { sign: [136, 248], gate: [192, -192], spring: [-240, -200] },
    sky: { sign: [0, 8], gate: [216, 144], spring: [-304, 128] },
    fire: { sign: [-72, 72], gate: [184, 184] },
    water: { sign: [-24, -32], gate: [24, 304] },
    forest: { sign: [0, -32], gate: [-200, -168], spring: [304, 128] },
};
/** The gates of two valleys that belong together: who goes in at one comes out at the other. */
export const GATE_PAIRS = [['ice', 'fire'], ['desert', 'water'], ['forest', 'sky'], ['lake', 'mountain']];

/** The pictures (scripts/cut-wayside.py). tasks: so many are solved there, once a day; sums: which of data/workSums.js, else what the dragon likes to ask; bare: so many metres around it nothing grows that would hide it. */
export const WAYSIDE_THINGS = {
    sign: { art: 'wayside/sign', tasks: 2, bare: 12, sums: 'way' },
    gate: { art: 'wayside/gate', tasks: 3, bare: 30 },
    spring: { art: 'wayside/spring', tasks: 3, bare: 17, sums: 'water' },
};
/** The opening of the gate, shares of its own picture: its middle, and half its width and height. What is seen in it: the painting of a meeting in that valley; closed: how faintly. */
export const RING = { x: 0.499, y: 0.398, wide: 0.348, high: 0.27, closed: 0.3 };
export const GATE_VIEWS = { lake: 'encounter-meadow', ice: 'encounter-ice', mountain: 'encounter-mountain', desert: 'encounter-desert', sky: 'encounter-sky', fire: 'encounter-fire', water: 'encounter-water', forest: 'encounter-forest' };
/** Where a signpost shines that has been woken: its shell and its joint, shares of the square picture on the map. */
export const SIGN_GLOWS = [{ x: 0.5, y: 0.1, r: 0.11 }, { x: 0.5, y: 0.63, r: 0.1 }];
/** Light in the dark, { x, y, r } as shares of the square picture on the map: the signpost that has been woken, the ring of an open gate; the water shines always. */
export const WAYSIDE_LIGHTS = { sign: SIGN_GLOWS, gate: [{ x: 0.5, y: 0.39, r: 0.3 }], spring: [{ x: 0.5, y: 0.62, r: 0.16 }] };

/** From this grade on the points of the compass are asked (LehrplanPLUS, HSU 3/4: finding one's way with a map). */
export const COMPASS_FROM = 3;
/** Clockwise from the north: its name, and where that is on a map. */
export const COMPASS = [['Norden', 'oben'], ['Nordosten', 'rechts oben'], ['Osten', 'rechts'], ['Südosten', 'rechts unten'], ['Süden', 'unten'], ['Südwesten', 'links unten'], ['Westen', 'links'], ['Nordwesten', 'links oben']];

export const WAYSIDE_WORDS = {
    far: (metres) => `Das ist noch ${metres} m zu weit weg.`,
    alone: 'Such dir erst einen Drachen. Dann schaut ihr euch das zusammen an!',
    praise: ['Richtig!', 'Genau so!', 'Stimmt, weiter geht es!'],
    sign: {
        name: 'Wegzeichen', hello: 'Ein altes Wegzeichen! Wenn wir richtig rechnen, leuchtet es.',
        shows: (valley) => `Das Zeichen leuchtet: Dort geht es in${valley.slice(2)}!`, fresh: 'Da warst du noch nie.',
        compass: (to, from, where) => `Auf einer Karte ist Norden oben. ${to} liegt dort ${where} vom ${from}. Welche Himmelsrichtung ist das?`,
        why: (where, name) => `Oben ist Norden, rechts Osten, unten Süden, links Westen: ${where} ist ${name}.`,
    },
    gate: { name: (valley) => `Tor in${valley.slice(2)}`, hello: 'Das Tor schläft. Jede richtige Antwort weckt es ein Stück!', open: 'Das Tor ist offen! Tippe es an, dann gehen wir hindurch.' },
    spring: {
        name: 'Quelle', hello: 'Frisches Wasser! Für jede richtige Antwort füllen wir eine Kanne.', empty: 'Die Kannen sind voll. Morgen holen wir wieder Wasser!',
        water: (cans) => `Alle haben getrunken, und für deinen Drachenacker ${cans === 1 ? 'ist eine Kanne' : `sind ${cans} Kannen`} Wasser dabei!`, enough: 'Alle haben getrunken! Für den Drachenacker ist schon genug Wasser da.',
    },
};
