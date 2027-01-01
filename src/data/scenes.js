// The places a dragon can be met in. A scene is what stands behind the dragon in the encounter: a painted
// picture where one exists (public/art/), a code-drawn sky and ground otherwise, and a few small things that
// float through the air. Seven scenes are the homes of the dragon categories; meadow, field, river and town come from the map.
//   floor  how far down the picture the ground begins on which a dragon can stand (0 top … 1 bottom); the scene
//          lifts the picture so that this line lies under the dragon's feet
//   before another floor for the picture without depth, where something painted stands at the first one: farther down, so that the dragon stands before it
//   level  where a dragon can stand: pieces of the picture's width [from, to] (0 left … 1 right) with level, bare ground at that line. Where the middle of the
//          picture is none of them, the scene moves the picture sideways until the nearest lies under the feet. Without it every place will do.
//   stone  a flat stone lies under the feet (the one of the meeting at the water, data/meetings.js): 'always' where the floor carries nothing,
//          'unlevel' only where no level ground can be brought there (a wide window). washed: water of this colour stands before its front
//   wide   for a window wider than high: how a dragon stands in the place's wide painting (deep/<id>-wide-behind, the one of the meeting in depth): floor, level and stone
//          as above; shape: its width by its height; near: what stands before it is a picture of its own (deep/<id>-wide-near); art: its painting where the place has none with depth. Without it the upright one hangs there, too;
//          alone: it is the only one of the place and hangs in windows held upright, too, where its middle is seen
//   art    file name in public/art/ without the ending, or null: then only sky and ground are drawn
//   sky    two colours, top to horizon;  ground  the colour below the horizon
//   motes  what floats: colour, how it moves (rise, fall, drift), how many, size in px
const WIDE = 2944 / 1344, BROAD = 2048 / 1344; // the shapes of the wide paintings
/** The names of the paintings with depth of a place (deep/<name>.json), the one for windows held upright first. */
export const paintingsNamed = (id) => (SCENES[id]?.wide?.alone ? [`${id}-wide`] : SCENES[id]?.wide && !SCENES[id].wide.art ? [id, `${id}-wide`] : [id]);

const POLLEN = { color: '#fff3a3', move: 'drift', count: 9, size: 6 };
export const SCENES = {
    forest: { floor: 0.6, level: [[0.48, 0.68]], stone: 'unlevel', wide: { shape: WIDE, floor: 0.76, level: [[0.32, 0.56]] }, art: 'encounter-forest', sky: ['#bfe3c8', '#e9f3c9'], ground: '#4f8a4a', motes: { color: '#f4e58a', move: 'drift', count: 10, size: 6 } },
    water: { floor: 0.7, level: [[0.34, 0.6]], stone: 'always', washed: '#59868e', wide: { shape: WIDE, near: true, floor: 0.74, level: [[0.38, 0.6]], stone: 'always' }, art: 'encounter-water', sky: ['#a9d8f0', '#dff1f5'], ground: '#3f86b8', motes: { color: '#e9fbff', move: 'rise', count: 10, size: 5 } },
    ice: { floor: 0.6, wide: { shape: WIDE, near: true, floor: 0.78, level: [[0.3, 0.6]] }, art: 'encounter-ice', sky: ['#cfe6f7', '#f2f8fc'], ground: '#a9cfe6', motes: { color: '#ffffff', move: 'fall', count: 14, size: 6 } },
    fire: { floor: 0.66, wide: { shape: BROAD, floor: 0.76, level: [[0.4, 0.56]] }, art: 'encounter-fire', sky: ['#f6b98a', '#fbe1b3'], ground: '#8a4a38', motes: { color: '#ffb347', move: 'rise', count: 12, size: 5 } },
    desert: { floor: 0.55, before: 0.62, wide: { shape: WIDE, floor: 0.72, level: [[0.22, 0.52]] }, art: 'encounter-desert', sky: ['#f7d9a0', '#fdf0cf'], ground: '#d9ab62', motes: { color: '#f3dcae', move: 'drift', count: 9, size: 4 } },
    mountain: { floor: 0.6, wide: { shape: BROAD, floor: 0.68, level: [[0.24, 0.56]] }, art: 'encounter-mountain', sky: ['#c5d6e6', '#eef2f1'], ground: '#8d8f8a', motes: { color: '#ffffff', move: 'drift', count: 7, size: 9 } },
    sky: { floor: 0.64, wide: { shape: BROAD, art: 'encounter-sky-wide', floor: 0.7 }, art: 'encounter-sky', sky: ['#5c94d6', '#fbe0d2'], ground: '#dfe6fa', motes: { color: '#ffffff', move: 'drift', count: 9, size: 7 } },
    meadow: { floor: 0.42, wide: { shape: WIDE, floor: 0.64, level: [[0.3, 0.68]] }, art: 'encounter-meadow', sky: ['#aee0f5', '#eaf6d0'], ground: '#7cbf5c', motes: POLLEN },
    'meadow-peaks': { floor: 0.54, wide: { alone: true, shape: WIDE, floor: 0.652 }, art: 'deep/meadow-peaks-wide-behind', sky: ['#a9d3ea', '#dcecea'], ground: '#7fa351', motes: POLLEN },
    'meadow-trees': { floor: 0.54, wide: { alone: true, shape: WIDE, floor: 0.652 }, art: 'deep/meadow-trees-wide-behind', sky: ['#a8d4e6', '#f2efd6'], ground: '#86a955', motes: POLLEN },
    'meadow-valley': { floor: 0.54, wide: { alone: true, shape: WIDE, floor: 0.652 }, art: 'deep/meadow-valley-wide-behind', sky: ['#aedcec', '#d5e6d8'], ground: '#86a955', motes: POLLEN }, // the three of them: scripts/build-meadows.py
    field: { floor: 0.5, wide: { shape: WIDE, floor: 0.7, level: [[0.47, 0.53]] }, art: 'encounter-field', sky: ['#aee0f5', '#f3f1d2'], ground: '#c9a75c', motes: { color: '#fff0b4', move: 'drift', count: 9, size: 5 } },
    river: { floor: 0.68, wide: { shape: WIDE, floor: 0.68, level: [[0.42, 0.72]] }, art: 'encounter-river', sky: ['#aee0f5', '#eaf6d0'], ground: '#8fb85c', motes: { color: '#f6fbe6', move: 'drift', count: 9, size: 5 } },
    town: { floor: 0.62, wide: { shape: WIDE, floor: 0.74, level: [[0.32, 0.66]] }, art: 'encounter-town', sky: ['#b9dcf2', '#f6ead2'], ground: '#b9a58c', motes: { color: '#f2c36b', move: 'fall', count: 7, size: 7 } }
};
