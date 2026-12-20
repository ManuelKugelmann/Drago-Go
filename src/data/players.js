// Names a player can pick on this device. Picked, never typed: no real name ends up in the game.
// A name is an adjective and an animal; the adjective takes the ending of the animal's gender.
export const PLAYER_ADJECTIVES = ['Flink', 'Mutig', 'Schlau', 'Lustig', 'Froh', 'Wild', 'Leis', 'Stark', 'Bunt', 'Klug', 'Munter', 'Tapfer'];

/** g: 'm' der, 'f' die, 'n' das */
export const PLAYER_ANIMALS = [
    { name: 'Fuchs', g: 'm' }, { name: 'Dachs', g: 'm' }, { name: 'Igel', g: 'm' }, { name: 'Otter', g: 'm' }, { name: 'Biber', g: 'm' },
    { name: 'Luchs', g: 'm' }, { name: 'Falke', g: 'm' }, { name: 'Hase', g: 'm' },
    { name: 'Eule', g: 'f' }, { name: 'Maus', g: 'f' }, { name: 'Robbe', g: 'f' }, { name: 'Biene', g: 'f' }, { name: 'Ente', g: 'f' },
    { name: 'Wiesel', g: 'n' }, { name: 'Reh', g: 'n' }, { name: 'Küken', g: 'n' }
];

export const ADJECTIVE_ENDING = { m: 'er', f: 'e', n: 'es' };

/** As many players as fit on one screen of a phone – brothers, sisters, a friend. */
export const MAX_PLAYERS = 6;
