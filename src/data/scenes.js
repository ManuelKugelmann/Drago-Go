// The places a dragon can be met in. A scene is what stands behind the dragon in the encounter: a painted
// picture where one exists (public/art/), a code-drawn sky and ground otherwise, and a few small things that
// float through the air. Seven scenes are the homes of the dragon categories; meadow, field, river and town come from the map.
//   floor  how far down the picture the ground begins on which a dragon can stand (0 top … 1 bottom); the scene
//          lifts the picture so that this line lies under the dragon's feet
//   art    file name in public/art/ without the ending, or null: then only sky and ground are drawn
//   sky    two colours, top to horizon;  ground  the colour below the horizon
//   motes  what floats: colour, how it moves (rise, fall, drift), how many, size in px
export const SCENES = {
    forest: { floor: 0.6, art: 'encounter-forest', sky: ['#bfe3c8', '#e9f3c9'], ground: '#4f8a4a', motes: { color: '#f4e58a', move: 'drift', count: 10, size: 6 } },
    water: { floor: 0.7, art: 'encounter-water', sky: ['#a9d8f0', '#dff1f5'], ground: '#3f86b8', motes: { color: '#e9fbff', move: 'rise', count: 10, size: 5 } },
    ice: { floor: 0.6, art: 'encounter-ice', sky: ['#cfe6f7', '#f2f8fc'], ground: '#a9cfe6', motes: { color: '#ffffff', move: 'fall', count: 14, size: 6 } },
    fire: { floor: 0.66, art: 'encounter-fire', sky: ['#f6b98a', '#fbe1b3'], ground: '#8a4a38', motes: { color: '#ffb347', move: 'rise', count: 12, size: 5 } },
    desert: { floor: 0.55, art: 'encounter-desert', sky: ['#f7d9a0', '#fdf0cf'], ground: '#d9ab62', motes: { color: '#f3dcae', move: 'drift', count: 9, size: 4 } },
    mountain: { floor: 0.6, art: 'encounter-mountain', sky: ['#c5d6e6', '#eef2f1'], ground: '#8d8f8a', motes: { color: '#ffffff', move: 'drift', count: 7, size: 9 } },
    sky: { floor: 0.64, art: 'encounter-sky', sky: ['#5c94d6', '#fbe0d2'], ground: '#dfe6fa', motes: { color: '#ffffff', move: 'drift', count: 9, size: 7 } },
    meadow: { floor: 0.42, art: 'encounter-meadow', sky: ['#aee0f5', '#eaf6d0'], ground: '#7cbf5c', motes: { color: '#fff3a3', move: 'drift', count: 9, size: 6 } },
    field: { floor: 0.5, art: 'encounter-field', sky: ['#aee0f5', '#f3f1d2'], ground: '#c9a75c', motes: { color: '#fff0b4', move: 'drift', count: 9, size: 5 } },
    river: { floor: 0.68, art: 'encounter-river', sky: ['#aee0f5', '#eaf6d0'], ground: '#8fb85c', motes: { color: '#f6fbe6', move: 'drift', count: 9, size: 5 } },
    town: { floor: 0.62, art: 'encounter-town', sky: ['#b9dcf2', '#f6ead2'], ground: '#b9a58c', motes: { color: '#f2c36b', move: 'fall', count: 7, size: 7 } }
};
