// What a dragon and the child find in the valleys of the hollow world (src/map/finds.js): great stones, crystals, fallen trunks and high grass beside the ways. Every right answer is one piece for the purse.
// By material (src/care/materials.js). piece: how it looks (data/rubble.js); name: said by a screen reader.
export const FINDS_ON_MAP = {
    stone: { piece: 'boulder-2', name: 'Felsen', one: 'einen Stein' },
    crystal: { piece: 'crystal', name: 'Kristalle', one: 'einen Kristall' },
    wood: { piece: 'log', name: 'Baumstamm', one: 'ein Stück Holz' },
    fibre: { piece: 'reeds', name: 'Hohes Gras', one: 'ein Bündel Gras' },
};
/** So many pieces are at one place in a day. */
export const PIECES = { least: 3, most: 5 };
/** What there is in a valley, by its id (data/hollowWorld.js), one place after the other. scripts/area/invent.mjs puts them on the map: run it again after a change here. */
export const FOUND_IN = {
    lake: ['wood', 'fibre', 'stone'],
    ice: ['crystal', 'stone', 'crystal'],
    mountain: ['stone', 'crystal', 'stone', 'wood'],
    desert: ['stone', 'fibre', 'crystal'],
    sky: ['fibre', 'wood', 'crystal'],
    fire: ['stone', 'crystal', 'stone'],
    water: ['fibre', 'wood', 'fibre'],
    forest: ['wood', 'fibre', 'wood'],
};
/** On a ground of its own a piece looks otherwise: which coat of data/rubble.js, by the id of the valley. */
export const COATED = { ice: 'cave-ice', desert: 'cave-desert', fire: 'cave-fire' };
export const FIND_WORDS = {
    hello: (one) => `Für jede richtige Antwort gibt es ${one}!`,
    praise: ['Richtig! Wieder eins!', 'Genau! Das haben wir!', 'Super! Ab in den Korb!'],
    alone: 'Such dir erst einen Drachen. Dann sucht ihr zusammen!',
    empty: 'Hier habt ihr heute alles gefunden. Morgen ist wieder etwas da!',
    far: (metres) => `Das ist noch ${metres} m zu weit weg.`,
    found: (what) => `${what} für euch!`,
};
