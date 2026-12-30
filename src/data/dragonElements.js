// The colours an element gives a dragon, for any of the painted species (src/dragons/painted/colours.js puts them on).
// Outlines, eyes, blush, and what else is neither body, belly, horns nor wing keep the colours they were painted in.
import { MANE_COLOURS } from './dragonManes.js';

export const ELEMENTS = {
    fire: { body: '#a34e35', belly: '#ecca98', horns: '#4c3334', wing: '#c17f4e' }, // embers
    ice: { body: '#a9c1cc', belly: '#f0eee6', horns: '#77798e', wing: '#c6d2d6' },
    earth: { body: '#8a6a4c', belly: '#e2d1b2', horns: '#57543f', wing: '#ab8a60' },
    light: { body: '#dfc691', belly: '#f8f1e2', horns: '#a98349', wing: '#e3c9b3' }, // wheat
    lightning: { body: '#59617f', belly: '#e9dfc6', horns: '#bda068', wing: '#93a8b4' }, // a thundercloud
    poison: { body: '#6c5672', belly: '#d2cda6', horns: '#69734f', wing: '#9ba178' }, // aubergine and lichen
    metal: { body: '#858d94', belly: '#dddbd3', horns: '#b9a780', wing: '#a5adb2', residue: 0.35 },
    wood: { body: '#7c5a40', belly: '#dfc9a2', horns: '#5b6643', wing: '#969b6b' },
    plasma: { body: '#7e4560', belly: '#e7d0d0', horns: '#8d8594', wing: '#847a94' },
    night: { body: '#3f4764', belly: '#c4c4d2', horns: '#cdbf96', wing: '#6e698b' },
    ...MANE_COLOURS,
    rainbow: { body: '#d8d6d8', belly: '#ebe2dc', horns: '#a59db2', wing: '#c0cace' },
};
/** What a wild dragon can come in by chance. The rainbow belongs to a kind of its own and stays something special, the colours of manes (dragonManes.js) go with those. */
export const WILD_ELEMENTS = Object.keys(ELEMENTS).filter((name) => name !== 'rainbow' && !Object.hasOwn(MANE_COLOURS, name));

// How an element (or the species' own colours) is worn. lighter: added to the lightness, stronger: factor on the colour, turn: degrees round the colour circle (red, yellow, green, blue).
export const STYLES = {
    soft: { lighter: 0.06, stronger: 0.75, turn: 0 },
    deep: { lighter: -0.08, stronger: 1.05, turn: 0 },
    forward: { lighter: 0.01, stronger: 1, turn: 14 },
    backward: { lighter: -0.01, stronger: 1, turn: -14 },
    dark: { lighter: -0.11, stronger: 0.6, turn: 0 },
    sandy: { lighter: 0.13, stronger: 0.7, turn: 6 },
    silver: { lighter: 0.05, stronger: 0.28, turn: 0 },
};
/** Those that are the coats of one kind of animal: a fox is red, nearly black, sandy or silver grey. */
export const COATS = ['dark', 'sandy', 'silver'];
