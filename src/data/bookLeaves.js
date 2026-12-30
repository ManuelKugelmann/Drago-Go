// The dragon book as an illuminated manuscript (src/book/leaf/): colours and plants of the border around each land. Every picture is one the game has anyway.
//   stem, leaves, flower   of the vines; ground: of the frame and of the golden first letter; field, hills: on the page of one dragon, what is behind it (a colour it stands out from) and what it stands on, the hills behind first
//   art                    what the vines carry in their circles
//   foot                   what grows under the words where a wide window leaves room there, like a study in an old herbal
export const BOOK_LEAVES = {
    ice: { stem: '#5b7a86', leaves: ['#4a6c98', '#7fa0b6', '#5d8785', '#877ba6'], flower: '#dfe6ea', ground: '#33588c', field: '#7a2f2b', hills: ['#8fb2c4', '#dfeaee'], art: ['plants/frost-grass', 'plants/anemones', 'things/food-icicle'], foot: 'plants/frost-grass' },
    desert: { stem: '#7b7c3e', leaves: ['#8b9550', '#bb8a45', '#a35a3a', '#6f8a6a'], flower: '#d98f68', ground: '#a4552c', field: '#2f4d78', hills: ['#c98f52', '#e2bd7c'], art: ['things/food-fig', 'farm/cactus-ripe'], foot: 'farm/cactus-tall' },
    forest: { stem: '#5f7434', leaves: ['#5f7f3b', '#8a9a48', '#a8673d', '#40684a'], flower: '#d0948a', ground: '#8c3a2c', field: '#7a2b26', hills: ['#5b7a3c', '#8aa14e'], art: ['things/food-nut', 'things/berry', 'plants/fern', 'plants/heather'], foot: 'sprites/valley-mushrooms' },
    water: { stem: '#4c7a68', leaves: ['#437a80', '#6f9c7c', '#446488', '#9daf69'], flower: '#dfb8c0', ground: '#24606c', field: '#7b3a2c', hills: ['#3f7f8c', '#79b3ac'], art: ['plants/iris', 'things/food-cress'], foot: 'plants/iris' },
    fire: { stem: '#6b4a30', leaves: ['#9c4a30', '#5f3a2a', '#b9764a', '#7a6a3c'], flower: '#d07a48', ground: '#6e2a1e', field: '#28505c', hills: ['#6b3a2c', '#a8543a'], art: ['farm/chili-ripe', 'sprites/flowers-poppy', 'sprites/valley-thorn'], foot: 'sprites/valley-thorn' },
    mountain: { stem: '#66705c', leaves: ['#6f7f58', '#8a8f8c', '#8d7a94', '#566a50'], flower: '#a893b0', ground: '#4c5a66', field: '#74302b', hills: ['#7c8584', '#a7a493'], art: ['plants/dwarf-pine', 'sprites/flowers-blue', 'plants/heather-2'], foot: 'sprites/valley-crag' },
    sky: { stem: '#7a8a72', leaves: ['#7f9ab8', '#a9b890', '#5f82ac', '#c0a866'], flower: '#a8c0d8', ground: '#4a6fa2', field: '#73304a', hills: ['#a9c0d8', '#f0eef0'], art: ['farm/flax-tall', 'encounter/cloud-high', 'sprites/valley-willow', 'encounter/cloud-wide'], foot: 'sprites/valley-willow' },
};

/** The camera beside a dragon: its field in the table of marks (public/art/kit/kit.json), [column, row, columns, rows]. */
export const BOOK_CAMERA = { art: 'kit/marks', part: [8, 0, 11, 1] };
