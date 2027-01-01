// The painted places in which something moves, and in which of their layers: there is a small picture of what does (red water, green what the wind
// moves, blue sky) at public/art/deep/<place>-<layer>-living.webp. Written by scripts/living-places.py.
export const LIVING = {
    'river': ['behind', 'near'],
    'river-wide': ['behind'],
    'meadow': ['behind', 'near'],
    'meadow-wide': ['behind'],
    'field': ['behind', 'near'],
    'field-wide': ['behind'],
    'meadow-valley-wide': ['behind'],
    'meadow-trees-wide': ['behind'],
    'meadow-peaks-wide': ['behind'],
    'mountain': ['behind'],
    'mountain-wide': ['behind'],
    'town': ['behind'],
    'town-wide': ['behind'],
    'water': ['behind'],
    'water-wide': ['behind'],
    'forest': ['behind'],
    'forest-wide': ['behind'],
    'start': ['behind', 'near'],
    'start-dusk': ['behind', 'near'],
    'start-night': ['behind', 'near'],
};
// The places of the adventure whose one painting has such a picture: public/art/deep/place-<id>-living.webp.
export const LIVING_LANDS = ['four-stones', 'sea', 'cavern', 'crystal', 'forest', 'snow', 'oasis', 'summit'];
