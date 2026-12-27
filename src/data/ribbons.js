// The ribbon a child ties round the neck of a dragon it is especially fond of: its colour by the land the dragon comes from, so that it stands out from its skin, and what is said about it.
export const RIBBONS = { fire: '#5f7f86', ice: '#a8584a', water: '#c08a45', desert: '#5d7a6d', forest: '#a65f55', mountain: '#b98a3f', sky: '#a45c70' };
/** A dragon with a ribbon greets the child on the start screen so many times as often as one without. */
export const GREETS = 3;
export const RIBBON_TEXT = {
    tied: 'Ein Band für mich? Das trage ich gern!',
    loose: 'Heb es gut auf, ja?',
    label: (name, tied) => (tied ? `${name} das Band abnehmen` : `${name} ein Band umbinden`),
};
