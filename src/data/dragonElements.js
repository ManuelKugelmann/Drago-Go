// The colours an element gives a dragon, for any of the painted species (src/dragons/painted/colours.js puts them on).
// Outlines, eyes, blush, and what else is neither body, belly, horns nor wing keep the colours they were painted in.
export const ELEMENTS = {
    fire: { body: '#e2532f', belly: '#ffd98a', horns: '#6b2f3a', wing: '#ffab4a' },
    ice: { body: '#8fd0ee', belly: '#f4f8ff', horns: '#9a86dc', wing: '#cfe9ff' },
    earth: { body: '#a87a52', belly: '#f0dcb4', horns: '#5f6b4a', wing: '#c9a06a' },
    light: { body: '#ffd980', belly: '#fffaf0', horns: '#f0b73f', wing: '#ffd7c2' },
    lightning: { body: '#5a63c8', belly: '#fff0a0', horns: '#ffd22e', wing: '#8fe3ff' },
    poison: { body: '#8a5cc0', belly: '#d6f29a', horns: '#6fbf3a', wing: '#b8e85e' },
    metal: { body: '#8f9db0', belly: '#e3e9f0', horns: '#e3d3a0', wing: '#b9c6d6', residue: 0.35 },
    wood: { body: '#94653f', belly: '#ecd2a0', horns: '#5c8a3c', wing: '#a9cc6a' },
    plasma: { body: '#8f3f6c', belly: '#efd3dc', horns: '#5fb6c4', wing: '#7a6fb8' },
    night: { body: '#3f4a86', belly: '#c9cdf2', horns: '#e8d9a0', wing: '#7a6fc4' },
    rainbow: { body: '#d8d6d8', belly: '#ebe2dc', horns: '#a59db2', wing: '#c0cace' },
};
/** What a wild dragon can come in by chance. The rainbow belongs to a kind of its own and stays something special. */
export const WILD_ELEMENTS = Object.keys(ELEMENTS).filter((name) => name !== 'rainbow');

// How an element (or the species' own colours) is worn. lighter: added to the lightness, stronger: factor on the colour, turn: degrees round the colour circle (red, yellow, green, blue).
export const STYLES = {
    soft: { lighter: 0.07, stronger: 0.62, turn: 0 },
    deep: { lighter: -0.09, stronger: 1.1, turn: 0 },
    forward: { lighter: 0.01, stronger: 1.05, turn: 16 },
    backward: { lighter: -0.01, stronger: 1.05, turn: -16 },
};
