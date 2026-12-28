// The light a painted place (public/art/deep/) throws back on a dragon that stands in it: from above, from what lies behind it and from the ground.
// Colours only, all of the same brightness. Made by scripts/find-surroundings.py out of the paintings.
export const SURROUNDINGS = {
    forest: { above: [0.99, 1.07, 0.78], behind: [1.07, 1.03, 0.75], below: [1.08, 1.04, 0.68] },
    water: { above: [0.7, 1.13, 1.11], behind: [0.81, 1.11, 0.96], below: [0.68, 1.14, 1.13] },
    ice: { above: [0.86, 1.05, 1.1], behind: [0.94, 1.03, 1.01], below: [0.95, 1.02, 1.01] },
    fire: { above: [0.96, 1.02, 1.02], behind: [1.29, 0.93, 0.68], below: [1.42, 0.84, 0.74] },
    desert: { above: [0.95, 1.03, 1.0], behind: [1.18, 0.99, 0.68], below: [1.24, 0.96, 0.68] },
    mountain: { above: [0.72, 1.09, 1.23], behind: [0.93, 1.04, 0.99], below: [1.06, 1.05, 0.68] },
    meadow: { above: [0.8, 1.07, 1.14], behind: [0.94, 1.05, 0.92], below: [1.04, 1.07, 0.68] },
    field: { above: [0.81, 1.07, 1.13], behind: [0.98, 1.06, 0.84], below: [1.11, 1.03, 0.68] },
    river: { above: [0.86, 1.06, 1.07], behind: [0.97, 1.08, 0.75], below: [0.95, 1.12, 0.68] },
    town: { above: [0.97, 1.02, 0.99], behind: [1.12, 0.99, 0.82], below: [1.1, 0.99, 0.85] },
    'cave-fire': { above: [1.07, 1.0, 0.88], behind: [1.18, 0.97, 0.77], below: [1.17, 0.97, 0.78] },
    'cave-ice': { above: [0.9, 1.03, 1.1], behind: [0.91, 1.03, 1.07], below: [0.92, 1.02, 1.07] },
    'cave-water': { above: [1.05, 1.01, 0.85], behind: [1.03, 1.02, 0.89], below: [1.04, 1.02, 0.85] },
    'cave-desert': { above: [1.11, 0.99, 0.83], behind: [1.1, 0.99, 0.83], below: [1.11, 1.0, 0.8] },
    'cave-forest': { above: [1.06, 1.01, 0.83], behind: [1.06, 1.01, 0.84], below: [1.08, 1.01, 0.8] },
    'cave-mountain': { above: [1.02, 0.99, 0.98], behind: [1.04, 0.98, 0.98], below: [1.04, 1.01, 0.88] },
    nests: { above: [1.05, 1.02, 0.82], behind: [1.06, 1.01, 0.83], below: [1.08, 1.03, 0.75] },
    library: { above: [1.18, 0.93, 0.89], behind: [1.24, 0.94, 0.74], below: [1.23, 0.95, 0.72] },
    'cave-play': { above: [1.15, 1.0, 0.68], behind: [1.14, 1.01, 0.69], below: [1.09, 1.04, 0.68] },
    'cave-pantry': { above: [1.18, 0.97, 0.77], behind: [1.17, 0.97, 0.77], below: [1.16, 0.98, 0.75] },
};
